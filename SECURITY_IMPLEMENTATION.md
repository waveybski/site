# Legacy Home Care - Security Implementation Guide

## Overview
This document outlines the security architecture, best practices, and implementation details for the Legacy Home Care management system.

---

## 🔐 Security Features Summary

| Feature | Status | Module |
|---------|--------|--------|
| AES-256-GCM Encryption | ✅ Implemented | `js/encryption.js` |
| HTTPS/TLS 1.2+ Enforcement | ✅ Implemented | `server.js` |
| TOTP 2FA (Google Authenticator) | ✅ Implemented | `js/totp-2fa.js` |
| Tenant Isolation | ✅ Implemented | `js/tenant-isolation.js` |
| Login Rate Limiting | ✅ Implemented | `js/security-config.js` |
| Password Hashing (PBKDF2-SHA512) | ✅ Implemented | `server.js` |
| Security Headers (CSP, HSTS, etc.) | ✅ Implemented | `js/security-config.js` |
| Audit Logging | ✅ Implemented | `server.js` |
| Trusted Devices (max 2/agency) | ✅ Implemented | `server.js` |
| Sanitized Logging | ✅ Implemented | `js/encryption.js` |

---

## 🔒 1. Encryption at Rest (AES-256-GCM)

### Overview
All sensitive data is encrypted using AES-256-GCM, an authenticated encryption algorithm that provides both confidentiality and integrity.

**Module:** `js/encryption.js`

### Configuration
```javascript
const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;        // 256-bit key
const IV_LENGTH = 12;          // 96-bit IV (recommended for GCM)
const PBKDF2_ITERATIONS = 100000;
const TAG_LENGTH = 128;        // 128-bit authentication tag
```

### Usage

#### Initialize Encryption
```javascript
const { EncryptionManager } = require('./js/encryption');

// Generate salt (store this securely!)
const salt = EncryptionManager.generateSalt();

// Initialize with master password
await EncryptionManager.initialize('your-secure-password', salt);
```

#### Encrypt/Decrypt Data
```javascript
// Encrypt
const encrypted = await EncryptionManager.encrypt('sensitive patient notes');

// Decrypt
const decrypted = await EncryptionManager.decrypt(encrypted);
```

#### Encrypt Object Fields
```javascript
// Encrypt specific fields
const patient = { name: 'John', ssn: '123-45-6789', notes: 'Medical info' };
const encrypted = await EncryptionManager.encryptFields(patient, ['ssn', 'notes']);

// Decrypt fields
const decrypted = await EncryptionManager.decryptFields(encrypted, ['ssn', 'notes']);
```

### Sensitive Fields (Auto-Encrypt)
```javascript
const SENSITIVE_FIELDS = {
    patient: ['notes', 'carePlan', 'medicalHistory', 'ssn', 'address'],
    visitLog: ['notes', 'observations', 'clinicalNotes'],
    incident: ['description', 'actionTaken'],
    user: ['phone', 'address', 'emergencyContact']
};
```

---

## 🔐 2. Authentication & Password Management

### Password Hashing
**Algorithm:** PBKDF2-SHA512  
**Configuration:**
- **Iterations:** 100,000
- **Salt Length:** 32 bytes (256 bits)
- **Hash Length:** 64 bytes (512 bits)

**Why PBKDF2?**
- Industry-standard key derivation function
- Built into Node.js (no external dependencies initially)
- Approved by NIST

**For Production:** Consider upgrading to Argon2 or bcrypt via npm packages

### Password Requirements
```
✓ Minimum 8 characters
✓ Mix of uppercase & lowercase letters
✓ At least one number
✓ At least one special character (!@#$%^&*)
```

### Implementation

#### Hashing a Password (Server-side)
```javascript
const crypto = require('crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { salt, hash, iterations: 100000 };
}

// Storage
// Save salt + hash + iterations in database (never the plain password)
```

#### Verifying a Password
```javascript
function verifyPassword(password, salt, hash, iterations = 100000) {
  const testHash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return testHash === hash;
}

// During login
if (verifyPassword(inputPassword, storedSalt, storedHash)) {
  // Grant access
}
```

### Login Rate Limiting
```javascript
// Configuration
maxLoginAttempts: 5,
lockoutDurationMinutes: 15

// After 5 failed attempts, account is locked for 15 minutes
```

### API Endpoints

