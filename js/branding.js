/*
    branding.js
    Agency Branding Management System
    Owner-only functionality for white-label configuration
*/

var legacyHomeCare = legacyHomeCare || {};
legacyHomeCare.branding = (function() {

    // Get data module
    const data = window.legacyHomeCare.data.getSampleData();
    
    // Initialize branding management UI
    function initBrandingManagement() {
        const loggedInUserJson = localStorage.getItem('loggedInUser');
        const loggedInUser = loggedInUserJson ? JSON.parse(loggedInUserJson) : null;

        if (!data.agencies) {
            data.agencies = [];
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        }

        // Verify owner access
        if (!loggedInUser || loggedInUser.role !== 'owner') {
            document.getElementById('branding-content').innerHTML = '<p class="error-message">Access denied. Owner role required.</p>';
            return;
        }

        renderAgenciesList();
        attachEventListeners();
    }

    // Render list of agencies
    function renderAgenciesList() {
        const container = document.getElementById('branding-content');
        const agencies = data.agencies || [];
        const tiers = data.subscription_tiers || [];

        let html = `
            <div class="branding-header">
                <h2>Agency Branding Management</h2>
                <p class="subtitle">Manage white-label branding for Enterprise subscribers</p>
                <button id="create-agency-btn" class="submit-button">+ Create New Agency</button>
            </div>

            <div id="agency-form-container" class="hidden"></div>

            <div class="agencies-list">
        `;

        if (agencies.length === 0) {
            html += '<p class="no-data">No agencies found. Create one to get started.</p>';
        } else {
            html += '<table class="agencies-table">';
            html += `
                <thead>
                    <tr>
                        <th>Logo</th>
                        <th>Agency Name</th>
                        <th>Primary Color</th>
                        <th>Subscription Tier</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
            `;

            agencies.forEach(agency => {
                const tier = tiers.find(t => t.id === agency.subscription_tier_id);
                const tierName = tier ? tier.name : 'Unknown';
                const tierClass = tierName.toLowerCase();

                html += `
                    <tr class="agency-row" data-agency-id="${agency.id}">
                        <td class="logo-cell">
                            <img src="${agency.logo_url}" alt="${agency.name}" class="agency-logo-preview" />
                        </td>
                        <td>${agency.name}</td>
                        <td>
                            <span class="color-box" style="background-color: ${agency.primary_color}"></span>
                            ${agency.primary_color}
                        </td>
                        <td>
                            <span class="tier-badge tier-${tierClass}">
                                ${tierName}
                            </span>
                        </td>
                        <td class="actions-cell">
                            <button class="edit-btn" data-id="${agency.id}">Edit</button>
                            <button class="preview-btn" data-id="${agency.id}">Preview</button>
                            <button class="delete-btn" data-id="${agency.id}" style="background-color: #dc3545; color: white;">Delete</button>
                        </td>
                    </tr>
                `;
            });

            html += '</tbody></table>';
        }

        html += '</div>';

        // Add subscription tier reference section
        html += `
            <div style="margin-top: 40px;">
                <h3>Subscription Tier Features</h3>
                <div class="tier-comparison-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Feature</th>
                                <th>Basic</th>
                                <th>Pro</th>
                                <th>Enterprise</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Max Staff</strong></td>
                                <td>10</td>
                                <td>50</td>
                                <td>Unlimited</td>
                            </tr>
                            <tr>
                                <td><strong>Scheduling</strong></td>
                                <td class="feature-yes">✓</td>
                                <td class="feature-yes">✓</td>
                                <td class="feature-yes">✓</td>
                            </tr>
                            <tr>
                                <td><strong>Notifications</strong></td>
                                <td class="feature-no">✗</td>
                                <td class="feature-yes">✓</td>
                                <td class="feature-yes">✓</td>
                            </tr>
                            <tr>
                                <td><strong>Incident Logging</strong></td>
                                <td class="feature-no">✗</td>
                                <td class="feature-yes">✓</td>
                                <td class="feature-yes">✓</td>
                            </tr>
                            <tr>
                                <td><strong>GPS Tracking</strong></td>
                                <td class="feature-no">✗</td>
                                <td class="feature-no">✗</td>
                                <td class="feature-yes">✓</td>
                            </tr>
                            <tr>
                                <td><strong>White-Label Branding</strong></td>
                                <td class="feature-no">✗</td>
                                <td class="feature-no">✗</td>
                                <td class="feature-yes">✓</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        html += '</div>';
        container.innerHTML = html;
    }

    // Render agency form (create/edit)
    function renderAgencyForm(agencyId = null) {
        const agencies = data.agencies || [];
        const agency = agencyId ? agencies.find(a => a.id === agencyId) : null;
        const isEdit = !!agency;

        const form = `
            <div class="agency-form-modal">
                <div class="form-backdrop"></div>
                <div class="form-card">
                    <div class="form-header">
                        <h3>${isEdit ? 'Edit Agency Branding' : 'Create New Agency'}</h3>
                        <button class="close-btn" id="close-form-btn">&times;</button>
                    </div>

                    <form id="agency-form" class="agency-form" enctype="multipart/form-data" data-agency-id="${agency ? agency.id : ''}">
                        <div class="form-group">
                            <label for="agency-name">Agency Name</label>
                            <input 
                                type="text" 
                                id="agency-name" 
                                name="name" 
                                required 
                                placeholder="e.g., Sunrise Care Agency"
                                value="${agency ? agency.name : ''}"
                            />
                        </div>

                        <div class="form-group">
                            <label for="agency-logo">Upload Logo</label>
                            <div class="file-upload-wrapper">
                                <input 
                                    type="file" 
                                    id="agency-logo" 
                                    name="logo" 
                                    accept="image/*"
                                    class="file-input"
                                />
                                <label for="agency-logo" class="file-label">
                                    <i class="fas fa-cloud-upload-alt"></i>
                                    <span>Click to upload or drag and drop</span>
                                </label>
                                ${agency && agency.logo_url ? `
                                    <div class="current-logo">
                                        <p>Current Logo:</p>
                                        <img src="${agency.logo_url}" alt="Current logo" style="max-width: 100px; height: auto;" />
                                    </div>
                                ` : ''}
                            </div>
                            <small>PNG, JPG, or SVG (max 5MB)</small>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="primary-color">Primary Color</label>
                                <div class="color-picker-wrapper">
                                    <input 
                                        type="color" 
                                        id="primary-color" 
                                        name="primary_color"
                                        value="${agency ? agency.primary_color : '#1F5B8C'}"
                                    />
                                    <span id="primary-color-value" class="color-value">${agency ? agency.primary_color : '#1F5B8C'}</span>
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="secondary-color">Secondary Color</label>
                                <div class="color-picker-wrapper">
                                    <input 
                                        type="color" 
                                        id="secondary-color" 
                                        name="secondary_color"
                                        value="${agency ? agency.secondary_color : '#D7A44B'}"
                                    />
                                    <span id="secondary-color-value" class="color-value">${agency ? agency.secondary_color : '#D7A44B'}</span>
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="subscription-tier">Subscription Tier</label>
                            <select id="subscription-tier" name="subscription_tier" required>
                                <option value="">-- Select a tier --</option>
                                <option value="1" ${agency && agency.subscription_tier_id === 1 ? 'selected' : ''}>Basic - Standard Branding (Max 10 staff)</option>
                                <option value="2" ${agency && agency.subscription_tier_id === 2 ? 'selected' : ''}>Pro - Custom Colors (Max 50 staff)</option>
                                <option value="3" ${agency && agency.subscription_tier_id === 3 ? 'selected' : ''}>Enterprise - Full White-Label (Unlimited staff)</option>
                            </select>
                            <small>Only Enterprise tier shows custom branding on dashboards</small>
                        </div>

                        <div class="form-group">
                            <label for="custom-domain">Custom Domain (Optional)</label>
                            <input 
                                type="text" 
                                id="custom-domain" 
                                name="custom_domain"
                                placeholder="e.g., agency.legacyhomecare.com"
                                value="${agency && agency.custom_domain ? agency.custom_domain : ''}"
                            />
                        </div>

                        <div class="form-actions">
                            <button type="button" id="cancel-btn" class="submit-button-secondary">Cancel</button>
                            <button type="submit" class="submit-button">Save Agency</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('agency-form-container').innerHTML = form;
        document.getElementById('agency-form-container').classList.remove('hidden');

        // Attach form event listeners
        attachFormListeners();
    }

    // Attach form event listeners
    function attachFormListeners() {
        const form = document.getElementById('agency-form');
        const closeBtn = document.getElementById('close-form-btn');
        const cancelBtn = document.getElementById('cancel-btn');
        const primaryColorInput = document.getElementById('primary-color');
        const secondaryColorInput = document.getElementById('secondary-color');
        const fileInput = document.getElementById('agency-logo');

        // Color picker listeners
        primaryColorInput.addEventListener('change', (e) => {
            document.getElementById('primary-color-value').textContent = e.target.value;
        });

        secondaryColorInput.addEventListener('change', (e) => {
            document.getElementById('secondary-color-value').textContent = e.target.value;
        });

        // File drag & drop
        const fileLabel = document.querySelector('.file-label');
        fileLabel.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileLabel.classList.add('dragover');
        });

        fileLabel.addEventListener('dragleave', () => {
            fileLabel.classList.remove('dragover');
        });

        fileLabel.addEventListener('drop', (e) => {
            e.preventDefault();
            fileLabel.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
            }
        });

        // Form submission
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const loggedInUserJson = localStorage.getItem('loggedInUser');
            const loggedInUser = loggedInUserJson ? JSON.parse(loggedInUserJson) : null;

            const formData = new FormData();
            const agencyData = {
                id: form.dataset.agencyId ? parseInt(form.dataset.agencyId, 10) : null,
                name: document.getElementById('agency-name').value,
                primary_color: document.getElementById('primary-color').value,
                secondary_color: document.getElementById('secondary-color').value,
                subscription_tier: document.getElementById('subscription-tier').value,
                custom_domain: document.getElementById('custom-domain').value
            };

            formData.append('user', JSON.stringify(loggedInUser));
            formData.append('agency', JSON.stringify(agencyData));
            if (fileInput.files.length > 0) {
                formData.append('logo', fileInput.files[0]);
            }

            try {
                const response = await fetch('/api/owner/agencies', {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    // Update local data
                    if (agencyData.id) {
                        const idx = data.agencies.findIndex(a => a.id === result.agency.id);
                        if (idx >= 0) {
                            data.agencies[idx] = result.agency;
                        }
                    } else {
                        data.agencies.push(result.agency);
                    }

                    // Update localStorage
                    localStorage.setItem('legacyHomeCareData', JSON.stringify(data));

                    // Show success and refresh UI
                    window.legacyHomeCare.notifications.showNotification(
                        `Agency "${result.agency.name}" saved successfully!`,
                        'success'
                    );

                    // Refresh the list
                    document.getElementById('agency-form-container').classList.add('hidden');
                    renderAgenciesList();
                    attachEventListeners();
                } else {
                    window.legacyHomeCare.notifications.showNotification(
                        result.error || 'Error saving agency',
                        'error'
                    );
                }
            } catch (error) {
                console.error('Error saving agency:', error);
                window.legacyHomeCare.notifications.showNotification(
                    'Error saving agency: ' + error.message,
                    'error'
                );
            }
        });

        // Close buttons
        closeBtn.addEventListener('click', () => {
            document.getElementById('agency-form-container').classList.add('hidden');
        });

        cancelBtn.addEventListener('click', () => {
            document.getElementById('agency-form-container').classList.add('hidden');
        });
    }

    // Attach list event listeners
    function attachEventListeners() {
        const createBtn = document.getElementById('create-agency-btn');
        const editBtns = document.querySelectorAll('.edit-btn');
        const previewBtns = document.querySelectorAll('.preview-btn');
        const deleteBtns = document.querySelectorAll('.delete-btn');

        if (createBtn) {
            createBtn.addEventListener('click', () => {
                renderAgencyForm();
            });
        }

        editBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                renderAgencyForm(agencyId);
            });
        });

        previewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                previewAgency(agencyId);
            });
        });

        deleteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const agencyId = parseInt(e.target.dataset.id);
                deleteAgency(agencyId);
            });
        });
    }

    // Preview agency branding
    function previewAgency(agencyId) {
        const agencies = data.agencies || [];
        const agency = agencies.find(a => a.id === agencyId);

        if (!agency) return;

        const preview = `
            <div class="agency-preview-modal">
                <div class="preview-backdrop"></div>
                <div class="preview-card">
                    <div class="preview-header">
                        <h3>Branding Preview</h3>
                        <button class="close-btn" id="close-preview-btn">&times;</button>
                    </div>

                    <div class="preview-body">
                        <div class="preview-section">
                            <h4>Logo</h4>
                            <img src="${agency.logo_url}" alt="${agency.name}" style="max-width: 200px; height: auto;" />
                        </div>

                        <div class="preview-section">
                            <h4>Agency Name</h4>
                            <p style="font-size: 1.5rem; font-weight: bold; color: ${agency.primary_color};">
                                ${agency.name}
                            </p>
                        </div>

                        <div class="preview-section">
                            <h4>Colors</h4>
                            <div class="color-preview">
                                <div>
                                    <p>Primary Color</p>
                                    <div class="color-box" style="background-color: ${agency.primary_color};"></div>
                                    <code>${agency.primary_color}</code>
                                </div>
                                <div>
                                    <p>Secondary Color</p>
                                    <div class="color-box" style="background-color: ${agency.secondary_color};"></div>
                                    <code>${agency.secondary_color}</code>
                                </div>
                            </div>
                        </div>

                        <div class="preview-info">
                            <p><strong>Subscription Tier:</strong> ${agency.subscription_tier.charAt(0).toUpperCase() + agency.subscription_tier.slice(1)}</p>
                            <p><strong>Custom Branding Enabled:</strong> ${agency.subscription_tier === 'enterprise' ? '✓ Yes' : '✗ No'}</p>
                        </div>
                    </div>

                    <div class="preview-actions">
                        <button class="submit-button-secondary" id="close-preview-action-btn">Close</button>
                    </div>
                </div>
            </div>
        `;

        const container = document.createElement('div');
        container.innerHTML = preview;
        container.id = 'preview-modal-container';
        document.body.appendChild(container);

        document.getElementById('close-preview-btn').addEventListener('click', () => {
            container.remove();
        });

        document.getElementById('close-preview-action-btn').addEventListener('click', () => {
            container.remove();
        });

        document.querySelector('.preview-backdrop').addEventListener('click', () => {
            container.remove();
        });
    }

    // Delete agency and associated agency_owner accounts
    function deleteAgency(agencyId) {
        const agencies = data.agencies || [];
        const agency = agencies.find(a => a.id === agencyId);
        
        if (!agency) {
            alert('Agency not found.');
            return;
        }

        const confirmMsg = `Are you sure you want to delete "${agency.name}"?\n\nThis will also delete all agency owner accounts associated with this agency.\n\nThis action cannot be undone.`;
        
        if (!confirm(confirmMsg)) {
            return;
        }

        // Find and delete associated agency_owner users
        const usersToDelete = data.users.filter(u => u.role === 'agency_owner' && u.agency_id === agencyId);
        const deletedUserNames = usersToDelete.map(u => u.name).join(', ');
        
        // Remove agency_owner users with this agency_id
        data.users = data.users.filter(u => !(u.role === 'agency_owner' && u.agency_id === agencyId));
        
        // Remove the agency
        data.agencies = data.agencies.filter(a => a.id !== agencyId);
        
        // Save to localStorage
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        
        // Show success message
        let successMsg = `Agency "${agency.name}" has been deleted.`;
        if (usersToDelete.length > 0) {
            successMsg += `\n\nDeleted agency owner accounts: ${deletedUserNames}`;
        }
        alert(successMsg);
        
        // Re-render the agencies list
        renderAgenciesList();
        attachEventListeners();
    }

    return {
        init: initBrandingManagement,
        render: renderAgenciesList,
        deleteAgency: deleteAgency
    };

})();

// Initialize when page is ready
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('branding-content')) {
        legacyHomeCare.branding.init();
    }
});
