/*
    roles.js
    Comprehensive role-based access control system
    Handles permissions, feature access, and UI rendering based on user role
*/

window.legacyHomeCare = window.legacyHomeCare || {};
window.legacyHomeCare.roles = (function() {

    // Role definitions with permissions and UI configuration
    const roleDefinitions = {
        owner: {
            id: 'owner',
            name: 'Owner / Admin',
            description: 'Full system access',
            permissions: ['view_all', 'manage_staff', 'manage_billing', 'manage_branding', 'view_analytics', 'assign_role', 'remove_user'],
            tabs: ['dashboard', 'staff', 'schedules', 'incidents', 'analytics', 'billing', 'branding', 'settings'],
            features: ['gps', 'notifications', 'incident_logging', 'schedules', 'white_label', 'medical_notes'],
            icon: '👤'
        },
        supervisor: {
            id: 'supervisor',
            name: 'Supervisor / Office Manager',
            description: 'Staff and schedule management',
            permissions: ['manage_schedules', 'review_incidents', 'manage_staff', 'view_reports', 'assign_role'],
            tabs: ['dashboard', 'staff', 'schedules', 'incidents', 'analytics', 'notifications'],
            features: ['notifications', 'incident_logging', 'schedules'],
            icon: '📋'
        },
        cna: {
            id: 'cna',
            name: 'CNA / Care Staff',
            description: 'Basic care duties',
            permissions: ['log_shifts', 'complete_tasks', 'report_incidents', 'view_assigned_schedule'],
            tabs: ['schedule', 'tasks', 'shift_log', 'incident_reporting'],
            features: ['schedules', 'incident_logging'],
            icon: '👔'
        },
        rn: {
            id: 'rn',
            name: 'RN / LPN / Nurse',
            description: 'Clinical care duties',
            permissions: ['log_shifts', 'complete_tasks', 'report_incidents', 'view_assigned_schedule', 'clinical_notes', 'log_vitals', 'supervise_notes'],
            tabs: ['schedule', 'tasks', 'clinical_notes', 'incidents', 'alerts', 'client_reports'],
            features: ['schedules', 'incident_logging', 'medical_notes', 'notifications'],
            icon: '⚕️'
        },
        therapist: {
            id: 'therapist',
            name: 'Therapist / Specialist',
            description: 'Therapy-specific duties',
            permissions: ['view_assigned_schedule', 'therapy_notes', 'report_incidents', 'complete_tasks'],
            tabs: ['schedule', 'tasks', 'therapy_notes', 'incidents'],
            features: ['schedules', 'incident_logging'],
            icon: '🏥'
        },
        family: {
            id: 'family',
            name: 'Family / Client',
            description: 'Client-scoped view only',
            permissions: ['view_client_schedule', 'view_tasks_completed', 'view_incidents', 'receive_notifications'],
            tabs: ['client_overview', 'schedule', 'tasks_completed', 'incidents'],
            features: ['notifications'],
            icon: '👨‍👩‍👧'
        },
        agency_owner: {
            id: 'agency_owner',
            name: 'Agency Owner',
            description: 'Agency administrator for subscription account',
            permissions: ['manage_staff', 'manage_schedules', 'view_analytics', 'manage_agency_settings', 'assign_role'],
            tabs: ['dashboard', 'staff', 'schedules', 'reports', 'settings'],
            features: ['schedules', 'notifications'],
            icon: '🏢'
        }
    };

    // Subscription tier feature matrix
    const tierFeatures = {
        1: { // Basic
            roles_allowed: ['supervisor', 'cna'],
            features: ['schedules'],
            restrictions: 'Scheduling only. Max 10 staff.'
        },
        2: { // Pro
            roles_allowed: ['supervisor', 'cna', 'rn'],
            features: ['schedules', 'notifications', 'incident_logging'],
            restrictions: 'Scheduling, notifications, incident logging. Max 50 staff.'
        },
        3: { // Enterprise
            roles_allowed: ['owner', 'supervisor', 'cna', 'rn', 'therapist', 'family'],
            features: ['schedules', 'notifications', 'incident_logging', 'gps', 'white_label', 'medical_notes'],
            restrictions: 'All features available. Unlimited staff.'
        }
    };

    // Get role definition
    function getRole(roleId) {
        return roleDefinitions[roleId.toLowerCase()] || null;
    }

    // Check if user has permission
    function hasPermission(userRole, permission) {
        const role = getRole(userRole);
        return role && role.permissions.includes(permission);
    }

    // Check if user has permission for feature
    function canAccessFeature(userRole, feature, subscriptionTierId) {
        const role = getRole(userRole);
        if (!role) return false;

        // Role must have feature in their capabilities
        if (!role.features.includes(feature)) return false;

        // Check subscription tier allows this feature
        const tier = tierFeatures[subscriptionTierId] || tierFeatures[1];
        return tier.features.includes(feature);
    }

    // Get tabs for user role
    function getTabsForRole(userRole) {
        const role = getRole(userRole);
        return role ? role.tabs : [];
    }

    // Check if role is allowed for subscription tier
    function isRoleAllowedForTier(userRole, subscriptionTierId) {
        const tier = tierFeatures[subscriptionTierId] || tierFeatures[1];
        return tier.roles_allowed.includes(userRole.toLowerCase());
    }

    // Get all available roles
    function getAllRoles() {
        return Object.keys(roleDefinitions).map(key => roleDefinitions[key]);
    }

    // Create role badge HTML
    function getRoleBadge(userRole) {
        const role = getRole(userRole);
        if (!role) return '';
        return `<span style="display: inline-block; background-color: #f0f0f0; padding: 4px 8px; border-radius: 4px; font-size: 12px; color: #666;"><strong>${role.icon}</strong> ${role.name}</span>`;
    }

    // Enforce role-based UI visibility
    function applyRoleBasedUI(userRole, subscriptionTierId) {
        // Get all tab buttons
        const tabButtons = document.querySelectorAll('[data-tab]');
        const allowedTabs = getTabsForRole(userRole);

        tabButtons.forEach(btn => {
            const tabId = btn.getAttribute('data-tab');
            if (allowedTabs.includes(tabId)) {
                btn.style.display = 'block';
            } else {
                btn.style.display = 'none';
            }
        });

        // Hide feature elements not available in subscription tier
        const featureElements = document.querySelectorAll('[data-requires-feature]');
        featureElements.forEach(el => {
            const feature = el.getAttribute('data-requires-feature');
            if (canAccessFeature(userRole, feature, subscriptionTierId)) {
                el.style.display = 'block';
            } else {
                el.style.display = 'none';
            }
        });
    }

    // Create role-restricted content container
    function createRestrictedSection(roleId, subscriptionTierId, innerHtml) {
        if (!isRoleAllowedForTier(roleId, subscriptionTierId)) {
            const tier = tierFeatures[subscriptionTierId];
            return `
                <div style="background-color: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 4px; margin: 10px 0;">
                    <p style="margin: 0; color: #856404;"><strong>⚠️ Feature Not Available</strong></p>
                    <p style="margin: 5px 0 0 0; font-size: 12px; color: #856404;">
                        This role is not available in your subscription tier. ${tier.restrictions}
                    </p>
                </div>
            `;
        }
        return innerHtml;
    }

    // Audit trail entry
    function createAuditEntry(userId, userRole, action, details, timestamp) {
        return {
            id: Math.random().toString(36).substr(2, 9),
            user_id: userId,
            user_role: userRole,
            action: action,
            details: details,
            timestamp: timestamp || new Date().toISOString(),
            ip: 'N/A' // Would be populated from server
        };
    }

    // Log action to audit trail
    function logAction(userId, userRole, action, details) {
        const auditEntry = createAuditEntry(userId, userRole, action, details);
        
        // Store in localStorage (in production: send to server)
        const data = window.getSampleData();
        if (!data.audit_trail) {
            data.audit_trail = [];
        }
        data.audit_trail.push(auditEntry);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        
        return auditEntry;
    }

    // Get audit trail for user or action
    function getAuditTrail(filters) {
        const data = window.getSampleData();
        let trail = data.audit_trail || [];

        if (filters) {
            if (filters.userId) {
                trail = trail.filter(e => e.user_id === filters.userId);
            }
            if (filters.action) {
                trail = trail.filter(e => e.action === filters.action);
            }
            if (filters.startDate) {
                trail = trail.filter(e => new Date(e.timestamp) >= new Date(filters.startDate));
            }
        }

        return trail;
    }

    // Check if user can assign roles to others
    function canAssignRoles(userRole, targetRole, subscriptionTierId) {
        const role = getRole(userRole);
        if (!role || !role.permissions.includes('assign_role')) {
            return false;
        }

        // Check if target role is allowed in subscription tier
        return isRoleAllowedForTier(targetRole, subscriptionTierId);
    }

    // Get assignable roles for a user
    function getAssignableRoles(userRole, subscriptionTierId) {
        if (!canAssignRoles(userRole, null, subscriptionTierId)) {
            return [];
        }

        const tier = tierFeatures[subscriptionTierId] || tierFeatures[1];
        return tier.roles_allowed
            .map(roleId => getRole(roleId))
            .filter(r => r !== null);
    }

    // PUBLIC API
    return {
        // Role access
        getRole,
        getAllRoles,
        getRoleBadge,

        // Permissions
        hasPermission,
        canAccessFeature,
        isRoleAllowedForTier,
        getTabsForRole,
        canAssignRoles,
        getAssignableRoles,

        // UI helpers
        applyRoleBasedUI,
        createRestrictedSection,

        // Audit trail
        logAction,
        getAuditTrail,
        createAuditEntry,

        // Data access
        roleDefinitions,
        tierFeatures
    };

})();