#### Login (with 2FA support)
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_cna",
  "password": "SecurePass123!",
  "totpCode": "123456"  // Optional, required if 2FA enabled
}

Response (200 OK):
{
  "success": true,
  "sessionToken": "abc123...",
  "sessionExpiry": 1708999800000,
  "user": {
    "id": 3,
    "username": "john_cna",
    "name": "John Smith",
    "role": "cna"
  }
}

Response (2FA Required):
{
  "success": false,
  "requires2FA": true,
  "message": "Please enter your 2FA code"
}
```

#### Register User (Admin/Supervisor)
```
POST /api/auth/register-user
Headers: x-user: {"id":1,"role":"owner","..."}
Content-Type: application/json

{
  "username": "new_staff",
  "password": "InitialPass123!",
  "name": "New Staff Member",
  "email": "staff@example.com",
  "phone": "555-1234",
  "role": "cna"
}

Response (201 Created):
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "id": 8,
    "username": "new_staff",
    "name": "New Staff Member",
    "role": "cna"
  }
}
```

---

## 🔄 2. Secure Password Recovery

### Process Flow
1. User requests password reset → email verified
2. System generates time-limited token
3. Token sent to user via email with reset link
4. User clicks link → sets new password
5. Token marked as "used" (one-time use only)

### Token Properties
- **Length:** 64 hex characters (32 bytes)
- **Expiry:** 60 minutes (configurable)
- **One-Time Use:** Single use tokens prevent replay attacks
- **Storage:** In-memory or database with encryption

### API Endpoints

#### Request Password Reset
```
POST /api/auth/request-password-reset
Content-Type: application/json

{
  "email": "user@example.com"
}

Response (200):
{
  "success": true,
  "message": "If an account with this email exists, a reset link has been sent."
}
```

#### Reset Password with Token
```
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "abc123def456...",
  "newPassword": "NewSecurePass123!"
}

Response (200):
{
  "success": true,
  "message": "Password reset successfully. Please login with your new password.",
  "redirect": "/index.html"
}

Error Response (401):
{
  "error": "Reset token has expired"
}
```

#### Change Password (Authenticated User)
```
POST /api/auth/change-password
Headers: x-user: {"id":3,"role":"cna","..."}
Content-Type: application/json

{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass123!"
}

Response (200):
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## 🔒 3. Data Encryption

### Client-Server Transmission
**Protocol:** HTTPS/TLS 1.2+ (required in production)

**Configuration:**
```
✓ All traffic encrypted
✓ Certificate validation required
✓ Perfect Forward Secrecy enabled
✓ HSTS headers added
```

> **Important:** Use `js/encryption.js` for all encryption operations. See Section 1 for AES-256-GCM implementation.

### HTTPS/TLS Setup
```javascript
// server.js - HTTPS configuration
const https = require('https');
const fs = require('fs');

if (fs.existsSync(process.env.SSL_CERT_PATH)) {
  const httpsOptions = {
    key: fs.readFileSync(process.env.SSL_KEY_PATH),
    cert: fs.readFileSync(process.env.SSL_CERT_PATH),
    minVersion: 'TLSv1.2'  // Enforce TLS 1.2+
  };
  
  https.createServer(httpsOptions, app).listen(443);
}
```

---

## 🔐 3.5 Two-Factor Authentication (2FA)

### Overview
TOTP-based two-factor authentication compatible with Google Authenticator, Authy, and other RFC 6238 compliant apps.

**Module:** `js/totp-2fa.js`

### Configuration
```javascript
const TOTP_CONFIG = {
    digits: 6,           // 6-digit codes
    period: 30,          // 30-second time window
    algorithm: 'SHA1',   // HMAC-SHA1 (standard)
    issuer: 'Legacy Home Care'
};
```

### 2FA Setup Flow

#### 1. Enable 2FA for User
```
POST /api/auth/2fa/setup
Headers: x-user: {"id":3,"role":"supervisor","..."}

Response (200):
{
  "success": true,
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUrl": "otpauth://totp/Legacy%20Home%20Care:john@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Legacy%20Home%20Care",
  "backupCodes": ["ABC12345", "DEF67890", "GHI12345", ...]
}
```

#### 2. Verify 2FA Code
```
POST /api/auth/2fa/verify
Headers: x-user: {"id":3,"role":"supervisor","..."}
Content-Type: application/json

{
  "code": "123456"
}

Response (200):
{
  "success": true,
  "message": "2FA enabled successfully"
}
```

