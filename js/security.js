/**
 * security.js
 * Handles password hashing, verification, password reset tokens, and data encryption.
 * 
 * IMPORTANT: This module is designed for Node.js (server-side) usage.
 * For browser encryption, use a different approach.
 */

// This module exports security functions for use in Node.js
if (typeof module !== 'undefined' && module.exports) {
    const crypto = require('crypto');
    
    module.exports = {
        /**
         * Generates a password reset token with expiry
         * @param {number} expiryMinutes - Token expiry time in minutes (default: 60)
         * @returns {Object} { token, expiryTime, expiryDate }
         */
        generatePasswordResetToken: function(expiryMinutes = 60) {
            const token = crypto.randomBytes(32).toString('hex');
            const expiryTime = Date.now() + (expiryMinutes * 60 * 1000);
            const expiryDate = new Date(expiryTime).toISOString();
            return { token, expiryTime, expiryDate };
        },

        /**
         * Validates if a password reset token is still valid
         * @param {string} token - The token to validate
         * @param {number} storedExpiryTime - The stored expiry time
         * @returns {boolean} True if token is valid and not expired
         */
        isTokenValid: function(storedExpiryTime) {
            return Date.now() < storedExpiryTime;
        },

        /**
         * Encrypts sensitive data using AES encryption
         * @param {string} data - Data to encrypt
         * @param {string} encryptionKey - 32-byte hex string encryption key
         * @returns {string} IV:encrypted data (hex format)
         */
        encryptData: function(data, encryptionKey) {
            try {
                const iv = crypto.randomBytes(16);
                const cipher = crypto.createCipheriv(
                    'aes-256-cbc',
                    Buffer.from(encryptionKey, 'hex'),
                    iv
                );
                let encrypted = cipher.update(data, 'utf8', 'hex');
                encrypted += cipher.final('hex');
                return iv.toString('hex') + ':' + encrypted;
            } catch (error) {
                console.error('Encryption error:', error);
                return null;
            }
        },

        /**
         * Decrypts data encrypted with encryptData
         * @param {string} encryptedData - IV:encrypted data
         * @param {string} encryptionKey - 32-byte hex string encryption key
         * @returns {string} Decrypted data
         */
        decryptData: function(encryptedData, encryptionKey) {
            try {
                const [ivHex, encrypted] = encryptedData.split(':');
                const iv = Buffer.from(ivHex, 'hex');
                const decipher = crypto.createDecipheriv(
                    'aes-256-cbc',
                    Buffer.from(encryptionKey, 'hex'),
                    iv
                );
                let decrypted = decipher.update(encrypted, 'hex', 'utf8');
                decrypted += decipher.final('utf8');
                return decrypted;
            } catch (error) {
                console.error('Decryption error:', error);
                return null;
            }
        },

        /**
         * Generates a random encryption key (32 bytes for AES-256)
         * @returns {string} Hex-encoded encryption key
         */
        generateEncryptionKey: function() {
            return crypto.randomBytes(32).toString('hex');
        },

        /**
         * Hash a password with a salt using PBKDF2 (built-in, no external dependency)
         * For production, consider using bcrypt or Argon2 via npm package
         * @param {string} password - Plain text password
         * @returns {Object} { salt, hash }
         */
        hashPasswordPBKDF2: function(password, iterations = 100000) {
            const salt = crypto.randomBytes(32).toString('hex');
            const hash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
            return { salt, hash, iterations };
        },

        /**
         * Verify a password against a PBKDF2 hash
         * @param {string} password - Plain text password to verify
         * @param {string} salt - Stored salt
         * @param {string} hash - Stored hash
         * @param {number} iterations - Number of iterations used
         * @returns {boolean} True if password matches
         */
        verifyPasswordPBKDF2: function(password, salt, hash, iterations = 100000) {
            const testHash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
            return testHash === hash;
        }
    };
}

/**
 * Browser-side security utilities (no dependencies required)
 */
const BrowserSecurity = {
    /**
     * Generate a random token for client-side use
     * @returns {string} Random token
     */
    generateClientToken: function() {
        return Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    },

    /**
     * Hash password using SHA-256 (NOT recommended for production, for demo only)
     * Always hash on server with bcrypt/Argon2 in production
     * @param {string} password - Plain text password
     * @returns {Promise<string>} Hex-encoded hash
     */
    hashPasswordClient: async function(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    }
};

// For browser environment, expose BrowserSecurity
if (typeof window !== 'undefined') {
    window.BrowserSecurity = BrowserSecurity;
}
