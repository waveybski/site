const express = require('express');
const app = express();
const http = require('http');
const https = require('https');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');

// Load security modules
const { SecurityConfig, LoginTracker, PasswordChecker } = require('./js/security-config');
const { EncryptionManager, sanitizeForLogging } = require('./js/encryption');
const { TOTPManager, TwoFactorAuth } = require('./js/totp-2fa');
const { TenantManager, TenantAudit } = require('./js/tenant-isolation');

// Load AI modules
const { generateShiftSummary, initializeOpenAI, getOpenAIClient, buildShiftPrompt } = require('./js/shift-summary-ai');

// Initialize OpenAI client
let openaiAvailable = false;
try {
    const OpenAI = require('openai');
    initializeOpenAI(OpenAI);
    openaiAvailable = true;
    if (process.env.OPENAI_API_KEY) {
        console.log('[AI] OpenAI client initialized');
    } else {
        console.log('[AI] OpenAI SDK loaded - set OPENAI_API_KEY to enable AI features');
    }
} catch (err) {
    console.log('[AI] OpenAI SDK not installed. Run: npm install openai');
}

// Initialize security config from environment
SecurityConfig.initFromEnv(process.env);

// Create HTTPS server if certificates are available
let server;
const sslCertPath = process.env.SSL_CERT_PATH;
const sslKeyPath = process.env.SSL_KEY_PATH;

if (sslCertPath && sslKeyPath && fs.existsSync(sslCertPath) && fs.existsSync(sslKeyPath)) {
    const options = {
        cert: fs.readFileSync(sslCertPath),
        key: fs.readFileSync(sslKeyPath),
        minVersion: 'TLSv1.2' // Enforce TLS 1.2+
    };
    server = https.createServer(options, app);
    console.log('[Security] HTTPS server initialized with TLS 1.2+');
} else {
    server = http.createServer(app);
    if (process.env.NODE_ENV === 'production') {
        console.warn('[Security] WARNING: Running HTTP in production! Set SSL_CERT_PATH and SSL_KEY_PATH.');
    }
}

const { Server } = require("socket.io");
const io = new Server(server, {
    cors: {
        origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : "*",
        methods: ["GET", "POST"]
    }
});

// Apply security headers middleware
app.use(SecurityConfig.headersMiddleware());

// HTTPS enforcement middleware (production only)
app.use(SecurityConfig.httpsEnforcementMiddleware());

// Cache control middleware for static assets
app.use((req, res, next) => {
    const url = req.url;
    
    // Long cache for versioned/hashed assets
    if (url.includes('.min.') || url.includes('bundle.')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); // 1 year
    }
    // Medium cache for CSS/JS
    else if (url.match(/\.(css|js)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 day
    }
    // Short cache for images
    else if (url.match(/\.(png|jpg|jpeg|gif|svg|ico|webp)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=604800'); // 1 week
    }
    // No cache for HTML (always get latest)
    else if (url.match(/\.(html)$/) || url === '/') {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
    
    next();
});

// Serve static files from the root directory
app.use(express.static(__dirname));
app.use(express.json());

// Secure logging middleware
app.use((req, res, next) => {
    if (SecurityConfig.get('sanitizeLogs')) {
        const sanitized = sanitizeForLogging({
            method: req.method,
            path: req.path,
            body: req.body,
            query: req.query
        });
        if (process.env.LOG_LEVEL === 'debug') {
            console.log('[Request]', JSON.stringify(sanitized));
        }
    }
    next();
});

// In-memory session store (demo only)
const sessions = new Map();

// Cookie parser helper
function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  return header.split(';').reduce((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    acc[key] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

// Role normalizer
function normalizeRole(role) {
  return String(role || '').toLowerCase();
}

// Owner branding management route
app.get('/owner/agencies', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboards', 'owner-dashboard.html'));
});

// Configure multer for logo uploads
const uploadDir = path.join(__dirname, 'uploads', 'logos');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  }
});

const upload = multer({ storage: storage });

// In-memory data store (simulating database)
let subscriptionTiers = [
  {
    id: 1,
    name: 'Basic',
    staff_limit: 10,
    can_use_schedules: true,
    can_use_notifications: false,
    can_use_incident_logging: false,
    can_use_gps: false,
    can_use_white_label: false,
    roles_allowed: ['supervisor', 'cna']
  },
  {
    id: 2,
    name: 'Pro',
    staff_limit: 50,
    can_use_schedules: true,
    can_use_notifications: true,
    can_use_incident_logging: true,
    can_use_gps: false,
    can_use_white_label: false,
    roles_allowed: ['supervisor', 'cna', 'rn']
  },
  {
    id: 3,
    name: 'Enterprise',
    staff_limit: -1,
    can_use_schedules: true,
    can_use_notifications: true,
    can_use_incident_logging: true,
    can_use_gps: true,
    can_use_white_label: true,
    roles_allowed: ['owner', 'supervisor', 'cna', 'rn', 'therapist', 'family', 'agency_owner']
  }
];

let agencies = [
  {
    id: 1,
    name: 'Legacy Home Care',
    subscription_tier_id: 3,
    logo_url: '/assets/logo.svg',
    primary_color: '#1F5B8C',
    secondary_color: '#D7A44B',
    custom_domain: '',
    created_at: new Date()
  }
];