#### 3. Check 2FA Status
```
GET /api/auth/2fa/status/:userId
Headers: x-user: {"id":1,"role":"owner","..."}

Response (200):
{
  "enabled": true,
  "enabledAt": "2026-02-25T10:30:00Z"
}
```

#### 4. Disable 2FA
```
POST /api/auth/2fa/disable
Headers: x-user: {"id":3,"role":"supervisor","..."}
Content-Type: application/json

{
  "code": "123456"  // Current valid TOTP code required
}

Response (200):
{
  "success": true,
  "message": "2FA disabled"
}
```

### 2FA Enforcement by Role
```javascript
// Configured in security-config.js
require2FAForRoles: ['owner', 'agency_owner', 'supervisor']

// Users with these roles MUST enable 2FA before accessing the system
```

### Backup Codes
- 8 backup codes generated during setup
- Each code can only be used once
- Store securely (printed or in password manager)

---

## 🏥 3.6 Tenant Isolation (Multi-Tenant Security)

### Overview
Each hospital/agency operates in complete isolation. Data from one tenant cannot be accessed by another.

**Module:** `js/tenant-isolation.js`

### How It Works
```
┌─────────────────────────────────────────────────────┐
│                    Application                       │
├─────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │  Hospital A │  │  Hospital B │  │  Hospital C │ │
│  │  agencyId:1 │  │  agencyId:2 │  │  agencyId:3 │ │
│  ├─────────────┤  ├─────────────┤  ├─────────────┤ │
│  │ Patients    │  │ Patients    │  │ Patients    │ │
│  │ Staff       │  │ Staff       │  │ Staff       │ │
│  │ Schedules   │  │ Schedules   │  │ Schedules   │ │
│  │ Documents   │  │ Documents   │  │ Documents   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────┘
```

### Usage

#### Set Tenant Context
```javascript
const { TenantManager } = require('./js/tenant-isolation');

// Set context at start of request
TenantManager.setContext(user.agencyId);
```

#### Filter Data by Tenant
```javascript
// All data automatically filtered to current agency
const patients = TenantManager.filterByTenant(allPatients);
// Returns only patients where patient.agencyId === currentAgencyId
```

#### Validate Ownership
```javascript
// Before operations, validate the record belongs to user's agency
if (!TenantManager.validateOwnership(patientRecord)) {
    throw new Error('Access denied - cross-tenant access blocked');
}
```

#### Create Scoped Data Accessor
```javascript
// Create accessor that auto-filters all operations
const patientAccessor = TenantManager.createScopedAccessor(patientsCollection);

// All methods auto-filter by current agency
const myPatients = patientAccessor.getAll();
const patient = patientAccessor.getById(5);
```

### Audit Logging
Every cross-tenant access attempt is logged:
```javascript
{
  action: "ACCESS_BLOCKED",
  agencyId: 1,
  targetAgencyId: 2,
  resourceType: "patient",
  resourceId: 45,
  timestamp: "2026-02-25T10:30:00Z",
  userId: 3,
  reason: "Cross-tenant access attempt"
}
```

---

## 📱 3.7 Trusted Devices

### Overview
Agencies can register up to 2 trusted devices. These devices can bypass 2FA for convenience.

### API Endpoints

#### List Trusted Devices
```
GET /api/devices/:agencyId
Headers: x-user: {"id":1,"role":"owner","agencyId":1}

Response (200):
{
  "devices": [
    {
      "id": "device_abc123",
      "name": "Front Desk iPad",
      "registeredAt": 1708858200000
    }
  ]
}
```

#### Register Trusted Device
```
POST /api/devices/register
Headers: x-user: {"id":1,"role":"owner","agencyId":1}
Content-Type: application/json

{
  "deviceId": "unique_device_fingerprint",
  "deviceName": "Nursing Station Computer"
}

Response (201):
{
  "success": true,
  "device": {
    "id": "unique_device_fingerprint",
    "name": "Nursing Station Computer",
    "registeredAt": 1708858200000
  }
}

Error (400 - Max devices):
{
  "error": "Maximum 2 devices per agency"
}
```

#### Remove Trusted Device
```
DELETE /api/devices/:agencyId/:deviceId
Headers: x-user: {"id":1,"role":"owner","agencyId":1}

Response (200):
{
  "success": true
}
```

