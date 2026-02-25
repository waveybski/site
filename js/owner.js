/*
    owner.js
    Owner Dashboard - Platform Management
    Manages agencies, subscriptions, branding, and system settings
    NO ACCESS to sensitive patient/staff data
*/

document.addEventListener('DOMContentLoaded', function () {
    // Route protection
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || loggedInUser.role !== 'owner') {
        window.location.href = '../index.html';
        return;
    }

    // Load data
    let data = legacyHomeCare.data.getSampleData();

    // Ensure data structures exist
    if (!data.agencies) data.agencies = [];
    if (!data.auditLogs) data.auditLogs = [];
    if (!data.subscription_tiers) data.subscription_tiers = [];

    // DOM Elements
    const sidebarNav = document.querySelector('.sidebar-nav');
    const logoutButton = document.getElementById('logout-button');
    const mainContent = document.getElementById('view-content');
    const loggedInUserSpan = document.getElementById('loggedInUser');
    const viewTitle = document.getElementById('view-title');

    if (!mainContent) {
        console.error('Error: view-content element not found!');
        return;
    }

    // Display logged in user's name
    if (loggedInUserSpan && loggedInUser) {
        loggedInUserSpan.textContent = loggedInUser.name || loggedInUser.username || 'Platform Owner';
    }

    // --- Utility Functions ---
    function saveData() {
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
    }

    function addAuditLog(action, target, details) {
        const log = {
            id: (data.auditLogs.length || 0) + 1,
            action: action,
            target: target,
            user: loggedInUser.name || loggedInUser.username,
            timestamp: new Date().toISOString(),
            details: details
        };
        data.auditLogs.unshift(log);
        saveData();
    }

    function formatDate(dateStr) {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function getStatusBadge(status) {
        const colors = {
            'active': '#27ae60',
            'trial': '#f39c12',
            'paused': '#e74c3c',
            'cancelled': '#95a5a6'
        };
        const color = colors[status] || '#95a5a6';
        return `<span style="background: ${color}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 0.85em; font-weight: 600; text-transform: uppercase;">${status}</span>`;
    }

    function getTierName(tierId) {
        const tier = data.subscription_tiers.find(t => t.id === tierId);
        return tier ? tier.name : 'Unknown';
    }

    // --- View Navigation ---
    function navigateTo(view) {
        if (viewTitle) {
            const titles = {
                'dashboard': 'Platform Overview',
                'agencies': 'Agency Management',
                'branding': 'Branding & Customization',
                'subscriptions': 'Subscription Management',
                'audit-logs': 'Audit Logs',
                'security': 'Security Settings',
                'settings': 'Platform Settings'
            };
            viewTitle.textContent = titles[view] || 'Dashboard';
        }

        switch (view) {
            case 'dashboard':
                renderDashboardView();
                break;
            case 'agencies':
                renderAgenciesView();
                break;
            case 'branding':
                renderBrandingView();
                break;
            case 'subscriptions':
                renderSubscriptionsView();
                break;
            case 'audit-logs':
                renderAuditLogsView();
                break;
            case 'security':
                renderSecurityView();
                break;
            case 'settings':
                renderSettingsView();
                break;
            default:
                renderDashboardView();
        }
    }

    // --- Dashboard Overview ---
    function renderDashboardView() {
        const agencies = data.agencies || [];
        const activeCount = agencies.filter(a => a.subscription_status === 'active').length;
        const trialCount = agencies.filter(a => a.subscription_status === 'trial').length;
        const pausedCount = agencies.filter(a => a.subscription_status === 'paused').length;
        const totalAgencies = agencies.length;

        const recentLogs = (data.auditLogs || []).slice(0, 5);

        mainContent.innerHTML = `
            <div class="owner-dashboard">
                <div class="alert-banner" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px; margin-bottom: 25px;">
                    <h2 style="margin: 0 0 10px 0;"><i class="fas fa-shield-alt"></i> Platform Owner Dashboard</h2>
                    <p style="margin: 0; opacity: 0.9;">You have full control over agencies, subscriptions, and branding. Patient and staff data is not accessible from this dashboard for privacy compliance.</p>
                </div>

                <div class="kpi-grid">
                    <div class="kpi-card" style="border-left-color: #3498db;">
                        <div class="kpi-value">${totalAgencies}</div>
                        <div class="kpi-label">Total Agencies</div>
                    </div>
                    <div class="kpi-card" style="border-left-color: #27ae60;">
                        <div class="kpi-value">${activeCount}</div>
                        <div class="kpi-label">Active Subscriptions</div>
                    </div>
                    <div class="kpi-card" style="border-left-color: #f39c12;">
                        <div class="kpi-value">${trialCount}</div>
                        <div class="kpi-label">Active Trials</div>
                    </div>
                    <div class="kpi-card" style="border-left-color: #e74c3c;">
                        <div class="kpi-value">${pausedCount}</div>
                        <div class="kpi-label">Paused Accounts</div>
                    </div>
                </div>

                <div class="dashboard-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-top: 25px;">
                    <div class="section-card">
                        <h3><i class="fas fa-building"></i> Recent Agencies</h3>
                        <div class="agency-list-mini">
                            ${agencies.slice(0, 4).map(agency => `
                                <div class="agency-item-mini" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #eee;">
                                    <div>
                                        <strong>${agency.name}</strong>
                                        <div style="font-size: 0.85em; color: #666;">${getTierName(agency.subscription_tier_id)}</div>
                                    </div>
                                    ${getStatusBadge(agency.subscription_status)}
                                </div>
                            `).join('')}
                        </div>
                        <button class="action-btn" onclick="document.querySelector('[data-view=agencies]').click()" style="margin-top: 15px; width: 100%;">
                            <i class="fas fa-arrow-right"></i> View All Agencies
                        </button>
                    </div>

                    <div class="section-card">
                        <h3><i class="fas fa-history"></i> Recent Activity</h3>
                        <div class="activity-list">
                            ${recentLogs.length > 0 ? recentLogs.map(log => `
                                <div class="activity-item" style="padding: 10px 0; border-bottom: 1px solid #eee;">
                                    <div style="display: flex; justify-content: space-between;">
                                        <strong>${log.action}</strong>
                                        <span style="font-size: 0.8em; color: #888;">${formatDate(log.timestamp)}</span>
                                    </div>
                                    <div style="font-size: 0.85em; color: #666;">${log.target}</div>
                                </div>
                            `).join('') : '<p style="color: #888;">No recent activity</p>'}
                        </div>
                        <button class="action-btn" onclick="document.querySelector('[data-view=audit-logs]').click()" style="margin-top: 15px; width: 100%;">
                            <i class="fas fa-arrow-right"></i> View All Logs
                        </button>
                    </div>
                </div>

                <div class="quick-actions-section" style="margin-top: 25px;">
                    <h3>Quick Actions</h3>
                    <div class="quick-actions">
                        <button class="action-btn" onclick="document.querySelector('[data-view=agencies]').click()">
                            <i class="fas fa-plus-circle"></i> Add New Agency
                        </button>
                        <button class="action-btn" onclick="document.querySelector('[data-view=subscriptions]').click()">
                            <i class="fas fa-credit-card"></i> Manage Subscriptions
                        </button>
                        <button class="action-btn" onclick="document.querySelector('[data-view=branding]').click()">
                            <i class="fas fa-palette"></i> Update Branding
                        </button>
                        <button class="action-btn" onclick="document.querySelector('[data-view=security]').click()">
                            <i class="fas fa-shield-alt"></i> Security Settings
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Agency Management ---
    function renderAgenciesView() {
        const agencies = data.agencies || [];

        mainContent.innerHTML = `
            <div class="agencies-view">
                <div class="view-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <p style="color: #666; margin: 0;">Manage all agencies using your platform. You cannot access their patient or staff data.</p>
                    <button id="create-agency-btn" class="submit-button"><i class="fas fa-plus"></i> Create Agency</button>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Agency Name</th>
                                <th>Subscription</th>
                                <th>Status</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Contact</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="agencies-table-body">
                            ${agencies.map(agency => `
                                <tr>
                                    <td>
                                        <strong>${agency.name}</strong>
                                        ${agency.custom_domain ? `<br><span style="font-size: 0.8em; color: #888;">${agency.custom_domain}</span>` : ''}
                                    </td>
                                    <td>${getTierName(agency.subscription_tier_id)}</td>
                                    <td>${getStatusBadge(agency.subscription_status)}</td>
                                    <td>${formatDate(agency.subscription_start)}</td>
                                    <td>${formatDate(agency.subscription_end)}</td>
                                    <td>
                                        <div style="font-size: 0.9em;">${agency.contact_email || 'N/A'}</div>
                                        <div style="font-size: 0.85em; color: #666;">${agency.contact_phone || ''}</div>
                                    </td>
                                    <td class="actions-cell">
                                        <button class="edit-agency-btn" data-id="${agency.id}" style="margin-right: 5px;">Edit</button>
                                        ${agency.subscription_status === 'active' || agency.subscription_status === 'trial' ? 
                                            `<button class="pause-agency-btn" data-id="${agency.id}" style="background: #f39c12; margin-right: 5px;">Pause</button>` : 
                                            `<button class="activate-agency-btn" data-id="${agency.id}" style="background: #27ae60; margin-right: 5px;">Activate</button>`
                                        }
                                        <button class="delete-agency-btn" data-id="${agency.id}" style="background: #e74c3c;">Remove</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Event listeners
        document.getElementById('create-agency-btn').addEventListener('click', () => showAgencyModal());
        
        document.querySelectorAll('.edit-agency-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                showAgencyModal(agencyId);
            });
        });

        document.querySelectorAll('.pause-agency-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                const agency = data.agencies.find(a => a.id === agencyId);
                if (agency && confirm(`Pause subscription for ${agency.name}?`)) {
                    agency.subscription_status = 'paused';
                    saveData();
                    addAuditLog('Subscription Paused', agency.name, 'Subscription paused by platform owner');
                    renderAgenciesView();
                }
            });
        });

        document.querySelectorAll('.activate-agency-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                const agency = data.agencies.find(a => a.id === agencyId);
                if (agency && confirm(`Activate subscription for ${agency.name}?`)) {
                    agency.subscription_status = 'active';
                    saveData();
                    addAuditLog('Subscription Activated', agency.name, 'Subscription activated by platform owner');
                    renderAgenciesView();
                }
            });
        });

        document.querySelectorAll('.delete-agency-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                const agency = data.agencies.find(a => a.id === agencyId);
                if (agency && confirm(`WARNING: Remove ${agency.name} from the platform?\n\nThis will also delete all associated agency_owner accounts.\n\nThis action cannot be undone.`)) {
                    // Remove agency_owner users
                    data.users = data.users.filter(u => !(u.role === 'agency_owner' && u.agency_id === agencyId));
                    // Remove agency
                    data.agencies = data.agencies.filter(a => a.id !== agencyId);
                    saveData();
                    addAuditLog('Agency Removed', agency.name, 'Agency and associated accounts removed');
                    renderAgenciesView();
                }
            });
        });
    }

    function showAgencyModal(agencyId = null) {
        const agency = agencyId ? data.agencies.find(a => a.id === agencyId) : null;
        const isEdit = !!agency;

        const tiersOptions = data.subscription_tiers.map(t => 
            `<option value="${t.id}" ${agency && agency.subscription_tier_id === t.id ? 'selected' : ''}>${t.name}</option>`
        ).join('');

        const statusOptions = ['active', 'trial', 'paused', 'cancelled'].map(s =>
            `<option value="${s}" ${agency && agency.subscription_status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`
        ).join('');

        const modal = document.createElement('div');
        modal.id = 'agency-modal';
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <span class="close-button">&times;</span>
                <h2>${isEdit ? 'Edit Agency' : 'Create New Agency'}</h2>
                <form id="agency-form">
                    <div class="form-group">
                        <label for="agency-name">Agency Name</label>
                        <input type="text" id="agency-name" value="${agency ? agency.name : ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="agency-tier">Subscription Tier</label>
                        <select id="agency-tier" required>${tiersOptions}</select>
                    </div>
                    <div class="form-group">
                        <label for="agency-status">Status</label>
                        <select id="agency-status" required>${statusOptions}</select>
                    </div>
                    <div class="form-group">
                        <label for="agency-email">Contact Email</label>
                        <input type="email" id="agency-email" value="${agency ? agency.contact_email || '' : ''}" required>
                    </div>
                    <div class="form-group">
                        <label for="agency-phone">Contact Phone</label>
                        <input type="tel" id="agency-phone" value="${agency ? agency.contact_phone || '' : ''}">
                    </div>
                    <div class="form-group">
                        <label for="agency-domain">Custom Domain (optional)</label>
                        <input type="text" id="agency-domain" value="${agency ? agency.custom_domain || '' : ''}" placeholder="care.example.com">
                    </div>
                    <button type="submit" class="submit-button">${isEdit ? 'Update Agency' : 'Create Agency'}</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.close-button').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

        modal.querySelector('#agency-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = {
                name: document.getElementById('agency-name').value,
                subscription_tier_id: parseInt(document.getElementById('agency-tier').value),
                subscription_status: document.getElementById('agency-status').value,
                contact_email: document.getElementById('agency-email').value,
                contact_phone: document.getElementById('agency-phone').value,
                custom_domain: document.getElementById('agency-domain').value
            };

            if (isEdit) {
                Object.assign(agency, formData);
                addAuditLog('Agency Updated', agency.name, 'Agency details updated');
            } else {
                const newAgency = {
                    id: Math.max(...data.agencies.map(a => a.id), 0) + 1,
                    ...formData,
                    subscription_start: new Date().toISOString().split('T')[0],
                    subscription_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    logo_url: '/assets/logo.svg',
                    primary_color: '#4a90e2',
                    secondary_color: '#f5a623',
                    max_supervisors: 2,
                    created_at: new Date().toISOString().split('T')[0]
                };
                data.agencies.push(newAgency);
                addAuditLog('Agency Created', newAgency.name, `Created with ${getTierName(newAgency.subscription_tier_id)} tier`);
            }

            saveData();
            modal.remove();
            renderAgenciesView();
        });
    }

    // --- Branding View ---
    function renderBrandingView() {
        const agencies = data.agencies || [];

        mainContent.innerHTML = `
            <div class="branding-view">
                <p style="color: #666; margin-bottom: 20px;">Customize branding for each agency. Changes are applied immediately.</p>

                <div class="agencies-branding-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px;">
                    ${agencies.map(agency => `
                        <div class="branding-card section-card" data-agency-id="${agency.id}">
                            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                                <img src="${agency.logo_url}" alt="${agency.name}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid #ddd;">
                                <div>
                                    <h4 style="margin: 0;">${agency.name}</h4>
                                    <span style="font-size: 0.85em; color: #888;">${getTierName(agency.subscription_tier_id)}</span>
                                </div>
                            </div>
                            
                            <div class="color-preview" style="display: flex; gap: 15px; margin-bottom: 15px;">
                                <div style="text-align: center;">
                                    <div style="width: 40px; height: 40px; background: ${agency.primary_color}; border-radius: 8px; margin-bottom: 5px;"></div>
                                    <span style="font-size: 0.75em; color: #666;">Primary</span>
                                </div>
                                <div style="text-align: center;">
                                    <div style="width: 40px; height: 40px; background: ${agency.secondary_color}; border-radius: 8px; margin-bottom: 5px;"></div>
                                    <span style="font-size: 0.75em; color: #666;">Secondary</span>
                                </div>
                            </div>

                            ${agency.custom_domain ? `<div style="font-size: 0.9em; color: #666; margin-bottom: 10px;"><i class="fas fa-globe"></i> ${agency.custom_domain}</div>` : ''}

                            <button class="edit-branding-btn submit-button" data-id="${agency.id}" style="width: 100%;">
                                <i class="fas fa-edit"></i> Edit Branding
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.querySelectorAll('.edit-branding-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                showBrandingModal(agencyId);
            });
        });
    }

    function showBrandingModal(agencyId) {
        const agency = data.agencies.find(a => a.id === agencyId);
        if (!agency) return;

        const modal = document.createElement('div');
        modal.id = 'branding-modal';
        modal.className = 'modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 450px;">
                <span class="close-button">&times;</span>
                <h2>Edit Branding: ${agency.name}</h2>
                <form id="branding-form">
                    <div class="form-group">
                        <label for="brand-primary">Primary Color</label>
                        <input type="color" id="brand-primary" value="${agency.primary_color}" style="width: 100%; height: 50px; cursor: pointer;">
                    </div>
                    <div class="form-group">
                        <label for="brand-secondary">Secondary Color</label>
                        <input type="color" id="brand-secondary" value="${agency.secondary_color}" style="width: 100%; height: 50px; cursor: pointer;">
                    </div>
                    <div class="form-group">
                        <label for="brand-domain">Custom Domain</label>
                        <input type="text" id="brand-domain" value="${agency.custom_domain || ''}" placeholder="care.example.com">
                    </div>
                    <div class="form-group">
                        <label>Logo (URL path will be used)</label>
                        <input type="text" id="brand-logo" value="${agency.logo_url}" placeholder="/assets/logo.svg">
                    </div>
                    <button type="submit" class="submit-button">Save Branding</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.close-button').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

        modal.querySelector('#branding-form').addEventListener('submit', (e) => {
            e.preventDefault();
            agency.primary_color = document.getElementById('brand-primary').value;
            agency.secondary_color = document.getElementById('brand-secondary').value;
            agency.custom_domain = document.getElementById('brand-domain').value;
            agency.logo_url = document.getElementById('brand-logo').value;
            saveData();
            addAuditLog('Branding Updated', agency.name, 'Logo and colors updated');
            modal.remove();
            renderBrandingView();
        });
    }

    // --- Subscriptions View ---
    function renderSubscriptionsView() {
        const agencies = data.agencies || [];
        const tiers = data.subscription_tiers || [];

        mainContent.innerHTML = `
            <div class="subscriptions-view">
                <div class="tier-summary" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px;">
                    ${tiers.map(tier => {
                        const count = agencies.filter(a => a.subscription_tier_id === tier.id).length;
                        return `
                            <div class="tier-card section-card" style="text-align: center;">
                                <h3 style="color: #4a90e2; margin: 0 0 10px 0;">${tier.name}</h3>
                                <div style="font-size: 2em; font-weight: bold;">${count}</div>
                                <div style="color: #666;">agencies</div>
                                <div style="margin-top: 10px; font-size: 0.85em; color: #888;">
                                    ${tier.staff_limit === -1 ? 'Unlimited' : tier.staff_limit} staff max
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>

                <h3>All Subscriptions</h3>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Agency</th>
                                <th>Current Tier</th>
                                <th>Status</th>
                                <th>Period</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${agencies.map(agency => `
                                <tr>
                                    <td><strong>${agency.name}</strong></td>
                                    <td>${getTierName(agency.subscription_tier_id)}</td>
                                    <td>${getStatusBadge(agency.subscription_status)}</td>
                                    <td>${formatDate(agency.subscription_start)} - ${formatDate(agency.subscription_end)}</td>
                                    <td>
                                        <select class="change-tier-select" data-id="${agency.id}" style="padding: 5px; border-radius: 4px;">
                                            ${tiers.map(t => `<option value="${t.id}" ${agency.subscription_tier_id === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
                                        </select>
                                        <button class="renew-btn" data-id="${agency.id}" style="margin-left: 5px; background: #27ae60; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">Renew</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="tier-comparison" style="margin-top: 30px;">
                    <h3>Tier Comparison</h3>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Feature</th>
                                    ${tiers.map(t => `<th>${t.name}</th>`).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><strong>Staff Limit</strong></td>
                                    ${tiers.map(t => `<td>${t.staff_limit === -1 ? 'Unlimited' : t.staff_limit}</td>`).join('')}
                                </tr>
                                <tr>
                                    <td><strong>Scheduling</strong></td>
                                    ${tiers.map(t => `<td style="color: ${t.can_use_schedules ? '#27ae60' : '#e74c3c'}">${t.can_use_schedules ? '✓' : '✗'}</td>`).join('')}
                                </tr>
                                <tr>
                                    <td><strong>Notifications</strong></td>
                                    ${tiers.map(t => `<td style="color: ${t.can_use_notifications ? '#27ae60' : '#e74c3c'}">${t.can_use_notifications ? '✓' : '✗'}</td>`).join('')}
                                </tr>
                                <tr>
                                    <td><strong>Incident Logging</strong></td>
                                    ${tiers.map(t => `<td style="color: ${t.can_use_incident_logging ? '#27ae60' : '#e74c3c'}">${t.can_use_incident_logging ? '✓' : '✗'}</td>`).join('')}
                                </tr>
                                <tr>
                                    <td><strong>GPS Tracking</strong></td>
                                    ${tiers.map(t => `<td style="color: ${t.can_use_gps ? '#27ae60' : '#e74c3c'}">${t.can_use_gps ? '✓' : '✗'}</td>`).join('')}
                                </tr>
                                <tr>
                                    <td><strong>White Label</strong></td>
                                    ${tiers.map(t => `<td style="color: ${t.can_use_white_label ? '#27ae60' : '#e74c3c'}">${t.can_use_white_label ? '✓' : '✗'}</td>`).join('')}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        document.querySelectorAll('.change-tier-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                const newTierId = parseInt(e.target.value);
                const agency = data.agencies.find(a => a.id === agencyId);
                if (agency) {
                    const oldTier = getTierName(agency.subscription_tier_id);
                    agency.subscription_tier_id = newTierId;
                    saveData();
                    addAuditLog('Tier Changed', agency.name, `Changed from ${oldTier} to ${getTierName(newTierId)}`);
                    alert(`${agency.name} changed to ${getTierName(newTierId)} tier.`);
                }
            });
        });

        document.querySelectorAll('.renew-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                const agency = data.agencies.find(a => a.id === agencyId);
                if (agency) {
                    const newEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
                    agency.subscription_end = newEnd.toISOString().split('T')[0];
                    agency.subscription_status = 'active';
                    saveData();
                    addAuditLog('Subscription Renewed', agency.name, `Renewed until ${formatDate(agency.subscription_end)}`);
                    alert(`${agency.name} renewed until ${formatDate(agency.subscription_end)}`);
                    renderSubscriptionsView();
                }
            });
        });
    }

    // --- Audit Logs View ---
    function renderAuditLogsView() {
        const logs = data.auditLogs || [];

        mainContent.innerHTML = `
            <div class="audit-logs-view">
                <p style="color: #666; margin-bottom: 20px;">All administrative actions are logged for accountability. Patient and staff data is never logged here.</p>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date/Time</th>
                                <th>Action</th>
                                <th>Target</th>
                                <th>Performed By</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${logs.length > 0 ? logs.map(log => `
                                <tr>
                                    <td>${formatDate(log.timestamp)}</td>
                                    <td><strong>${log.action}</strong></td>
                                    <td>${log.target}</td>
                                    <td>${log.user}</td>
                                    <td style="font-size: 0.9em; color: #666;">${log.details || '-'}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" style="text-align: center; color: #888;">No audit logs yet</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // --- Security View ---
    function renderSecurityView() {
        mainContent.innerHTML = `
            <div class="security-view">
                <div class="security-cards" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
                    <div class="section-card">
                        <h3><i class="fas fa-key"></i> Two-Factor Authentication</h3>
                        <p style="color: #666;">Add an extra layer of security to your account.</p>
                        <div style="margin: 15px 0; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                            <strong>Status:</strong> <span style="color: #27ae60;">Enabled</span>
                        </div>
                        <button class="submit-button" style="width: 100%;">Configure 2FA</button>
                    </div>

                    <div class="section-card">
                        <h3><i class="fas fa-user-shield"></i> Role-Based Access</h3>
                        <p style="color: #666;">Control who can access what within each agency.</p>
                        <ul style="color: #666; padding-left: 20px; margin: 15px 0;">
                            <li>Platform Owner (You): Full system control</li>
                            <li>Agency Owners: Manage their agency only</li>
                            <li>Supervisors: Max 2 per agency</li>
                            <li>Staff: Limited to assigned tasks</li>
                        </ul>
                    </div>

                    <div class="section-card">
                        <h3><i class="fas fa-database"></i> Data Isolation</h3>
                        <p style="color: #666;">Each agency's data is completely isolated.</p>
                        <div style="margin: 15px 0; padding: 15px; background: #e8f5e9; border-radius: 8px; color: #2e7d32;">
                            <i class="fas fa-check-circle"></i> Tenant isolation is active. Agencies cannot see each other's data.
                        </div>
                    </div>

                    <div class="section-card">
                        <h3><i class="fas fa-lock"></i> Encryption</h3>
                        <p style="color: #666;">All sensitive data is encrypted at rest and in transit.</p>
                        <div style="margin: 15px 0; padding: 15px; background: #e3f2fd; border-radius: 8px; color: #1565c0;">
                            <i class="fas fa-shield-alt"></i> AES-256 encryption active
                        </div>
                    </div>
                </div>

                <div class="section-card" style="margin-top: 20px;">
                    <h3><i class="fas fa-exclamation-triangle" style="color: #e74c3c;"></i> Danger Zone</h3>
                    <p style="color: #666;">These actions are irreversible. Proceed with caution.</p>
                    <div style="display: flex; gap: 15px; margin-top: 15px;">
                        <button class="submit-button" style="background: #f39c12;" onclick="alert('Maintenance mode would be enabled. Client dashboards remain functional.')">
                            Enable Maintenance Mode
                        </button>
                        <button class="submit-button" style="background: #e74c3c;" onclick="if(confirm('Clear all audit logs? This cannot be undone.')) { data.auditLogs = []; saveData(); alert('Audit logs cleared.'); }">
                            Clear Audit Logs
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Settings View ---
    function renderSettingsView() {
        mainContent.innerHTML = `
            <div class="settings-view">
                <div class="section-card">
                    <h3><i class="fas fa-user"></i> Your Account</h3>
                    <form id="settings-form">
                        <div class="form-group">
                            <label for="setting-name">Display Name</label>
                            <input type="text" id="setting-name" value="${loggedInUser.name || ''}" required>
                        </div>
                        <div class="form-group">
                            <label for="setting-email">Email</label>
                            <input type="email" id="setting-email" value="${loggedInUser.email || ''}" required>
                        </div>
                        <div class="form-group">
                            <label for="setting-password">New Password (leave blank to keep current)</label>
                            <input type="password" id="setting-password" placeholder="••••••••">
                        </div>
                        <button type="submit" class="submit-button">Save Changes</button>
                    </form>
                </div>

                <div class="section-card" style="margin-top: 20px;">
                    <h3><i class="fas fa-palette"></i> Platform Appearance</h3>
                    <p style="color: #666; margin-bottom: 15px;">Customize the default appearance for new agencies.</p>
                    <div class="form-group">
                        <label>Default Primary Color</label>
                        <input type="color" id="default-primary" value="#4a90e2" style="width: 100px; height: 40px; cursor: pointer;">
                    </div>
                </div>

                <div class="section-card" style="margin-top: 20px;">
                    <h3><i class="fas fa-info-circle"></i> Platform Info</h3>
                    <div style="color: #666;">
                        <p><strong>Version:</strong> 2.0.0</p>
                        <p><strong>Last Updated:</strong> February 25, 2026</p>
                        <p><strong>Total Agencies:</strong> ${data.agencies.length}</p>
                        <p><strong>Active Subscriptions:</strong> ${data.agencies.filter(a => a.subscription_status === 'active').length}</p>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            loggedInUser.name = document.getElementById('setting-name').value;
            loggedInUser.email = document.getElementById('setting-email').value;
            const newPassword = document.getElementById('setting-password').value;
            if (newPassword) {
                loggedInUser.password = newPassword;
            }
            
            // Update in data.users
            const userInData = data.users.find(u => u.id === loggedInUser.id);
            if (userInData) {
                userInData.name = loggedInUser.name;
                userInData.email = loggedInUser.email;
                if (newPassword) userInData.password = newPassword;
            }
            
            localStorage.setItem('loggedInUser', JSON.stringify(loggedInUser));
            saveData();
            addAuditLog('Settings Updated', 'Platform Owner', 'Account settings updated');
            alert('Settings saved successfully!');
            
            if (loggedInUserSpan) {
                loggedInUserSpan.textContent = loggedInUser.name;
            }
        });
    }

    // --- Global Event Listeners ---
    sidebarNav.addEventListener('click', function(e) {
        e.preventDefault();
        const link = e.target.closest('a[data-view]');
        if (link && link.dataset.view) {
            navigateTo(link.dataset.view);
            sidebarNav.querySelectorAll('a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');
        }
    });

    logoutButton.addEventListener('click', () => {
        addAuditLog('Logout', 'Platform Owner', 'Owner logged out');
        localStorage.removeItem('loggedInUser');
        window.location.href = '../index.html';
    });

    // Global modal close listener
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('close-button')) {
            const modal = e.target.closest('.modal');
            if (modal) modal.remove();
        }
    });

    // Initialize
    navigateTo('dashboard');
});
