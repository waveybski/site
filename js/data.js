/*
    data.js
    Simulates the application's database.
*/

// Create a global namespace to avoid polluting the global scope
var legacyHomeCare = legacyHomeCare || {};
legacyHomeCare.data = (function() {

    const sampleData = {
        roles: [
            {
                id: 'owner',
                name: 'Owner / Admin',
                description: 'Full system access',
                permissions: ['view_all', 'manage_staff', 'manage_billing', 'manage_branding', 'view_analytics']
            },
            {
                id: 'supervisor',
                name: 'Supervisor / Office Manager',
                description: 'Staff and schedule management',
                permissions: ['manage_schedules', 'review_incidents', 'manage_staff', 'view_reports']
            },
            {
                id: 'cna',
                name: 'CNA / Care Staff',
                description: 'Basic care duties',
                permissions: ['log_shifts', 'complete_tasks', 'report_incidents', 'view_assigned_schedule']
            },
            {
                id: 'rn',
                name: 'RN / LPN / Nurse',
                description: 'Clinical care duties',
                permissions: ['log_shifts', 'complete_tasks', 'report_incidents', 'view_assigned_schedule', 'clinical_notes', 'log_vitals', 'supervise_notes']
            },
            {
                id: 'therapist',
                name: 'Therapist / Specialist',
                description: 'Therapy-specific duties',
                permissions: ['view_assigned_schedule', 'therapy_notes', 'report_incidents', 'complete_tasks']
            },
            {
                id: 'family',
                name: 'Family / Client',
                description: 'Client-scoped view only',
                permissions: ['view_client_schedule', 'view_tasks_completed', 'view_incidents', 'receive_notifications']
            },
            {
                id: 'agency_owner',
                name: 'Agency Owner',
                description: 'Agency administrator for subscription account',
                permissions: ['manage_staff', 'manage_schedules', 'view_analytics', 'manage_agency_settings']
            }
        ],
        users: [
              { id: 1, username: 'GoolsbyMarquell', password: 'LAworld07', role: 'owner', name: 'Goolsby Marquell', email: 'goolsbymarquell9@gmail.com', phone: '123-456-7890', agency_id: 1 },
              { id: 2, username: 'supervisor', password: 'pass', role: 'supervisor', name: 'Jane Doe', email: 'jane.doe@example.com', phone: '234-567-8901', agency_id: 1 },
              { id: 3, username: 'john_cna', password: 'pass', role: 'cna', name: 'John Smith', email: 'john.smith@example.com', phone: '345-678-9012', agency_id: 1, supervisorId: 2 },
              { id: 6, username: 'nurse_sarah', password: 'pass', role: 'rn', name: 'Sarah Chen', email: 'sarah.chen@example.com', phone: '555-234-5678', agency_id: 1, supervisorId: 2 },
              { id: 7, username: 'therapist_mike', password: 'pass', role: 'therapist', name: 'Mike Thompson', email: 'mike.t@example.com', phone: '555-345-6789', agency_id: 1, supervisorId: 2 },
              { id: 4, username: 'family', password: 'pass', role: 'family', name: 'The Smiths', clientId: 101, email: 'smith.family@example.com', phone: '456-789-0123', agency_id: 1 },
              { id: 5, username: 'sunrisecare', password: 'temppass123', role: 'agency_owner', name: 'Sarah Johnson', email: 'sarah@sunrisecare.com', phone: '555-123-4567', agency_id: 2 },
        ],
        clients: [
            { id: 101, name: 'Richard Miles', familyId: 4, staffId: 3, carePlan: 'Daily walks, medication reminders at 8am and 8pm.' },
            { id: 102, name: 'Carolyn King', familyId: null, staffId: null, carePlan: 'Assistance with meal prep for lunch and dinner.' }
        ],
                schedules: [
            { staffId: 3, clientId: 101, date: '2026-02-25', status: 'Pending' },
            { staffId: 3, clientId: 101, date: '2026-02-26', status: 'Approved' },
            { staffId: 6, clientId: 101, date: '2026-02-25', status: 'Approved' },
            { staffId: 6, clientId: 101, date: '2026-02-27', status: 'Approved' },
            { staffId: 7, clientId: 101, date: '2026-02-26', status: 'Approved' },
            { staffId: 7, clientId: 101, date: '2026-02-28', status: 'Pending' },
        ],
        visitLogs: [],
                incidents: [
            { date: '2026-02-20', clientId: 101, staffId: 3, description: 'Client fell, no injuries.', status: 'Resolved' },
            { date: '2026-02-18', clientId: 102, staffId: null, description: 'Client reported feeling unwell.', status: 'Pending Supervisor Review' },
        ],
                revenue: [
            { month: 'January 2026', amount: 12500, status: 'Paid' },
            { month: 'December 2025', amount: 11800, status: 'Paid' },
            { month: 'November 2025', amount: 11200, status: 'Paid' },
        ],
                performance: [
            { staffId: 3, attendance: '100%', clientFeedback: 'Positive' },
        ],
        feedback: [],
        messages: []
        ,gpsLogs: []
        ,shiftStatus: {}
        ,subscription_tiers: [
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
                roles_allowed: ['owner', 'supervisor', 'cna', 'rn', 'therapist', 'family']
            }
        ]
        ,agencies: [
            {
                id: 1,
                name: 'Legacy Home Care',
                subscription_tier_id: 3,
                subscription_status: 'active',
                subscription_start: '2025-01-01',
                subscription_end: '2026-01-01',
                logo_url: '/assets/logo.svg',
                primary_color: '#1F5B8C',
                secondary_color: '#D7A44B',
                custom_domain: '',
                contact_email: 'admin@legacyhomecare.com',
                contact_phone: '555-100-1000',
                max_supervisors: 2,
                created_at: '2025-01-01'
            },
            {
                id: 2,
                name: 'Sunrise Care Agency',
                subscription_tier_id: 2,
                subscription_status: 'trial',
                subscription_start: '2026-02-01',
                subscription_end: '2026-03-01',
                logo_url: '/assets/logo.svg',
                primary_color: '#27ae60',
                secondary_color: '#f39c12',
                custom_domain: '',
                contact_email: 'sarah@sunrisecare.com',
                contact_phone: '555-123-4567',
                max_supervisors: 2,
                created_at: '2026-02-01'
            },
            {
                id: 3,
                name: 'Mountain View Hospital',
                subscription_tier_id: 3,
                subscription_status: 'active',
                subscription_start: '2025-06-15',
                subscription_end: '2026-06-15',
                logo_url: '/assets/logo.svg',
                primary_color: '#8e44ad',
                secondary_color: '#3498db',
                custom_domain: 'care.mountainviewhospital.com',
                contact_email: 'admin@mvhospital.com',
                contact_phone: '555-456-7890',
                max_supervisors: 2,
                created_at: '2025-06-15'
            },
            {
                id: 4,
                name: 'Coastal Health Services',
                subscription_tier_id: 1,
                subscription_status: 'paused',
                subscription_start: '2025-09-01',
                subscription_end: '2026-09-01',
                logo_url: '/assets/logo.svg',
                primary_color: '#16a085',
                secondary_color: '#e74c3c',
                custom_domain: '',
                contact_email: 'info@coastalhealth.com',
                contact_phone: '555-789-0123',
                max_supervisors: 2,
                created_at: '2025-09-01'
            }
        ]
        ,auditLogs: [
            { id: 1, action: 'Agency Created', target: 'Sunrise Care Agency', user: 'Goolsby Marquell', timestamp: '2026-02-01T10:30:00', details: 'Created new agency with Pro trial' },
            { id: 2, action: 'Branding Updated', target: 'Legacy Home Care', user: 'Goolsby Marquell', timestamp: '2026-02-10T14:15:00', details: 'Updated logo and primary color' },
            { id: 3, action: 'Subscription Paused', target: 'Coastal Health Services', user: 'Goolsby Marquell', timestamp: '2026-02-15T09:00:00', details: 'Subscription paused at client request' },
            { id: 4, action: 'Agency Created', target: 'Mountain View Hospital', user: 'Goolsby Marquell', timestamp: '2025-06-15T11:00:00', details: 'Created new Enterprise agency' }
        ]
    };

    // In a real app, this data would be fetched from a backend API.
    // For now, we'll use localStorage to simulate persistence.
    window.getSampleData = function() {
        if (!localStorage.getItem('legacyHomeCareData')) {
            localStorage.setItem('legacyHomeCareData', JSON.stringify(sampleData));
        }
        return JSON.parse(localStorage.getItem('legacyHomeCareData'));
    }

    // Public API for the data module
    return {
        getSampleData
    };

})();