---

## 🛡️ 4. Session Management

### Session Token
- **Format:** 64-character random hex string
- **Expiry:** 24 hours (configurable)
- **Storage:** Client localStorage (with HTTPS)
- **Invalidation:** Server can revoke tokens

### Session Validation
```javascript
// Client sends with each request
Headers: {
  "x-user": JSON.stringify({
    id: 3,
    username: "john_cna",
    role: "cna",
    sessionToken: "abc123..."
  })
}

// Server validates
if (sessionExpiry < Date.now()) {
  return 401 Unauthorized
}

if (!validateToken(token)) {
  return 401 Unauthorized
}
```

### Secure Headers
```javascript
// Add to middleware
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});
```

---

## 📋 5. Audit Logging

### Logged Events
- User login/logout
- Password changes
- Password reset requests
- User creation
- Role assignment changes
- Data access (configurable)
- Failed authentication attempts

### Audit Entry Structure
```javascript
{
  id: "unique_id",
  user_id: 3,
  user_role: "cna",
  action: "password_changed",
  details: {
    email: "john@example.com",
    changed_by: "user"
  },
  timestamp: "2026-02-25T10:30:00Z"
}
```

### API: Get Audit Trail
```
GET /api/audit-trail
Headers: x-user: {"id":1,"role":"owner","..."}

Response:
{
  "total": 156,
  "entries": [
    {
      "id": "logId123",
      "user_id": 3,
      "user_role": "cna",
      "action": "login",
      "timestamp": "2026-02-25T10:30:00Z"
    },
    ...
  ]
}
```

---

## 🔐 6. Role-Based Access Control (RBAC)

### Roles
- **Owner:** Full system access
- **Agency Owner:** Agency administration
- **Supervisor:** Staff & schedule management
- **RN/LPN:** Clinical care duties
- **CNA:** Basic care duties
- **Therapist:** Therapy services
- **Family:** Read-only client view

### Permission Middleware
```javascript
// Require specific roles
app.post('/api/sensitive-operation', requireRole(['owner', 'supervisor']), (req, res) => {
  // Only owner or supervisor can access
});

// Require permission
app.get('/api/audit-trail', requirePermission('audit_log_view'), (req, res) => {
  // Implementation
});
```

---

## 📱 7. API Security

### Rate Limiting (Recommended)
```javascript
const rateLimit = require('express-rate-limit');

// Prevent brute force attacks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later'
});

app.post('/api/auth/login', loginLimiter, (req, res) => {
  // Login handler
});
```

### Input Validation
```javascript
// All inputs validated before processing
if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
  return res.status(400).json({ error: 'Invalid email' });
}

if (password.length < 8) {
  return res.status(400).json({ error: 'Invalid password format' });
}
```

### SQL Injection Prevention
```javascript
// Use parameterized queries (when using SQL database)
// DO NOT concatenate inputs
const query = 'SELECT * FROM users WHERE username = $1';
const result = await db.query(query, [username]); // Safe

// DON'T DO THIS:
const query = `SELECT * FROM users WHERE username = '${username}'`; // Vulnerable
```

---

## 🌐 8. HTTPS/TLS Configuration

### Production Setup
```javascript
// server.js
const https = require('https');
const fs = require('fs');
const express = require('express');

const app = express();

// Load certificates
const options = {
  key: fs.readFileSync('/path/to/private.key'),
  cert: fs.readFileSync('/path/to/certificate.crt')
};

// Create HTTPS server
const server = https.createServer(options, app);

// Redirect HTTP to HTTPS
const httpApp = express();
httpApp.all('*', (req, res) => {
  res.redirect(301, `https://${req.get('host')}${req.url}`);
});
http.createServer(httpApp).listen(80);

