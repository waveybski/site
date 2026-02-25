/*
    totp-2fa.js
    Time-based One-Time Password (TOTP) Module
    Compatible with Google Authenticator, Authy, etc.
    
    SECURITY FEATURES:
    - RFC 6238 compliant TOTP
    - 30-second time windows
    - 6-digit codes
    - Base32 secret encoding
    - QR code generation support
*/

(function() {
    'use strict';

    const isNode = typeof window === 'undefined';
    const crypto = isNode ? require('crypto') : window.crypto;

    // Base32 alphabet (RFC 4648)
    const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    /**
     * Base32 encode
     */
    function base32Encode(buffer) {
        let bits = 0;
        let value = 0;
        let result = '';

        for (let i = 0; i < buffer.length; i++) {
            value = (value << 8) | buffer[i];
            bits += 8;

            while (bits >= 5) {
                result += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
                bits -= 5;
            }
        }

        if (bits > 0) {
            result += BASE32_ALPHABET[(value << (5 - bits)) & 31];
        }

        // Add padding
        while (result.length % 8 !== 0) {
            result += '=';
        }

        return result;
    }

    /**
     * Base32 decode
     */
    function base32Decode(encoded) {
        encoded = encoded.replace(/=+$/, '').toUpperCase();
        const result = [];
        let bits = 0;
        let value = 0;

        for (let i = 0; i < encoded.length; i++) {
            const char = encoded[i];
            const index = BASE32_ALPHABET.indexOf(char);
            if (index === -1) continue;

            value = (value << 5) | index;
            bits += 5;

            if (bits >= 8) {
                result.push((value >>> (bits - 8)) & 255);
                bits -= 8;
            }
        }

        return new Uint8Array(result);
    }

    /**
     * Generate HMAC-SHA1
     */
    async function hmacSha1(key, message) {
        if (isNode) {
            const hmac = crypto.createHmac('sha1', Buffer.from(key));
            hmac.update(Buffer.from(message));
            return hmac.digest();
        } else {
            const cryptoKey = await crypto.subtle.importKey(
                'raw',
                key,
                { name: 'HMAC', hash: 'SHA-1' },
                false,
                ['sign']
            );
            const signature = await crypto.subtle.sign('HMAC', cryptoKey, message);
            return new Uint8Array(signature);
        }
    }

    /**
     * Convert number to 8-byte big-endian buffer
     */
    function intToBytes(num) {
        const bytes = new Uint8Array(8);
        for (let i = 7; i >= 0; i--) {
            bytes[i] = num & 0xff;
            num = Math.floor(num / 256);
        }
        return bytes;
    }

    /**
     * TOTP Manager
     */
    const TOTPManager = {
        // Default settings
        settings: {
            issuer: 'LegacyHomeCare',
            digits: 6,
            period: 30,
            algorithm: 'SHA1'
        },

        /**
         * Generate a new secret key
         * @returns {string} Base32 encoded secret
         */
        generateSecret() {
            let randomBytes;
            if (isNode) {
                randomBytes = crypto.randomBytes(20);
            } else {
                randomBytes = crypto.getRandomValues(new Uint8Array(20));
            }
            return base32Encode(randomBytes);
        },

        /**
         * Generate TOTP code
         * @param {string} secret - Base32 encoded secret
         * @param {number} counter - Time counter (optional, defaults to current)
         * @returns {Promise<string>} 6-digit code
         */
        async generateCode(secret, counter = null) {
            // Get time counter
            if (counter === null) {
                counter = Math.floor(Date.now() / 1000 / this.settings.period);
            }

            // Decode secret
            const secretBytes = base32Decode(secret);
            
            // Generate HMAC
            const counterBytes = intToBytes(counter);
            const hmac = await hmacSha1(secretBytes, counterBytes);

            // Dynamic truncation
            const offset = hmac[hmac.length - 1] & 0x0f;
            const binary = 
                ((hmac[offset] & 0x7f) << 24) |
                ((hmac[offset + 1] & 0xff) << 16) |
                ((hmac[offset + 2] & 0xff) << 8) |
                (hmac[offset + 3] & 0xff);

            // Get 6-digit code
            const code = binary % Math.pow(10, this.settings.digits);
            return code.toString().padStart(this.settings.digits, '0');
        },

        /**
         * Verify TOTP code
         * @param {string} secret - Base32 encoded secret
         * @param {string} code - User-provided code
         * @param {number} window - Time window tolerance (default: 1 = ±30 seconds)
         * @returns {Promise<boolean>}
         */
        async verifyCode(secret, code, window = 1) {
            const currentCounter = Math.floor(Date.now() / 1000 / this.settings.period);

            // Check current and adjacent time windows
            for (let i = -window; i <= window; i++) {
                const expectedCode = await this.generateCode(secret, currentCounter + i);
                if (expectedCode === code) {
                    return true;
                }
            }

            return false;
        },

        /**
         * Generate otpauth URI for QR code
         * @param {string} secret - Base32 encoded secret
         * @param {string} username - User identifier
         * @returns {string} otpauth URI
         */
        generateOTPAuthURL(secret, username) {
            const issuer = encodeURIComponent(this.settings.issuer);
            const label = encodeURIComponent(`${this.settings.issuer}:${username}`);
            const params = new URLSearchParams({
                secret: secret,
                issuer: this.settings.issuer,
                algorithm: this.settings.algorithm,
                digits: this.settings.digits,
                period: this.settings.period
            });
            return `otpauth://totp/${label}?${params.toString()}`;
        },

        /**
         * Generate QR code data URL (returns a simple text-based representation)
         * For production, use a proper QR library
         * @param {string} secret - Base32 encoded secret
         * @param {string} username - User identifier
         * @returns {Object} QR code info
         */
        getSetupInfo(secret, username) {
            return {
                secret: secret,
                secretFormatted: secret.match(/.{1,4}/g).join(' '),
                otpauthURL: this.generateOTPAuthURL(secret, username),
                manualEntry: {
                    account: username,
                    key: secret,
                    type: 'Time-based',
                    issuer: this.settings.issuer
                }
            };
        }
    };

    /**
     * 2FA Session Manager
     */
    const TwoFactorAuth = {
        // Storage key prefix
        STORAGE_PREFIX: '2fa_',

        /**
         * Enable 2FA for a user
         * @param {number|string} userId 
         * @param {string} username
         * @returns {Object} Setup info with secret
         */
        enableForUser(userId, username) {
            const secret = TOTPManager.generateSecret();
            const setupInfo = TOTPManager.getSetupInfo(secret, username);
            
            // Store secret (in production, encrypt this!)
            const key = this.STORAGE_PREFIX + userId;
            const data = {
                secret: secret,
                enabled: false, // Not enabled until verified
                enabledAt: null,
                userId: userId,
                username: username
            };
            
            if (isNode) {
                // For Node.js, return data to store in database
                return { ...setupInfo, _data: data };
            } else {
                localStorage.setItem(key, JSON.stringify(data));
                return setupInfo;
            }
        },

        /**
         * Verify and activate 2FA
         * @param {number|string} userId 
         * @param {string} code - User's verification code
         * @param {string} secret - Optional secret (for Node.js)
         * @returns {Promise<boolean>}
         */
        async verifyAndActivate(userId, code, secret = null) {
            const key = this.STORAGE_PREFIX + userId;
            let data;

            if (isNode && secret) {
                // Node.js: use provided secret
                const isValid = await TOTPManager.verifyCode(secret, code);
                return isValid;
            } else {
                // Browser: get from localStorage
                const stored = localStorage.getItem(key);
                if (!stored) return false;
                
                data = JSON.parse(stored);
                const isValid = await TOTPManager.verifyCode(data.secret, code);
                
                if (isValid) {
                    data.enabled = true;
                    data.enabledAt = new Date().toISOString();
                    localStorage.setItem(key, JSON.stringify(data));
                }
                
                return isValid;
            }
        },

        /**
         * Verify 2FA code for login
         * @param {number|string} userId 
         * @param {string} code 
         * @param {string} secret - Optional secret (for Node.js)
         * @returns {Promise<boolean>}
         */
        async verify(userId, code, secret = null) {
            if (secret) {
                return TOTPManager.verifyCode(secret, code);
            }

            const key = this.STORAGE_PREFIX + userId;
            const stored = localStorage.getItem(key);
            
            if (!stored) return true; // 2FA not enabled, allow
            
            const data = JSON.parse(stored);
            if (!data.enabled) return true; // 2FA not activated yet
            
            return TOTPManager.verifyCode(data.secret, code);
        },

        /**
         * Check if user has 2FA enabled
         * @param {number|string} userId 
         * @returns {boolean}
         */
        isEnabled(userId) {
            if (isNode) return false; // Check database in Node.js
            
            const key = this.STORAGE_PREFIX + userId;
            const stored = localStorage.getItem(key);
            if (!stored) return false;
            
            const data = JSON.parse(stored);
            return data.enabled === true;
        },

        /**
         * Disable 2FA for user
         * @param {number|string} userId 
         * @param {string} code - Current valid code required
         * @returns {Promise<boolean>}
         */
        async disable(userId, code) {
            const key = this.STORAGE_PREFIX + userId;
            const stored = localStorage.getItem(key);
            
            if (!stored) return true;
            
            const data = JSON.parse(stored);
            const isValid = await TOTPManager.verifyCode(data.secret, code);
            
            if (isValid) {
                localStorage.removeItem(key);
                return true;
            }
            
            return false;
        },

        /**
         * Get backup codes (one-time use)
         * @param {number|string} userId 
         * @returns {string[]} Array of backup codes
         */
        generateBackupCodes(userId) {
            const codes = [];
            for (let i = 0; i < 8; i++) {
                let code;
                if (isNode) {
                    code = crypto.randomBytes(4).toString('hex').toUpperCase();
                } else {
                    const bytes = crypto.getRandomValues(new Uint8Array(4));
                    code = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
                }
                codes.push(code.slice(0, 4) + '-' + code.slice(4));
            }
            
            // Store backup codes
            const key = this.STORAGE_PREFIX + userId + '_backup';
            if (!isNode) {
                localStorage.setItem(key, JSON.stringify({
                    codes: codes.map(c => ({ code: c, used: false })),
                    generatedAt: new Date().toISOString()
                }));
            }
            
            return codes;
        },

        /**
         * Use a backup code
         * @param {number|string} userId 
         * @param {string} code 
         * @returns {boolean}
         */
        useBackupCode(userId, code) {
            const key = this.STORAGE_PREFIX + userId + '_backup';
            const stored = localStorage.getItem(key);
            
            if (!stored) return false;
            
            const data = JSON.parse(stored);
            const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
            
            for (const backup of data.codes) {
                const storedCode = backup.code.replace(/[^A-Z0-9]/g, '');
                if (storedCode === normalizedCode && !backup.used) {
                    backup.used = true;
                    backup.usedAt = new Date().toISOString();
                    localStorage.setItem(key, JSON.stringify(data));
                    return true;
                }
            }
            
            return false;
        }
    };

    // Export
    if (isNode) {
        module.exports = { TOTPManager, TwoFactorAuth };
    } else {
        window.TOTPManager = TOTPManager;
        window.TwoFactorAuth = TwoFactorAuth;
    }

})();
