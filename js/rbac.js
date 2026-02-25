/*
    rbac.js
    Role-based access control utilities.
    
    ROLE HIERARCHY:
    - owner: Platform owner - manages agencies, subscriptions, branding, security. NO patient/staff logs access.
    - agency_owner: Hospital/agency admin - full control over their staff, families, patients. Trusted devices (max 2).
    - supervisor: Staff with monitoring powers - track tasks, alerts, approvals. NO subscriptions/branding.
    - cna/rn/nurse/therapist: Staff - log tasks, see assigned patients only.
    - family: Read-only access to AI summaries of assigned patients.
*/

(function () {
    const ROLE_PERMISSIONS = {
        owner: {
            // Platform owner - admin only, NO patient data
            canManageAgencies: true,
            canManageSubscriptions: true,
            canManageBranding: true,
            canViewAuditLogs: true,
            canManageSecurity: true,
            canDeployUpdates: true,
            canViewPatientData: false,  // KEY: no patient access
            canViewStaffLogs: false,    // KEY: no staff task logs
            canCreateUsers: true,
            canDeleteUsers: true,
            canEditUsers: true,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canManage2FA: true
        },
        agency_owner: {
            // Agency admin - full control within agency
            canManageAgencies: false,
            canManageSubscriptions: false,  // Cannot manage platform subscriptions
            canManageBranding: false,       // Cannot manage platform branding
            canViewAuditLogs: false,
            canManageSecurity: false,
            canDeployUpdates: false,
            canViewPatientData: true,
            canViewStaffLogs: true,
            canCreateUsers: true,
            canDeleteUsers: true,
            canEditUsers: true,
            canAssignClients: true,
            canAssignFamilies: true,
            canApproveVisits: true,
            canViewDashboard: true,
            canManageTrustedDevices: true,
            canViewAISummaries: true,
            canGenerateReports: true,
            unlimitedStaff: true
        },
        supervisor: {
            // Monitoring powers, NO owner privileges
            canManageAgencies: false,
            canManageSubscriptions: false,
            canManageBranding: false,
            canViewAuditLogs: false,
            canManageSecurity: false,
            canDeployUpdates: false,
            canViewPatientData: true,
            canViewStaffLogs: true,
            canCreateUsers: true,
            canDeleteUsers: false,
            canEditUsers: true,
            canAssignClients: true,
            canApproveVisits: true,
            canViewDashboard: true,
            canGrantTempAccess: true,
            canViewAlerts: true,
            canMonitorTasks: true
        },
        cna: {
            canViewPatientData: true,  // Only assigned patients
            canViewStaffLogs: false,
            canCreateUsers: false,
            canDeleteUsers: false,
            canEditUsers: false,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canLogTasks: true,
            canEditAISummary: true,
            onlyAssignedPatients: true
        },
        rn: {
            canViewPatientData: true,
            canViewStaffLogs: false,
            canCreateUsers: false,
            canDeleteUsers: false,
            canEditUsers: false,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canLogTasks: true,
            canEditAISummary: true,
            canAddClinicalNotes: true,
            onlyAssignedPatients: true
        },
        nurse: {
            canViewPatientData: true,
            canViewStaffLogs: false,
            canCreateUsers: false,
            canDeleteUsers: false,
            canEditUsers: false,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canLogTasks: true,
            canEditAISummary: true,
            canAddClinicalNotes: true,
            onlyAssignedPatients: true
        },
        therapist: {
            canViewPatientData: true,
            canViewStaffLogs: false,
            canCreateUsers: false,
            canDeleteUsers: false,
            canEditUsers: false,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canLogTasks: true,
            canEditAISummary: true,
            canAddTherapyNotes: true,
            onlyAssignedPatients: true
        },
        family: {
            // Read-only access
            canViewPatientData: true,  // Only assigned patient
            canViewStaffLogs: false,
            canCreateUsers: false,
            canDeleteUsers: false,
            canEditUsers: false,
            canAssignClients: false,
            canApproveVisits: false,
            canViewDashboard: true,
            canReadAISummaries: true,
            canMessage: false,  // Read-only messaging
            onlyAssignedPatients: true
        }
    };

    const DASHBOARD_MAP = {
        owner: 'owner-dashboard.html',
        supervisor: 'supervisor-dashboard.html',
        cna: 'staff-dashboard.html',
        staff: 'staff-dashboard.html',
        rn: 'nurse-dashboard.html',
        nurse: 'nurse-dashboard.html',
        therapist: 'therapist-dashboard.html',
        family: 'family-portal.html',
        agency_owner: 'agency-owner-dashboard.html'
    };

    const RBAC = {
        normalizeRole(role) {
            return String(role || '').trim().toLowerCase();
        },
        getCurrentUser() {
            const raw = localStorage.getItem('loggedInUser');
            if (!raw) return null;
            try {
                return JSON.parse(raw);
            } catch (e) {
                return null;
            }
        },
        hasValidRole(user) {
            if (!user) return false;
            const role = this.normalizeRole(user.role);
            return Boolean(ROLE_PERMISSIONS[role]);
        },
        can(user, permissionKey) {
            if (!user) return false;
            const role = this.normalizeRole(user.role);
            const perms = ROLE_PERMISSIONS[role];
            if (!perms) return false;
            return perms[permissionKey] === true;
        },
        isAdmin(user) {
            const role = this.normalizeRole(user?.role);
            return role === 'owner' || role === 'supervisor' || role === 'agency_owner';
        },
        isPlatformOwner(user) {
            return this.normalizeRole(user?.role) === 'owner';
        },
        isAgencyOwner(user) {
            return this.normalizeRole(user?.role) === 'agency_owner';
        },
        isSupervisor(user) {
            return this.normalizeRole(user?.role) === 'supervisor';
        },
        isStaff(user) {
            const role = this.normalizeRole(user?.role);
            return ['cna', 'rn', 'nurse', 'therapist', 'staff'].includes(role);
        },
        isFamily(user) {
            return this.normalizeRole(user?.role) === 'family';
        },
        canAccessPatientData(user) {
            return this.can(user, 'canViewPatientData');
        },
        canManageSubscriptions(user) {
            return this.can(user, 'canManageSubscriptions');
        },
        canManageBranding(user) {
            return this.can(user, 'canManageBranding');
        },
        getDashboardForRole(role) {
            const roleKey = this.normalizeRole(role);
            return DASHBOARD_MAP[roleKey] || null;
        }
    };

    window.RBAC = RBAC;
})();