// HTTPS server
server.listen(443, () => {
  console.log('HTTPS server running on port 443');
});
```

### Certificate Options
- **Self-signed:** Development only
- **Let's Encrypt:** Free, auto-renewable (recommended)
- **Commercial CA:** Premium certificates

---

## 📊 9. Database Security (Production)

### Password Storage
```
Table: users
┌────────────────────┬──────────────────┐
│ Column             │ Type             │
├────────────────────┼──────────────────┤
│ id                 │ INT PRIMARY      │
│ username           │ VARCHAR UNIQUE   │
│ password_salt      │ VARCHAR (HASHED) │
│ password_hash      │ VARCHAR (HASHED) │
│ iterations         │ INT              │
│ email              │ VARCHAR          │
│ role               │ VARCHAR          │
│ created_at         │ TIMESTAMP        │
└────────────────────┴──────────────────┘
```

### Encryption Keys Management
```
# Environment variables (never commit to Git)
DATABASE_ENCRYPTION_KEY=abc123def456...
SESSION_SECRET=xyz789abc123...
REFRESH_TOKEN_SECRET=...
```

### Password Reset Tokens
```
Table: password_reset_tokens
┌────────────────────┬──────────────────┐
│ Column             │ Type             │
├────────────────────┼──────────────────┤
│ token              │ VARCHAR (HASHED) │
│ user_id            │ INT FK           │
│ expires_at         │ TIMESTAMP        │
│ used               │ BOOLEAN          │
│ created_at         │ TIMESTAMP        │
└────────────────────┴──────────────────┘
```

---

## 🚀 10. Security Checklist for Production

### Before Launch
- [x] Enable HTTPS/TLS 1.2+ (port 443)
- [x] Implement AES-256-GCM encryption at rest
- [x] Enable TOTP 2FA for admin/supervisor accounts
- [x] Implement rate limiting on login endpoints
- [x] Add tenant isolation per hospital/agency
- [x] Configure security headers (CSP, HSTS, X-Frame-Options)
- [x] Implement sanitized logging
- [x] Set up audit logging
- [x] Configure environment variables for secrets
- [ ] Upgrade to bcrypt or Argon2 for password hashing (optional)
- [ ] Add CAPTCHA to login form (prevent brute force)
- [ ] Implement Web Application Firewall (WAF)
- [ ] Set up automated security scanning
- [ ] Review and audit all API endpoints
- [ ] Implement request signing for API calls
- [ ] Add database backup encryption
- [ ] Set up log aggregation for security events
- [ ] Implement DDoS protection
- [ ] Regular penetration testing

### Ongoing Maintenance
- [ ] Monitor failed login attempts
- [ ] Review audit logs weekly
- [ ] Update dependencies regularly (npm audit)
- [ ] Rotate encryption keys quarterly
- [ ] Conduct security training for staff
- [ ] Test password reset flow monthly
- [ ] Review access logs for anomalies
- [ ] Backup encryption keys in secure locations

---

## 📚 11. Security Resources

### OWASP Top 10
1. Broken Access Control
2. Cryptographic Failures
3. Injection
4. Insecure Design
5. Security Misconfiguration
6. Vulnerable & Outdated Components
7. Authentication Failures
8. Software & Data Integrity Failures
9. Logging & Monitoring Failures
10. Server-Side Request Forgery (SSRF)

### Recommended Libraries
```json
{
  "bcrypt": "^5.1.0",        // Advanced password hashing
  "argon2": "^0.31.0",       // Argon2 password hashing
  "express-rate-limit": "^7.0.0",
  "helmet": "^7.0.0",        // Security headers
  "cors": "^2.8.5",          // Cross-Origin Resource Sharing
  "jsonwebtoken": "^9.0.0",  // JWT tokens
  "dotenv": "^16.0.0",       // Environment variables
  "express-validator": "^7.0.0"
}
```

### Testing Tools
- **Burp Suite:** Web application security testing
- **OWASP ZAP:** Automated security scanning
- **npm audit:** Dependency vulnerability scanning
- **Snyk:** Continuous vulnerability monitoring

---

## 💡 12. Best Practices Summary

### ✅ DO
- Hash all passwords server-side
- Use HTTPS everywhere
- Validate and sanitize all inputs
- Log security events
- Implement rate limiting
- Use strong encryption (AES-256)
- Rotate credentials regularly
- Follow principle of least privilege
- Encrypt sensitive data at rest

### ❌ DON'T
- Store plain passwords
- Use HTTP in production
- Trust client-side validation alone
- Log sensitive data
- Hard-code secrets in code
- Use outdated cryptography
- Share admin credentials
- Allow infinite session duration
- Skip audit logging

---

## 📞 Support & Questions

For security issues, please contact:
- **Email:** security@legacyhomecare.com
- **Bug Bounty:** Use responsible disclosure
- **Response Time:** Critical issues within 24 hours

---

**Last Updated:** February 26, 2026  
**Version:** 2.0  
**Classification:** Internal Use