let users = [];

// Helper functions
function getAgency(agencyId) {
  return agencies.find(a => a.id === agencyId);
}

function getTier(tierId) {
  return subscriptionTiers.find(t => t.id === tierId);
}

function getStaffCount(agencyId) {
  return users.filter(u => u.role === 'Staff' && u.agency_id === agencyId).length;
}

// Middleware: Require feature access based on subscription tier
function requireFeature(featureName) {
  return (req, res, next) => {
    const user = req.body.user || req.headers['x-user'] 
      ? JSON.parse(req.headers['x-user'] || req.body.user) 
      : null;

    if (!user || !user.agency_id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const agency = getAgency(user.agency_id);
    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    const tier = getTier(agency.subscription_tier_id);
    if (!tier) {
      return res.status(404).json({ error: 'Subscription tier not found' });
    }

    if (!tier[featureName]) {
      return res.status(403).json({
        error: `Upgrade subscription to access this feature`,
        required_tier: tier.name === 'Basic' ? 'Pro or Enterprise' : 'Enterprise',
        current_tier: tier.name
      });
    }

    next();
  };
}

// Middleware: Check staff limit before creating staff
function checkStaffLimit() {
  return (req, res, next) => {
    const user = req.body.user ? JSON.parse(req.body.user) : null;
    
    if (!user || !user.agency_id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const agency = getAgency(user.agency_id);
    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    const tier = getTier(agency.subscription_tier_id);
    if (!tier) {
      return res.status(404).json({ error: 'Subscription tier not found' });
    }

    const staffCount = getStaffCount(user.agency_id);
    
    // Check limit (-1 means unlimited)
    if (tier.staff_limit !== -1 && staffCount >= tier.staff_limit) {
      return res.status(403).json({
        error: `Staff limit reached (${staffCount}/${tier.staff_limit})`,
        current_tier: tier.name,
        staff_count: staffCount,
        staff_limit: tier.staff_limit,
        upgrade_message: `Upgrade your subscription to add more staff.`
      });
    }

    next();
  };
}

// Middleware: Require specific role
function requireRole(allowedRoles) {
  return (req, res, next) => {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    if (!user || !user.role) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userRole = user.role.toLowerCase();
    if (!allowedRoles.map(r => r.toLowerCase()).includes(userRole)) {
      return res.status(403).json({ 
        error: 'Access denied',
        required_role: allowedRoles.join(' or '),
        current_role: userRole
      });
    }

    next();
  };
}

// Middleware: Require permission
function requirePermission(permission) {
  return (req, res, next) => {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    if (!user || !user.role) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // TODO: Check user permission against role definition
    // For now, allow if user is owner or supervisor
    const userRole = user.role.toLowerCase();
    if (!['owner', 'agency_owner', 'supervisor'].includes(userRole)) {
      return res.status(403).json({ 
        error: 'Permission denied',
        required_permission: permission,
        current_role: userRole
      });
    }

    next();
  };
}

// Audit logging
function auditLog(userId, userRole, action, details) {
  if (!global.auditTrail) {
    global.auditTrail = [];
  }
  
  global.auditTrail.push({
    id: Math.random().toString(36).substr(2, 9),
    user_id: userId,
    user_role: userRole,
    action: action,
    details: details,
    timestamp: new Date().toISOString()
  });
}


app.get('/api/sample-data', (req, res) => {
  res.json({
    agencies: agencies,
    users: users
  });
});

// API: Get subscription info for logged-in user
app.get('/api/subscription', (req, res) => {
  try {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    if (!user || !user.agency_id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const agency = getAgency(user.agency_id);
    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    const tier = getTier(agency.subscription_tier_id);
    if (!tier) {
      return res.status(404).json({ error: 'Subscription tier not found' });
    }

    const staffCount = getStaffCount(user.agency_id);

    res.json({
      tier: tier.name,
      tier_id: tier.id,
      staff_limit: tier.staff_limit,
      current_staff_count: staffCount,
      features: {
        schedules: tier.can_use_schedules,
        notifications: tier.can_use_notifications,
        incident_logging: tier.can_use_incident_logging,
        gps: tier.can_use_gps,
        white_label: tier.can_use_white_label
      }
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve root-level pages
app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'register.html'));
});

app.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, 'checkout.html'));
});

app.get('/signup-success', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup-success.html'));
});

// Serve dashboard files from the /dashboards directory
app.get('/:dashboard', (req, res) => {
  const dashboard = req.params.dashboard;
  // A simple security check to prevent directory traversal
  if (dashboard.includes('..')) {
    return res.status(403).send('Forbidden');
  }
  res.sendFile(path.join(__dirname, 'dashboards', `${dashboard}.html`));
});

