/*
    encryption.js
    AES-256-GCM Encryption Module for Legacy Home Care
    
    SECURITY FEATURES:
    - AES-256-GCM encryption (authenticated encryption)
    - PBKDF2 key derivation from password
    - Random IV for each encryption
    - Secure key storage in memory only
    
    USAGE:
    - Browser: Uses Web Crypto API
    - Node.js: Uses crypto module
    
    IMPORTANT: Never store encryption keys in source code or localStorage.
    Keys should come from secure environment or be derived from secure password.
*/

(function() {
    'use strict';

    // Detect environment
    const isNode = typeof window === 'undefined';
    const crypto = isNode ? require('crypto') : window.crypto;

    // Constants
    const ALGORITHM = 'AES-GCM';
    const KEY_LENGTH = 256;
    const IV_LENGTH = 12; // 96 bits for GCM
    const SALT_LENGTH = 16;
    const PBKDF2_ITERATIONS = 100000;
    const TAG_LENGTH = 128; // 128-bit auth tag

    /**
     * Encryption Manager - Singleton
     */
    const EncryptionManager = {
        _masterKey: null,
        _keyPromise: null,

        /**
         * Initialize with a master password (derives AES-256 key using PBKDF2)
         * @param {string} password - Master password
         * @param {Uint8Array} salt - Salt for key derivation (store this!)
         * @returns {Promise<boolean>}
         */
        async initialize(password, salt) {
            if (!password) {
                throw new Error('Password required for encryption initialization');
            }

            try {
                if (isNode) {
                    this._masterKey = await this._deriveKeyNode(password, salt);
                } else {
                    this._masterKey = await this._deriveKeyBrowser(password, salt);
                }
                console.log('[Encryption] Master key initialized successfully');
                return true;
            } catch (err) {
                console.error('[Encryption] Failed to initialize:', err.message);
                throw err;
            }
        },

        /**
         * Generate a new random salt
         * @returns {Uint8Array}
         */
        generateSalt() {
            if (isNode) {
                return crypto.randomBytes(SALT_LENGTH);
            } else {
                return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
            }
        },

        /**
         * Generate random IV
         * @returns {Uint8Array}
         */
        _generateIV() {
            if (isNode) {
                return crypto.randomBytes(IV_LENGTH);
            } else {
                return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
            }
        },

        /**
         * Derive key using PBKDF2 (Browser)
         */
        async _deriveKeyBrowser(password, salt) {
            const encoder = new TextEncoder();
            const keyMaterial = await crypto.subtle.importKey(
                'raw',
                encoder.encode(password),
                'PBKDF2',
                false,
                ['deriveKey']
            );

            return crypto.subtle.deriveKey(
                {
                    name: 'PBKDF2',
                    salt: salt,
                    iterations: PBKDF2_ITERATIONS,
                    hash: 'SHA-256'
                },
                keyMaterial,
                { name: ALGORITHM, length: KEY_LENGTH },
                false,
                ['encrypt', 'decrypt']
            );
        },

        /**
         * Derive key using PBKDF2 (Node.js)
         */
        async _deriveKeyNode(password, salt) {
            return new Promise((resolve, reject) => {
                crypto.pbkdf2(password, salt, PBKDF2_ITERATIONS, 32, 'sha256', (err, key) => {
                    if (err) reject(err);
                    else resolve(key);
                });
            });
        },

        /**
         * Encrypt data
         * @param {string} plaintext - Data to encrypt
         * @returns {Promise<string>} - Base64 encoded (IV + ciphertext + tag)
         */
        async encrypt(plaintext) {
            if (!this._masterKey) {
                throw new Error('Encryption not initialized. Call initialize() first.');
            }

            const iv = this._generateIV();
            const encoder = new TextEncoder();
            const data = encoder.encode(plaintext);

            if (isNode) {
                return this._encryptNode(data, iv);
            } else {
                return this._encryptBrowser(data, iv);
            }
        },

        async _encryptBrowser(data, iv) {
            const encrypted = await crypto.subtle.encrypt(
                { name: ALGORITHM, iv: iv, tagLength: TAG_LENGTH },
                this._masterKey,
                data
            );

            // Combine IV + ciphertext
            const combined = new Uint8Array(iv.length + encrypted.byteLength);
            combined.set(iv, 0);
            combined.set(new Uint8Array(encrypted), iv.length);

            return this._bufferToBase64(combined);
        },

        _encryptNode(data, iv) {
            const cipher = crypto.createCipheriv('aes-256-gcm', this._masterKey, iv);
            let encrypted = cipher.update(data);
            encrypted = Buffer.concat([encrypted, cipher.final()]);
            const tag = cipher.getAuthTag();

            // Combine IV + ciphertext + tag
            const combined = Buffer.concat([iv, encrypted, tag]);
            return combined.toString('base64');
        },

        /**
         * Decrypt data
         * @param {string} encryptedBase64 - Base64 encoded encrypted data
         * @returns {Promise<string>} - Decrypted plaintext
         */
        async decrypt(encryptedBase64) {
            if (!this._masterKey) {
                throw new Error('Encryption not initialized. Call initialize() first.');
            }

            const combined = this._base64ToBuffer(encryptedBase64);

            if (isNode) {
                return this._decryptNode(combined);
            } else {
                return this._decryptBrowser(combined);
            }
        },

        async _decryptBrowser(combined) {
            const iv = combined.slice(0, IV_LENGTH);
            const ciphertext = combined.slice(IV_LENGTH);

            const decrypted = await crypto.subtle.decrypt(
                { name: ALGORITHM, iv: iv, tagLength: TAG_LENGTH },
                this._masterKey,
                ciphertext
            );

            const decoder = new TextDecoder();
            return decoder.decode(decrypted);
        },

        _decryptNode(combined) {
            const iv = combined.slice(0, IV_LENGTH);
            const tag = combined.slice(-16); // Last 16 bytes are auth tag
            const ciphertext = combined.slice(IV_LENGTH, -16);

            const decipher = crypto.createDecipheriv('aes-256-gcm', this._masterKey, iv);
            decipher.setAuthTag(tag);

            let decrypted = decipher.update(ciphertext);
            decrypted = Buffer.concat([decrypted, decipher.final()]);

            return decrypted.toString('utf8');
        },

        /**
         * Encrypt sensitive object fields
         * @param {Object} obj - Object with sensitive data
         * @param {string[]} fields - Field names to encrypt
         * @returns {Promise<Object>} - Object with encrypted fields
         */
        async encryptFields(obj, fields) {
            const result = { ...obj };
            for (const field of fields) {
                if (result[field] !== undefined && result[field] !== null) {
                    result[field] = await this.encrypt(String(result[field]));
                    result[`${field}_encrypted`] = true;
                }
            }
            return result;
        },

        /**
         * Decrypt sensitive object fields
         * @param {Object} obj - Object with encrypted data
         * @param {string[]} fields - Field names to decrypt
         * @returns {Promise<Object>} - Object with decrypted fields
         */
        async decryptFields(obj, fields) {
            const result = { ...obj };
            for (const field of fields) {
                if (result[`${field}_encrypted`] && result[field]) {
                    try {
                        result[field] = await this.decrypt(result[field]);
                        delete result[`${field}_encrypted`];
                    } catch (err) {
                        console.warn(`[Encryption] Failed to decrypt field ${field}:`, err.message);
                    }
                }
            }
            return result;
        },

        /**
         * Hash sensitive data (one-way, for lookups)
         * @param {string} data - Data to hash
         * @returns {Promise<string>} - Hex hash
         */
        async hash(data) {
            const encoder = new TextEncoder();
            const dataBuffer = encoder.encode(data);

            if (isNode) {
                return crypto.createHash('sha256').update(data).digest('hex');
            } else {
                const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
                return Array.from(new Uint8Array(hashBuffer))
                    .map(b => b.toString(16).padStart(2, '0'))
                    .join('');
            }
        },

        /**
         * Clear the master key from memory
         */
        clear() {
            this._masterKey = null;
            console.log('[Encryption] Master key cleared from memory');
        },

        /**
         * Check if encryption is initialized
         * @returns {boolean}
         */
        isInitialized() {
            return this._masterKey !== null;
        },

        // Utility functions
        _bufferToBase64(buffer) {
            if (isNode) {
                return Buffer.from(buffer).toString('base64');
            } else {
                let binary = '';
                const bytes = new Uint8Array(buffer);
                for (let i = 0; i < bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                return btoa(binary);
            }
        },

        _base64ToBuffer(base64) {
            if (isNode) {
                return Buffer.from(base64, 'base64');
            } else {
                const binary = atob(base64);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    bytes[i] = binary.charCodeAt(i);
                }
                return bytes;
            }
        }
    };

    // Sensitive fields that should be encrypted
    const SENSITIVE_FIELDS = {
        patient: ['notes', 'carePlan', 'medicalHistory', 'ssn', 'address'],
        visitLog: ['notes', 'observations', 'clinicalNotes'],
        incident: ['description', 'actionTaken'],
        user: ['phone', 'address', 'emergencyContact']
    };

    /**
     * Sanitize data for logging (remove sensitive info)
     * @param {Object} data - Data to sanitize
     * @returns {Object} - Sanitized data safe for logs
     */
    function sanitizeForLogging(data) {
        if (!data || typeof data !== 'object') return data;

        const sensitiveKeys = ['password', 'ssn', 'notes', 'carePlan', 'medicalHistory', 
                               'clinicalNotes', 'address', 'phone', 'encryptionKey'];
        
        const sanitized = Array.isArray(data) ? [] : {};
        
        for (const key in data) {
            if (sensitiveKeys.some(s => key.toLowerCase().includes(s.toLowerCase()))) {
                sanitized[key] = '[REDACTED]';
            } else if (typeof data[key] === 'object' && data[key] !== null) {
                sanitized[key] = sanitizeForLogging(data[key]);
            } else {
                sanitized[key] = data[key];
            }
        }
        
        return sanitized;
    }

    // Export
    if (isNode) {
        module.exports = { EncryptionManager, SENSITIVE_FIELDS, sanitizeForLogging };
    } else {
        window.EncryptionManager = EncryptionManager;
        window.SENSITIVE_FIELDS = SENSITIVE_FIELDS;
        window.sanitizeForLogging = sanitizeForLogging;
    }

})();
