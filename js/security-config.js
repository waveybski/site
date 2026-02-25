/*
    security-config.js
    Centralized Security Configuration
    
    This module provides:
    - Environment variable loading
    - Security headers middleware
    - HTTPS enforcement
    - Rate limiting helpers
    - Secure session configuration
*/

(function() {
    'use strict';

    const isNode = typeof window === 'undefined';

    // Default security settings
    const DEFAULT_CONFIG = {
        // Encryption
        encryptionAlgorithm: 'aes-256-gcm',
        pbkdf2Iterations: 100000,
        
        // Session
        sessionTimeoutMinutes: 60,
        maxLoginAttempts: 5,
        lockoutDurationMinutes: 15,
        
        // 2FA
        require2FAForAdmins: true,
        totpIssuer: 'LegacyHomeCare',
        maxTrustedDevices: 2,
        
        // HTTPS
        forceHttps: true,
        minTlsVersion: '1.2',
        
        // Headers
        cspEnabled: true,
        hstsEnabled: true,
        hstsMaxAge: 31536000, // 1 year
        
        // Rate limiting
        rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
        rateLimitMaxRequests: 100,
        loginRateLimitMaxRequests: 5,
        
        // Logging
        auditLoggingEnabled: true,
        sanitizeLogs: true,
        
        // Admin roles that require extra security
        adminRoles: ['owner', 'agency_owner', 'supervisor']
    };

    /**
     * Security Configuration Manager
     */
    const SecurityConfig = {
        _config: { ...DEFAULT_CONFIG },
        _initialized: false,

        /**
         * Initialize from environment variables (Node.js)
         * @param {Object} env - Process environment object
         */
        initFromEnv(env = {}) {
            this._config = {
                ...DEFAULT_CONFIG,
                
                // Parse environment variables
                sessionTimeoutMinutes: parseInt(env.SESSION_TIMEOUT_MINUTES) || DEFAULT_CONFIG.sessionTimeoutMinutes,
                maxLoginAttempts: parseInt(env.MAX_LOGIN_ATTEMPTS) || DEFAULT_CONFIG.maxLoginAttempts,
                lockoutDurationMinutes: parseInt(env.LOCKOUT_DURATION_MINUTES) || DEFAULT_CONFIG.lockoutDurationMinutes,
                
                require2FAForAdmins: env.REQUIRE_2FA_FOR_ADMINS !== 'false',
                totpIssuer: env.TOTP_ISSUER || DEFAULT_CONFIG.totpIssuer,
                
                forceHttps: env.FORCE_HTTPS !== 'false',
                cspEnabled: env.CSP_ENABLED !== 'false',
                
                auditLoggingEnabled: env.AUDIT_LOGGING_ENABLED !== 'false',
                sanitizeLogs: env.SANITIZE_LOGS !== 'false',
                
                // Encryption key presence check
                hasEncryptionKey: !!env.ENCRYPTION_KEY,
                encryptionKey: env.ENCRYPTION_KEY,
                encryptionSalt: env.ENCRYPTION_SALT
            };

            this._initialized = true;
            console.log('[Security] Configuration initialized');
            
            // Warn if encryption key is missing
            if (!this._config.hasEncryptionKey && env.NODE_ENV === 'production') {
                console.warn('[Security] WARNING: ENCRYPTION_KEY not set in production!');
            }
        },

        /**
         * Get configuration value
         * @param {string} key 
         * @returns {any}
         */
        get(key) {
            return this._config[key];
        },

        /**
         * Check if role requires 2FA
         * @param {string} role 
         * @returns {boolean}
         */
        requires2FA(role) {
            if (!this._config.require2FAForAdmins) return false;
            const normalizedRole = String(role || '').toLowerCase();
            return this._config.adminRoles.includes(normalizedRole);
        },

        /**
         * Get security headers for responses
         * @returns {Object}
         */
        getSecurityHeaders() {
            const headers = {
                'X-Content-Type-Options': 'nosniff',
                'X-Frame-Options': 'DENY',
                'X-XSS-Protection': '1; mode=block',
                'Referrer-Policy': 'strict-origin-when-cross-origin',
                'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
            };

            if (this._config.hstsEnabled) {
                headers['Strict-Transport-Security'] = 
                    `max-age=${this._config.hstsMaxAge}; includeSubDomains; preload`;
            }

            if (this._config.cspEnabled) {
                headers['Content-Security-Policy'] = this._getCSP();
            }

            return headers;
        },

        /**
         * Get Content Security Policy
         * @returns {string}
         */
        _getCSP() {
            return [
                "default-src 'self'",
                "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
                "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
                "font-src 'self' https://cdnjs.cloudflare.com",
                "img-src 'self' data: blob:",
                "connect-src 'self' wss: ws:",
                "frame-ancestors 'none'",
                "form-action 'self'",
                "base-uri 'self'"
            ].join('; ');
        },

        /**
         * Express middleware for security headers
         * @returns {Function}
         */
        headersMiddleware() {
            const self = this;
            return function(req, res, next) {
                const headers = self.getSecurityHeaders();
                Object.entries(headers).forEach(([key, value]) => {
                    res.setHeader(key, value);
                });
                next();
            };
        },

        /**
         * Express middleware for HTTPS enforcement
         * @returns {Function}
         */
        httpsEnforcementMiddleware() {
            const self = this;
            return function(req, res, next) {
                // Skip in development
                if (process.env.NODE_ENV !== 'production') {
                    return next();
                }

                if (!self._config.forceHttps) {
                    return next();
                }

                // Check if behind proxy
                const isHttps = req.secure || 
                    req.headers['x-forwarded-proto'] === 'https' ||
                    req.headers['x-forwarded-ssl'] === 'on';

                if (!isHttps) {
                    return res.redirect(301, `https://${req.headers.host}${req.url}`);
                }

                next();
            };
        },

        /**
         * Rate limiter configuration
         * @param {string} type - 'general' or 'login'
         * @returns {Object}
         */
        getRateLimitConfig(type = 'general') {
            if (type === 'login') {
                return {
                    windowMs: this._config.rateLimitWindowMs,
                    max: this._config.loginRateLimitMaxRequests,
                    message: { error: 'Too many login attempts, please try again later' }
                };
            }

            return {
                windowMs: this._config.rateLimitWindowMs,
                max: this._config.rateLimitMaxRequests,
                message: { error: 'Too many requests, please try again later' }
            };
        }
    };

    /**
     * Login attempt tracker
     */
    const LoginTracker = {
        _attempts: new Map(),

        /**
         * Record a failed login attempt
         * @param {string} identifier - Username or IP
         * @returns {Object} - Status with remaining attempts
         */
        recordFailedAttempt(identifier) {
            const config = SecurityConfig._config;
            const now = Date.now();
            const windowMs = config.lockoutDurationMinutes * 60 * 1000;

            let record = this._attempts.get(identifier);
            
            if (!record || (now - record.firstAttempt) > windowMs) {
                // Reset or create new record
                record = {
                    firstAttempt: now,
                    count: 1
                };
            } else {
                record.count++;
            }

            this._attempts.set(identifier, record);

            const remaining = config.maxLoginAttempts - record.count;
            const isLocked = remaining <= 0;

            return {
                attempts: record.count,
                remaining: Math.max(0, remaining),
                isLocked: isLocked,
                lockoutEndsAt: isLocked ? new Date(record.firstAttempt + windowMs) : null
            };
        },

        /**
         * Clear attempts on successful login
         * @param {string} identifier 
         */
        clearAttempts(identifier) {
            this._attempts.delete(identifier);
        },

        /**
         * Check if identifier is locked out
         * @param {string} identifier 
         * @returns {Object}
         */
        checkLockout(identifier) {
            const config = SecurityConfig._config;
            const record = this._attempts.get(identifier);

            if (!record) {
                return { isLocked: false, remaining: config.maxLoginAttempts };
            }

            const now = Date.now();
            const windowMs = config.lockoutDurationMinutes * 60 * 1000;

            if ((now - record.firstAttempt) > windowMs) {
                this._attempts.delete(identifier);
                return { isLocked: false, remaining: config.maxLoginAttempts };
            }

            const remaining = config.maxLoginAttempts - record.count;
            return {
                isLocked: remaining <= 0,
                remaining: Math.max(0, remaining),
                lockoutEndsAt: remaining <= 0 ? new Date(record.firstAttempt + windowMs) : null
            };
        }
    };

    /**
     * Password strength checker
     */
    const PasswordChecker = {
        /**
         * Check password strength
         * @param {string} password 
         * @returns {Object}
         */
        check(password) {
            const result = {
                score: 0,
                issues: [],
                strength: 'weak'
            };

            if (!password || password.length < 8) {
                result.issues.push('Password must be at least 8 characters');
            } else {
                result.score += 1;
            }

            if (password && password.length >= 12) {
                result.score += 1;
            }

            if (/[a-z]/.test(password)) {
                result.score += 1;
            } else {
                result.issues.push('Add lowercase letters');
            }

            if (/[A-Z]/.test(password)) {
                result.score += 1;
            } else {
                result.issues.push('Add uppercase letters');
            }

            if (/[0-9]/.test(password)) {
                result.score += 1;
            } else {
                result.issues.push('Add numbers');
            }

            if (/[^a-zA-Z0-9]/.test(password)) {
                result.score += 1;
            } else {
                result.issues.push('Add special characters');
            }

            // Common password check
            const common = ['password', '123456', 'qwerty', 'admin', 'letmein'];
            if (common.some(p => password.toLowerCase().includes(p))) {
                result.score = Math.max(0, result.score - 2);
                result.issues.push('Avoid common passwords');
            }

            // Determine strength
            if (result.score >= 5) {
                result.strength = 'strong';
            } else if (result.score >= 3) {
                result.strength = 'medium';
            } else {
                result.strength = 'weak';
            }

            result.isValid = result.score >= 4 && result.issues.length === 0;

            return result;
        }
    };

    // Export
    if (isNode) {
        module.exports = { SecurityConfig, LoginTracker, PasswordChecker };
    } else {
        window.SecurityConfig = SecurityConfig;
        window.LoginTracker = LoginTracker;
        window.PasswordChecker = PasswordChecker;
    }

})();