// API: Get branding for logged-in user
app.get('/api/branding', (req, res) => {
  try {
    const agencyId = parseInt(req.query.agency_id || '1', 10);
        
    // Find agency
    const agency = getAgency(agencyId);
        
    if (!agency) {
      // Return default branding
      return res.json(agencies[0]);
    }

    const tier = getTier(agency.subscription_tier_id);
    
    // Check subscription tier - only Enterprise gets custom branding
    if (tier && tier.can_use_white_label) {
      res.json({
        id: agency.id,
        name: agency.name,
        logo_url: agency.logo_url,
        primary_color: agency.primary_color,
        secondary_color: agency.secondary_color
      });
    } else {
      // Return default Legacy Home Care branding for non-Enterprise tiers
      res.json(agencies[0]);
    }
  } catch (error) {
    console.error('Error fetching branding:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get all agencies (Owner only)
app.get('/api/owner/agencies', (req, res) => {
  try {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;
        
    // Verify user is owner
    if (!user || user.role !== 'Owner') {
      return res.status(403).json({ error: 'Access denied - Owner role required' });
    }

    res.json(agencies);
  } catch (error) {
    console.error('Error fetching agencies:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Create or update agency with logo upload (Owner only)
app.post('/api/owner/agencies', upload.single('logo'), (req, res) => {
  try {
    const { user, agency } = req.body;
        
    // Verify user is owner
    if (!user || user.role !== 'Owner') {
      return res.status(403).json({ error: 'Access denied - Owner role required' });
    }

    const agencyData = JSON.parse(agency);
    
    // Map tier name or ID to tier ID
    let tierId = 3; // Default to Enterprise
    if (agencyData.subscription_tier) {
      const tierInput = String(agencyData.subscription_tier).toLowerCase();
      const foundTier = subscriptionTiers.find(t => 
        t.name.toLowerCase() === tierInput || t.id === parseInt(tierInput, 10)
      );
      if (foundTier) {
        tierId = foundTier.id;
      }
    }
        
    if (agencyData.id) {
      // Update existing agency
      const existingAgency = getAgency(agencyData.id);
      if (existingAgency) {
        existingAgency.name = agencyData.name;
        existingAgency.primary_color = agencyData.primary_color;
        existingAgency.secondary_color = agencyData.secondary_color;
        existingAgency.subscription_tier_id = tierId;
        existingAgency.custom_domain = agencyData.custom_domain || '';
        if (req.file) {
          existingAgency.logo_url = `/uploads/logos/${req.file.filename}`;
        }
        res.json({ success: true, agency: existingAgency });
      } else {
        res.status(404).json({ error: 'Agency not found' });
      }
    } else {
      // Create new agency
      const newAgency = {
        id: Math.max(...agencies.map(a => a.id), 0) + 1,
        name: agencyData.name,
        subscription_tier_id: tierId,
        logo_url: req.file ? `/uploads/logos/${req.file.filename}` : '/assets/logo.svg',
        primary_color: agencyData.primary_color,
        secondary_color: agencyData.secondary_color,
        custom_domain: agencyData.custom_domain || '',
        created_at: new Date()
      };
      agencies.push(newAgency);
      res.json({ success: true, agency: newAgency });
    }
  } catch (error) {
    console.error('Error saving agency:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Create Stripe checkout session (for registration)
app.post('/api/create-checkout-session', (req, res) => {
  try {
    const { agencyName, ownerName, ownerEmail, ownerPhone, plan } = req.body;

    // Validation
    if (!agencyName || !ownerName || !ownerEmail || !plan) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if email already exists
    const existingUser = users.find(u => u.email === ownerEmail);
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Map plan to tier
    const planToTierId = {
      'basic': 1,
      'pro': 2,
      'enterprise': 3
    };
    const tierId = planToTierId[plan] || 1;

    // In a real implementation, this would create a Stripe checkout session
    // For demo purposes, we'll return a session ID and redirect to checkout
    const checkoutSessionId = 'cs_' + Math.random().toString(36).substr(2, 9);
    
    // Store the registration data temporarily (in production: Redis or database)
    const registrationData = {
      checkoutSessionId,
      agencyName,
      ownerName,
      ownerEmail,
      ownerPhone,
      plan,
      tierId,
      timestamp: new Date()
    };

    // Store in memory (in production: use Redis/database)
    if (!global.pendingRegistrations) {
      global.pendingRegistrations = {};
    }
    global.pendingRegistrations[checkoutSessionId] = registrationData;

    res.json({
      sessionId: checkoutSessionId,
      redirectUrl: `/checkout.html?session_id=${checkoutSessionId}`
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Stripe webhook handler (checkout.session.completed)
app.post('/api/stripe/webhook', (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!global.pendingRegistrations || !global.pendingRegistrations[sessionId]) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const regData = global.pendingRegistrations[sessionId];

    // Create new agency
    const newAgencyId = Math.max(...agencies.map(a => a.id), 0) + 1;
    const newAgency = {
      id: newAgencyId,
      name: regData.agencyName,
      subscription_tier_id: regData.tierId,
      logo_url: '/assets/logo.svg',
      primary_color: '#1F5B8C',
      secondary_color: '#D7A44B',
      custom_domain: '',
      created_at: new Date(),
      owner_email: regData.ownerEmail
    };
    agencies.push(newAgency);

    // Generate username from agency name (lowercase, no spaces)
    const generatedUsername = regData.agencyName.toLowerCase().replace(/\s+/g, '');
    
    // Generate temporary password
    const tempPassword = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 4).toUpperCase();

    // Create new AgencyOwner user
    const newUserId = Math.max(...users.map(u => u.id), 0) + 1;
    const newUser = {
      id: newUserId,
      username: generatedUsername,
      password: tempPassword,
      role: 'agency_owner',
      name: regData.ownerName,
      email: regData.ownerEmail,
      phone: regData.ownerPhone || '',
      agency_id: newAgencyId,
      created_at: new Date(),
      password_changed: false // Flag for first login
    };
    users.push(newUser);

    // Audit log
    auditLog(newUserId, 'agency_owner', 'account_created', {
      agency_id: newAgencyId,
      agency_name: regData.agencyName,
      subscription_tier_id: regData.tierId
    });

    // TODO: Send email with credentials to regData.ownerEmail
    // For demo, just log it
    console.log(`
      ============================================
      NEW AGENCY OWNER REGISTRATION
      ============================================
      Agency: ${regData.agencyName}
      Owner: ${regData.ownerName}
      Email: ${regData.ownerEmail}
      
      LOGIN CREDENTIALS:
      Username: ${generatedUsername}
      Temporary Password: ${tempPassword}
      
      Please change password on first login.
      ============================================
    `);

    // Clean up
    delete global.pendingRegistrations[sessionId];

    res.json({
      success: true,
      message: 'Account created successfully',
      agency: newAgency,
      user: {
        username: generatedUsername,
        role: newUser.role,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get temporary credentials (for demo checkout success page)
app.get('/api/checkout/success/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!global.pendingRegistrations || !global.pendingRegistrations[sessionId]) {
      return res.status(404).json({ error: 'Session not found or already processed' });
    }

    const regData = global.pendingRegistrations[sessionId];
    
    res.json({
      sessionId,
      agencyName: regData.agencyName,
      ownerEmail: regData.ownerEmail,
      plan: regData.plan
    });
  } catch (error) {
    console.error('Error fetching checkout success data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get audit trail (Owner only)
app.get('/api/audit-trail', (req, res) => {
  try {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    // Only owners can view audit trail
    if (!user || !['owner', 'agency_owner'].includes(user.role.toLowerCase())) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get trails for user's agency
    let trails = global.auditTrail || [];
    
    if (user.role.toLowerCase() === 'agency_owner') {
      // Agency owners only see their own agency's trails
      trails = trails.filter(t => {
        const userRecord = users.find(u => u.id === t.user_id);
        return userRecord && userRecord.agency_id === user.agency_id;
      });
    }

    res.json({
      total: trails.length,
      entries: trails.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 100)
    });
  } catch (error) {
    console.error('Error fetching audit trail:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Assign role to user (Owner, Supervisor, Agency Owner)
app.post('/api/assign-role', (req, res) => {
  try {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;
    const { targetUserId, newRole } = req.body;

    // Verify user is authorized to assign roles
    const userRole = user?.role?.toLowerCase();
    if (!user || !['owner', 'supervisor', 'agency_owner'].includes(userRole)) {
      return res.status(403).json({ error: 'Permission denied. Only Owner, Supervisor, or Agency Owner can assign roles.' });
    }

    // Validate target user exists
    const targetUser = users.find(u => u.id === parseInt(targetUserId));
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify target user is in same agency (for supervisor/agency_owner)
    if (userRole !== 'owner') {
      if (targetUser.agency_id !== user.agency_id) {
        return res.status(403).json({ error: 'Can only assign roles to users in your agency' });
      }
    }

    // Verify new role is valid
    const validRoles = ['owner', 'supervisor', 'cna', 'rn', 'therapist', 'family', 'agency_owner'];
    if (!validRoles.includes(newRole.toLowerCase())) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check subscription tier allows this role
    const agency = getAgency(targetUser.agency_id);
    const tier = getTier(agency?.subscription_tier_id);
    if (!tier) {
      return res.status(400).json({ error: 'Agency subscription tier not found' });
    }

    if (!tier.roles_allowed || !tier.roles_allowed.includes(newRole.toLowerCase())) {
      return res.status(403).json({
        error: `${newRole} role not available in ${tier.name} subscription tier`,
        available_roles: tier.roles_allowed
      });
    }

    // Update user role
    const oldRole = targetUser.role;
    targetUser.role = newRole.toLowerCase();
    
    // Log action
    auditLog(user.id, userRole, 'role_assigned', {
      target_user_id: targetUserId,
      target_user_name: targetUser.name,
      old_role: oldRole,
      new_role: newRole,
      assigned_by: user.name
    });

    res.json({
      success: true,
      message: `${targetUser.name}'s role changed from ${oldRole} to ${newRole}`,
      user: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role
      }
    });
  } catch (error) {
    console.error('Error assigning role:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get available roles for assignment (based on subscription tier)
app.get('/api/available-roles', (req, res) => {
  try {
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;
    const { agencyId } = req.query;

    // Verify user is authorized
    const userRole = user?.role?.toLowerCase();
    if (!user || !['owner', 'supervisor', 'agency_owner'].includes(userRole)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Get agency subscription tier
    const agency = getAgency(parseInt(agencyId) || user.agency_id);
    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    const tier = getTier(agency.subscription_tier_id);
    if (!tier) {
      return res.status(404).json({ error: 'Subscription tier not found' });
    }

    // Return available roles for this tier
    res.json({
      tier: tier.name,
      tier_id: tier.id,
      available_roles: tier.roles_allowed || [],
      restrictions: `${tier.roles_allowed?.length || 0} roles available`
    });
  } catch (error) {
    console.error('Error fetching available roles:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// SECURE AUTHENTICATION ENDPOINTS
// ============================================

// In-memory password reset tokens (in production: use database/Redis)
let passwordResetTokens = {};
let userPasswords = {}; // Store hashed passwords separately
let twoFactorSecrets = new Map(); // Store 2FA TOTP secrets
let trustedDevices = new Map(); // Store trusted devices per agency

/**
 * Hash password using PBKDF2
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { salt, hash, iterations: 100000 };
}

/**
 * Verify password against hash
 */
function verifyPassword(password, salt, hash, iterations = 100000) {
  const testHash = crypto.pbkdf2Sync(password, salt, iterations, 64, 'sha512').toString('hex');
  return testHash === hash;
}

/**
 * Generate password reset token (expires in 60 minutes)
 */
function generateResetToken(expiryMinutes = 60) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiryTime = Date.now() + (expiryMinutes * 60 * 1000);
  return { token, expiryTime };
}

// API: Register user with secure password (requires Owner/Supervisor)
app.post('/api/auth/register-user', (req, res) => {
  try {
    const { username, password, name, email, phone, role, agencyId } = req.body;
    const authUser = JSON.parse(req.headers['x-user'] || '{}');

    // Verify requester is authorized
    const userRole = authUser?.role?.toLowerCase();
    if (!['owner', 'supervisor', 'agency_owner'].includes(userRole)) {
      return res.status(403).json({ error: 'Permission denied. Only Owner/Supervisor can create users.' });
    }

    // Validate required fields
    if (!username || !password || !name || !email || !role) {
      return res.status(400).json({ error: 'Missing required fields: username, password, name, email, role' });
    }

    // Password minimum length
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Check username doesn't exist
    if (Object.keys(userPasswords).find(u => u === username)) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    // Hash password
    const { salt, hash } = hashPassword(password);
    
    // Store password separately (in production: encrypt in database)
    userPasswords[username] = { salt, hash, iterations: 100000 };

    // Create user in demo data
    const newUserId = Math.max(...users.map(u => u.id), 0) + 1;
    const newUser = {
      id: newUserId,
      username,
      password: '[HASHED]', // Don't store plain password
      name,
      email,
      phone: phone || '',
      role: role.toLowerCase(),
      agency_id: agencyId || 1,
      supervisorId: authUser?.id || null,
      created_at: new Date(),
      password_changed: true
    };
    users.push(newUser);

    // Audit log
    auditLog(authUser?.id, userRole, 'user_created', {
      new_user_id: newUserId,
      new_user_name: name,
      new_user_role: role,
      created_by: authUser?.name
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Server-side login with password verification, rate limiting, and 2FA
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, totpCode } = req.body;

    // Validate request
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Check for lockout
    const lockoutStatus = LoginTracker.checkLockout(username);
    if (lockoutStatus.isLocked) {
      return res.status(429).json({ 
        error: 'Account temporarily locked due to too many failed attempts',
        lockoutEndsAt: lockoutStatus.lockoutEndsAt
      });
    }

    // Find user in demo data
    const user = users.find(u => u.username === username);
    if (!user) {
      // Record failed attempt but don't reveal if user exists
      LoginTracker.recordFailedAttempt(username);
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Check if password is stored (new hashing system)
    const storedPwd = userPasswords[username];
    let isValidPassword = false;

    if (storedPwd) {
      // Use hashed password verification
      isValidPassword = verifyPassword(password, storedPwd.salt, storedPwd.hash, storedPwd.iterations);
    } else if (user.password && user.password !== '[HASHED]') {
      // Fallback to plain password for existing demo accounts (legacy)
      isValidPassword = (user.password === password);
    }

    if (!isValidPassword) {
      const attempt = LoginTracker.recordFailedAttempt(username);
      return res.status(401).json({ 
        error: 'Invalid username or password',
        remainingAttempts: attempt.remaining
      });
    }

    // Check if 2FA is required for this role
    const requires2FA = SecurityConfig.requires2FA(user.role);
    const user2FASecret = twoFactorSecrets.get(user.id);
    
    if (requires2FA && user2FASecret) {
      // 2FA is enabled for this user
      if (!totpCode) {
        return res.status(200).json({
          success: false,
          requires2FA: true,
          message: 'Please enter your 2FA code'
        });
      }
      
      // Verify TOTP code
      const isValid2FA = await TOTPManager.verifyCode(user2FASecret, totpCode);
      if (!isValid2FA) {
        return res.status(401).json({ error: 'Invalid 2FA code' });
      }
    }

    // Clear failed attempts on success
    LoginTracker.clearAttempts(username);

    // Generate secure session token
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const sessionExpiry = Date.now() + (SecurityConfig.get('sessionTimeoutMinutes') * 60 * 1000);

    // Return session info (client stores in localStorage)
    res.json({
      success: true,
      message: 'Login successful',
      sessionToken,
      sessionExpiry,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        agency_id: user.agency_id
      }
    });

    // Audit log
    auditLog(user.id, user.role, 'login', { timestamp: new Date().toISOString() });

  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// 2FA MANAGEMENT ENDPOINTS
// ============================================

// API: Setup 2FA for current user
app.post('/api/auth/2fa/setup', async (req, res) => {
  try {
    const { userId, username } = req.body;
    
    if (!userId || !username) {
      return res.status(400).json({ error: 'User ID and username required' });
    }

    // Generate new secret
    const secret = TOTPManager.generateSecret();
    const setupInfo = TOTPManager.getSetupInfo(secret, username);

    // Store pending setup (not activated until verified)
    twoFactorSecrets.set(`pending_${userId}`, secret);

    res.json({
      success: true,
      setupInfo: {
        secret: setupInfo.secretFormatted,
        otpauthURL: setupInfo.otpauthURL,
        manualEntry: setupInfo.manualEntry
      }
    });

  } catch (error) {
    console.error('Error setting up 2FA:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Verify and activate 2FA
app.post('/api/auth/2fa/verify', async (req, res) => {
  try {
    const { userId, code } = req.body;
    
    if (!userId || !code) {
      return res.status(400).json({ error: 'User ID and verification code required' });
    }

    // Get pending secret
    const pendingSecret = twoFactorSecrets.get(`pending_${userId}`);
    if (!pendingSecret) {
      return res.status(400).json({ error: 'No pending 2FA setup found. Please start setup again.' });
    }

    // Verify the code
    const isValid = await TOTPManager.verifyCode(pendingSecret, code);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid verification code. Please try again.' });
    }

    // Activate 2FA
    twoFactorSecrets.delete(`pending_${userId}`);
    twoFactorSecrets.set(userId, pendingSecret);

    // Generate backup codes
    const backupCodes = [];
    for (let i = 0; i < 8; i++) {
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      backupCodes.push(code.slice(0, 4) + '-' + code.slice(4));
    }

    res.json({
      success: true,
      message: '2FA has been enabled successfully',
      backupCodes: backupCodes
    });

    // Audit log
    auditLog(userId, 'user', '2fa_enabled', { timestamp: new Date().toISOString() });

  } catch (error) {
    console.error('Error verifying 2FA:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Disable 2FA
app.post('/api/auth/2fa/disable', async (req, res) => {
  try {
    const { userId, code, password } = req.body;
    
    if (!userId || !code || !password) {
      return res.status(400).json({ error: 'User ID, 2FA code, and password required' });
    }

    // Find user
    const user = users.find(u => u.id == userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify password
    const storedPwd = userPasswords[user.username];
    let isValidPassword = false;
    if (storedPwd) {
      isValidPassword = verifyPassword(password, storedPwd.salt, storedPwd.hash, storedPwd.iterations);
    } else if (user.password && user.password !== '[HASHED]') {
      isValidPassword = (user.password === password);
    }
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Verify 2FA code
    const secret = twoFactorSecrets.get(userId);
    if (!secret) {
      return res.status(400).json({ error: '2FA is not enabled for this account' });
    }

    const isValid = await TOTPManager.verifyCode(secret, code);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid 2FA code' });
    }

    // Disable 2FA
    twoFactorSecrets.delete(userId);

    res.json({
      success: true,
      message: '2FA has been disabled'
    });

    // Audit log
    auditLog(userId, user.role, '2fa_disabled', { timestamp: new Date().toISOString() });

  } catch (error) {
    console.error('Error disabling 2FA:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Check 2FA status
app.get('/api/auth/2fa/status/:userId', (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const isEnabled = twoFactorSecrets.has(userId);
    
    res.json({
      enabled: isEnabled,
      required: SecurityConfig.requires2FA(users.find(u => u.id == userId)?.role)
    });
  } catch (error) {
    console.error('Error checking 2FA status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// TRUSTED DEVICES MANAGEMENT
// ============================================

// API: Get trusted devices for agency
app.get('/api/devices/:agencyId', (req, res) => {
  try {
    const agencyId = parseInt(req.params.agencyId);
    const devices = trustedDevices.get(agencyId) || [];
    
    res.json({
      devices: devices,
      maxDevices: SecurityConfig.get('maxTrustedDevices'),
      canAddMore: devices.length < SecurityConfig.get('maxTrustedDevices')
    });
  } catch (error) {
    console.error('Error getting devices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Register trusted device
app.post('/api/devices/register', (req, res) => {
  try {
    const { agencyId, deviceName, userAgent } = req.body;
    
    if (!agencyId || !deviceName) {
      return res.status(400).json({ error: 'Agency ID and device name required' });
    }

    let devices = trustedDevices.get(agencyId) || [];
    
    // Check max devices
    const maxDevices = SecurityConfig.get('maxTrustedDevices');
    if (devices.length >= maxDevices) {
      return res.status(400).json({ 
        error: `Maximum ${maxDevices} trusted devices allowed. Please remove an existing device first.`
      });
    }

    // Generate device fingerprint
    const fingerprint = crypto.createHash('sha256')
      .update(userAgent + deviceName + Date.now())
      .digest('hex')
      .substring(0, 16);

    const newDevice = {
      id: Date.now(),
      name: deviceName,
      fingerprint: fingerprint,
      browser: userAgent.includes('Chrome') ? 'Chrome' : 
               userAgent.includes('Firefox') ? 'Firefox' : 
               userAgent.includes('Safari') ? 'Safari' : 'Other',
      registeredAt: new Date().toISOString(),
      lastUsed: new Date().toISOString()
    };

    devices.push(newDevice);
    trustedDevices.set(agencyId, devices);

    res.json({
      success: true,
      device: newDevice,
      message: 'Device registered successfully'
    });

    // Audit log
    auditLog(agencyId, 'agency', 'device_registered', { deviceName });

  } catch (error) {
    console.error('Error registering device:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Remove trusted device
app.delete('/api/devices/:agencyId/:deviceId', (req, res) => {
  try {
    const agencyId = parseInt(req.params.agencyId);
    const deviceId = parseInt(req.params.deviceId);

    let devices = trustedDevices.get(agencyId) || [];
    const deviceIndex = devices.findIndex(d => d.id === deviceId);
    
    if (deviceIndex === -1) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const removedDevice = devices[deviceIndex];
    devices.splice(deviceIndex, 1);
    trustedDevices.set(agencyId, devices);

    res.json({
      success: true,
      message: 'Device removed successfully'
    });

    // Audit log
    auditLog(agencyId, 'agency', 'device_removed', { deviceName: removedDevice.name });

  } catch (error) {
    console.error('Error removing device:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// AI SHIFT SUMMARY GENERATION
// ============================================

// API: Generate shift summary using AI
app.post('/api/ai/shift-summary', async (req, res) => {
  try {
    if (!openaiAvailable) {
      return res.status(503).json({ 
        error: 'AI service unavailable',
        message: 'OpenAI SDK not installed. Run: npm install openai'
      });
    }

    if (!getOpenAIClient()) {
      return res.status(503).json({ 
        error: 'AI service not configured',
        message: 'Set OPENAI_API_KEY environment variable'
      });
    }

    const { shiftData } = req.body;
    
    if (!shiftData) {
      return res.status(400).json({ error: 'Missing shiftData in request body' });
    }

    // Get current user from header
    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log(`[AI] Generating shift summary for user ${user.id}`);

    const result = await generateShiftSummary(shiftData);

    if (result.success) {
      // Audit log
      auditLog(user.id, user.role, 'ai_shift_summary_generated', {
        patientId: shiftData.patient_id,
        shiftDate: shiftData.shift_date
      });
    }

    res.json(result);

  } catch (error) {
    console.error('Error generating AI shift summary:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to generate shift summary'
    });
  }
});

// In-memory AI summary cache (server-side)
const aiSummaryCache = new Map();
const AI_CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function getAICacheKey(shiftData) {
    const keyData = {
        patient: shiftData.patient_name || shiftData.patient_id,
        date: shiftData.shift_date,
        staff: shiftData.staff_name,
        taskCount: (shiftData.tasks || []).length
    };
    return Buffer.from(JSON.stringify(keyData)).toString('base64').replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
}

function getCachedSummary(shiftData) {
    const key = getAICacheKey(shiftData);
    const cached = aiSummaryCache.get(key);
    if (cached && cached.expiry > Date.now()) {
        return cached.data;
    }
    if (cached) {
        aiSummaryCache.delete(key);
    }
    return null;
}

function setCachedSummary(shiftData, summary) {
    const key = getAICacheKey(shiftData);
    aiSummaryCache.set(key, {
        data: summary,
        expiry: Date.now() + AI_CACHE_TTL
    });
}

// API: Batch generate shift summaries (more efficient)
app.post('/api/ai/shift-summary/batch', async (req, res) => {
  try {
    if (!openaiAvailable) {
      return res.status(503).json({ 
        error: 'AI service unavailable',
        message: 'OpenAI SDK not installed'
      });
    }

    const client = getOpenAIClient();
    if (!client) {
      return res.status(503).json({ 
        error: 'AI service not configured',
        message: 'Set OPENAI_API_KEY environment variable'
      });
    }

    const { shifts } = req.body;
    
    if (!shifts || !Array.isArray(shifts)) {
      return res.status(400).json({ error: 'Missing shifts array in request body' });
    }

    if (shifts.length > 10) {
      return res.status(400).json({ error: 'Maximum 10 shifts per batch request' });
    }

    const userHeader = req.headers['x-user'];
    const user = userHeader ? JSON.parse(userHeader) : null;

    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    console.log(`[AI] Batch generating ${shifts.length} summaries for user ${user.id}`);

    const summaries = [];
    
    for (const shiftData of shifts) {
      // Check cache first
      const cached = getCachedSummary(shiftData);
      if (cached) {
        summaries.push({ ...cached, fromCache: true });
        continue;
      }

      // Generate summary
      try {
        const result = await generateShiftSummary(shiftData);
        if (result.success) {
          setCachedSummary(shiftData, result);
        }
        summaries.push(result);
      } catch (error) {
        summaries.push({
          success: false,
          error: error.message
        });
      }
    }

    // Audit log
    auditLog(user.id, user.role, 'ai_batch_summary_generated', {
      count: shifts.length,
      cachedCount: summaries.filter(s => s.fromCache).length
    });

    res.json({ summaries });

  } catch (error) {
    console.error('Error generating batch AI summaries:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to generate batch summaries'
    });
  }
});

// API: Request password reset token
app.post('/api/auth/request-password-reset', (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email required' });
    }

    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      // Don't reveal if email exists (security best practice)
      return res.json({
        success: true,
        message: 'If an account with this email exists, a reset link has been sent.'
      });
    }

    // Generate reset token
    const { token, expiryTime } = generateResetToken(60); // Expires in 60 minutes
    
    // Store token (in production: encrypt and store in database)
    passwordResetTokens[token] = {
      userId: user.id,
      username: user.username,
      email: user.email,
      expiryTime,
      used: false
    };

    // TODO: Send email with reset link
    // For demo: log to console
    console.log(`
      ============================================
      PASSWORD RESET TOKEN GENERATED
      ============================================
      User: ${user.name} (${user.email})
      Token: ${token}
      Expires: ${new Date(expiryTime).toISOString()}
      
      Reset link: /reset-password.html?token=${token}
      ============================================
    `);

    res.json({
      success: true,
      message: 'If an account with this email exists, a reset link has been sent.',
      // For demo only - in production, don't return token to client
      reset_link: `/reset-password.html?token=${token}`
    });

    // Audit log
    auditLog(user.id, user.role, 'password_reset_requested', { email });

  } catch (error) {
    console.error('Error requesting password reset:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Reset password with token
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password required' });
    }

    // Validate password strength
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Validate token
    const resetData = passwordResetTokens[token];
    if (!resetData) {
      return res.status(401).json({ error: 'Invalid or expired reset token' });
    }

    // Check if token is expired
    if (Date.now() > resetData.expiryTime) {
      delete passwordResetTokens[token];
      return res.status(401).json({ error: 'Reset token has expired' });
    }

    // Check if token already used
    if (resetData.used) {
      return res.status(401).json({ error: 'Reset token has already been used' });
    }

    // Find user
    const user = users.find(u => u.id === resetData.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash new password
    const { salt, hash } = hashPassword(newPassword);
    
    // Update password
    userPasswords[user.username] = { salt, hash, iterations: 100000 };
    user.password = '[HASHED]'; // Mark as hashed
    user.password_changed = true;

    // Mark token as used
    resetData.used = true;

    // Audit log
    auditLog(user.id, user.role, 'password_reset_successful', {
      email: user.email,
      reset_by: 'user'
    });

    res.json({
      success: true,
      message: 'Password reset successfully. Please login with your new password.',
      redirect: '/index.html'
    });

  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Change password (authenticated user)
app.post('/api/auth/change-password', (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const authUser = JSON.parse(req.headers['x-user'] || '{}');

    if (!authUser?.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long' });
    }

    // Find user
    const user = users.find(u => u.id === authUser.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const storedPwd = userPasswords[user.username];
    if (!storedPwd) {
      return res.status(400).json({ error: 'User password not initialized properly' });
    }

    if (!verifyPassword(currentPassword, storedPwd.salt, storedPwd.hash, storedPwd.iterations)) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash and update password
    const { salt, hash } = hashPassword(newPassword);
    userPasswords[user.username] = { salt, hash, iterations: 100000 };

    // Audit log
    auditLog(user.id, user.role, 'password_changed', { changed_by: 'user' });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get system security info (for documentation)
app.get('/api/security-info', (req, res) => {
  res.json({
    authentication: {
      method: 'PBKDF2-SHA512',
      iterations: 100000,
      salt_length: 32,
      hash_length: 64,
      password_min_length: 8
    },
    password_reset: {
      token_expiry_minutes: 60,
      token_length: 64,
      one_time_use: true
    },
    encryption: {
      algorithm: 'AES-256-CBC',
      key_length: 32,
      iv_length: 16
    },
    recommendations: [
      'Use HTTPS in production (not HTTP)',
      'Implement bcrypt or Argon2 for enhanced security',
      'Store passwords in secure database with encryption at rest',
      'Use OAuth2/OpenID Connect for enterprise SSO',
      'Enable 2FA for admin/owner accounts'
    ]
  });
});

// ============================================
// SOCKET.IO REAL-TIME
// ============================================

io.on('connection', (socket) => {
  try {
    console.log('a user connected');

    socket.on('disconnect', () => {
      console.log('user disconnected');
    });

    socket.on('chat message', (msg) => {
      console.log('message: ' + JSON.stringify(msg));
      socket.broadcast.emit('chat message', msg);
    });
  } catch (error) {
    console.error('[SERVER ERROR] Uncaught exception in connection handler:', error);
  }
});

const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`Server listening on ${HOST}:${PORT}`);
  console.log(`Local devices can access at http://<your-ip>:${PORT}`);
});
