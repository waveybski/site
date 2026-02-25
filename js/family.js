/*
    family.js
    Handles logic for the Family Portal.
*/

document.addEventListener('DOMContentLoaded', function() {

    // --- Route Protection ---
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || loggedInUser.role !== 'family') {
        window.location.href = '../index.html'; // Redirect to login if not authenticated or not a family member
        return;
    }

    // --- DOM Element Selections ---
    const userName = document.getElementById('user-name');
    const userRole = document.getElementById('user-role');
    const logoutButton = document.getElementById('logout-button');
    const mainContent = document.querySelector('.main-content');
    const sidebarNav = document.querySelector('.sidebar-nav');

    // --- Data ---
    const data = window.legacyHomeCare.data.getSampleData();
    const associatedClient = loggedInUser.clientId 
        ? data.clients.find(c => c.id === loggedInUser.clientId)
        : data.clients.find(c => c.familyId === loggedInUser.id);

    // --- Navigation ---
    function navigateTo(view) {
        if (!associatedClient) {
            mainContent.innerHTML = '<h1>Family Portal</h1><p>There is no client associated with this family account.</p>';
            return;
        }

        switch (view) {
            case 'dashboard':
                renderDashboardView();
                break;
            case 'logs':
                renderVisitLogsView();
                break;
            case 'reports':
                renderReportsView();
                break;
            case 'care':
                renderCarePlanView();
                break;
            case 'summaries':
                renderShiftSummariesView();
                break;
            case 'settings':
                renderSettingsView();
                break;
            default:
                renderDashboardView();
        }
    }

    // --- Functions ---

    /**
     * Initializes the dashboard.
     */
    function init() {
        populateHeader();
        if (sidebarNav) {
            sidebarNav.addEventListener('click', function(e) {
                e.preventDefault();
                if (e.target.tagName === 'A' && e.target.dataset.view) {
                    navigateTo(e.target.dataset.view);
                    sidebarNav.querySelectorAll('a').forEach(a => a.classList.remove('active'));
                    e.target.classList.add('active');
                }
            });
        }
        navigateTo('dashboard');
    }

    /**
     * Populates the header with user information.
     */
    function populateHeader() {
        userName.textContent = loggedInUser.name;
        userRole.textContent = loggedInUser.role;
    }

    /**
     * Render Dashboard View
     */
    function renderDashboardView() {
        // Get recent shift summaries
        const submissions = JSON.parse(localStorage.getItem('shiftSubmissions') || '[]');
        const clientSummaries = submissions.filter(s => {
            const patientName = (s.patient_name || '').toLowerCase().trim();
            const clientName = (associatedClient.name || '').toLowerCase().trim();
            return patientName === clientName && s.status === 'approved';
        }).sort((a, b) => new Date(b.shift_date || b.submittedAt) - new Date(a.shift_date || a.submittedAt));
        
        const recentSummary = clientSummaries[0];
        let recentSummaryHtml = '';
        
        if (recentSummary) {
            const tasks = recentSummary.tasks || [];
            const completedCount = tasks.filter(t => t.status === 'completed').length;
            const totalCount = tasks.length;
            
            recentSummaryHtml = `
                <section class="dashboard-section">
                    <h2>📋 Latest Shift Summary</h2>
                    <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                            <span><strong>📅 ${recentSummary.shift_date || 'Recent'}</strong> • ${recentSummary.staff_name || 'Staff'}</span>
                            <span style="background: #d4edda; color: #155724; padding: 3px 10px; border-radius: 10px; font-size: 12px;">
                                ${completedCount}/${totalCount} tasks
                            </span>
                        </div>
                        <p style="color: #666; line-height: 1.5; margin: 0;">${(recentSummary.familySummary || 'No summary provided.').substring(0, 250)}${recentSummary.familySummary?.length > 250 ? '...' : ''}</p>
                        <a href="#" data-view="summaries" onclick="document.querySelector('[data-view=summaries]').click(); return false;" 
                           style="display: inline-block; margin-top: 10px; color: #1F5B8C; text-decoration: none; font-weight: 500;">
                            View all summaries →
                        </a>
                    </div>
                </section>
            `;
        }

        mainContent.innerHTML = `
            <header class="main-header">
                <div class="header-left">
                    <h1>Family Portal</h1>
                </div>
                <div class="header-right">
                    <div class="user-info">
                        <span id="user-name">${loggedInUser.name}</span>
                        <span id="user-role">${loggedInUser.role}</span>
                    </div>
                </div>
            </header>

            <section class="dashboard-section">
                <h2>Client Information</h2>
                <div id="client-info">
                    <p><strong>Client Name:</strong> ${associatedClient.name}</p>
                    <p><strong>Care Plan:</strong> ${associatedClient.carePlan}</p>
                </div>
            </section>

            ${recentSummaryHtml}

            <section class="dashboard-section">
                <h2>Staff Contact</h2>
                <div id="staff-contact-info"></div>
            </section>
        `;
        populateStaffContactInfo();
    }

    /**
     * Render Visit Logs View
     */
    function renderVisitLogsView() {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Visit Logs for ${associatedClient.name}</h1>
            </header>
            <section class="dashboard-section">
                <h2>Recent Visits</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Staff</th>
                                <th>Tasks</th>
                                <th>Activity</th>
                                <th>Mood</th>
                                <th>Notes</th>
                            </tr>
                        </thead>
                        <tbody id="visit-logs-table-body"></tbody>
                    </table>
                </div>
            </section>
        `;
        populateVisitLogs();
    }

    /**
     * Render Reports View
     */
    function renderReportsView() {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Incident Reports</h1>
                <button id="create-report-button-fm" class="submit-button">Create New Report</button>
            </header>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Reported By</th>
                            <th>Severity</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="reports-table-body-fm"></tbody>
                </table>
            </div>

            <!-- Create Report Modal -->
            <div id="create-report-modal-fm" class="modal">
                <div class="modal-content">
                    <span class="close-button" onclick="document.getElementById('create-report-modal-fm').style.display='none'">&times;</span>
                    <h2>Create Incident Report for ${associatedClient.name}</h2>
                    <form id="create-report-form-fm">
                        <div class="form-group">
                            <label for="report-date-fm">Date</label>
                            <input type="date" id="report-date-fm" required>
                        </div>
                        <div class="form-group">
                            <label for="report-severity-fm">Severity</label>
                            <select id="report-severity-fm" required>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="report-description-fm">Description</label>
                            <textarea id="report-description-fm" rows="4" required placeholder="Describe the incident..."></textarea>
                        </div>
                        <div class="form-group">
                            <label for="report-action-fm">Action Taken</label>
                            <textarea id="report-action-fm" rows="3" placeholder="What action was taken?"></textarea>
                        </div>
                        <button type="submit" class="submit-button">Submit Report</button>
                    </form>
                </div>
            </div>
        `;
        populateReportsTableFM();
        addReportsListenersFM();
    }

    function populateReportsTableFM() {
        const reportsTableBody = document.getElementById('reports-table-body-fm');
        const incidents = (data.incidents || []).filter(inc => inc.clientId === associatedClient.id);
        
        if (incidents.length === 0) {
            reportsTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No reports found for this client.</td></tr>';
            return;
        }

        reportsTableBody.innerHTML = incidents.map((incident, index) => {
            const staff = data.users.find(u => u.id === incident.staffId);
            const severity = incident.severity || 'Low';
            const status = incident.status || 'Pending';
            
            return `
                <tr>
                    <td>${incident.date}</td>
                    <td>${staff ? staff.name : incident.reportedBy || 'N/A'}</td>
                    <td><span class="severity-badge severity-${severity.toLowerCase()}">${severity}</span></td>
                    <td>${incident.description}</td>
                    <td><span class="status-badge status-${status.toLowerCase().replace(/\\s/g, '-')}">${status}</span></td>
                    <td class="actions">
                        <button class="view-report-button-fm" data-index="${index}">View</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function addReportsListenersFM() {
        const createReportButton = document.getElementById('create-report-button-fm');
        const createReportForm = document.getElementById('create-report-form-fm');
        const reportsTableBody = document.getElementById('reports-table-body-fm');

        if (createReportButton) {
            createReportButton.addEventListener('click', () => {
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('report-date-fm').value = today;
                document.getElementById('create-report-modal-fm').style.display = 'block';
            });
        }

        if (createReportForm) {
            createReportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newIncident = {
                    date: document.getElementById('report-date-fm').value,
                    clientId: associatedClient.id,
                    staffId: loggedInUser.id,
                    reportedBy: loggedInUser.name,
                    severity: document.getElementById('report-severity-fm').value,
                    description: document.getElementById('report-description-fm').value,
                    actionTaken: document.getElementById('report-action-fm').value,
                    status: 'Pending'
                };

                data.incidents.push(newIncident);
                localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
                document.getElementById('create-report-modal-fm').style.display = 'none';
                document.getElementById('create-report-form-fm').reset();
                alert('Report created successfully!');
                populateReportsTableFM();
            });
        }

        if (reportsTableBody) {
            reportsTableBody.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                if (e.target.classList.contains('view-report-button-fm') && index !== undefined) {
                    const clientIncidents = data.incidents.filter(inc => inc.clientId === associatedClient.id);
                    const incident = clientIncidents[parseInt(index, 10)];
                    if (incident) {
                        const staff = data.users.find(u => u.id === incident.staffId);
                        alert(`Report Details:\\n\\nDate: ${incident.date}\\nReported By: ${staff ? staff.name : incident.reportedBy || 'N/A'}\\nSeverity: ${incident.severity || 'Low'}\\nStatus: ${incident.status || 'Pending'}\\nDescription: ${incident.description}\\nAction Taken: ${incident.actionTaken || 'None'}`);
                    }
                }
            });
        }
    }

    /**
     * Render Care Plan View
     */
    function renderCarePlanView() {
        // Get visit checklist tasks from localStorage
        const TASKS_KEY = 'staffTaskChecklists';
        const allTasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '{}');
        
        // Find tasks related to this client (filter by clientName matching)
        const clientTasks = [];
        Object.keys(allTasks).forEach(key => {
            const taskData = allTasks[key];
            // Match by clientName or if client is associated via schedules
            if (taskData && taskData.clientName === associatedClient.name || 
                (data.schedules && data.schedules.some(s => s.clientId === associatedClient.id && key.startsWith(s.staffId + '_')))) {
                clientTasks.push({
                    date: taskData.date,
                    staffId: taskData.userId,
                    tasks: taskData.tasks || [],
                    clientName: taskData.clientName
                });
            }
        });
        
        // Sort by date descending
        clientTasks.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Build tasks HTML
        let tasksHtml = '';
        if (clientTasks.length === 0) {
            tasksHtml = '<p style="color: #999; text-align: center;">No visit checklist entries found for this client.</p>';
        } else {
            tasksHtml = clientTasks.map(entry => {
                const staff = data.users.find(u => u.id === entry.staffId);
                const completedCount = entry.tasks.filter(t => t.completed || t.status === 'completed').length;
                const totalCount = entry.tasks.length;
                
                const tasksList = entry.tasks.map(task => {
                    const statusIcon = task.completed || task.status === 'completed' ? '✅' : 
                                       task.status === 'missed' ? '❌' : '⏳';
                    const statusClass = task.completed || task.status === 'completed' ? 'completed' : 
                                        task.status === 'missed' ? 'missed' : 'pending';
                    return `
                        <div style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #eee;">
                            <span>${statusIcon}</span>
                            <span style="flex: 1;">${task.task || task.name || task.label || 'Task'}</span>
                            ${task.completedAt ? `<small style="color: #999;">Completed: ${new Date(task.completedAt).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}</small>` : ''}
                            ${task.notes ? `<small style="color: #666; font-style: italic;">📝 ${task.notes}</small>` : ''}
                        </div>
                    `;
                }).join('');
                
                return `
                    <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 2px solid #1F5B8C;">
                            <div>
                                <strong style="font-size: 14px;">📅 ${entry.date}</strong>
                                <span style="margin-left: 15px; color: #666;">👤 ${staff ? staff.name : 'Staff #' + entry.staffId}</span>
                            </div>
                            <span style="background: ${completedCount === totalCount ? '#d4edda' : '#fff3cd'}; color: ${completedCount === totalCount ? '#155724' : '#856404'}; padding: 4px 8px; border-radius: 12px; font-size: 12px;">
                                ${completedCount}/${totalCount} completed
                            </span>
                        </div>
                        ${tasksList}
                    </div>
                `;
            }).join('');
        }
        
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Care Plan for ${associatedClient.name}</h1>
            </header>
            <section class="dashboard-section">
                <h2>Care Plan Details</h2>
                <div style="background: white; padding: 20px; border-radius: 8px;">
                    <p style="line-height: 1.6;">${associatedClient.carePlan}</p>
                </div>
            </section>
            <section class="dashboard-section">
                <h2>📋 Visit Checklist History</h2>
                ${tasksHtml}
            </section>
        `;
    }

    /**
     * Render Settings View
     */
    function renderSettingsView() {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Settings</h1>
            </header>
            <section class="dashboard-section">
                <p>Family portal settings will be available here.</p>
            </section>
        `;
    }

    /**
     * Render Shift Summaries View
     * Shows approved shift summaries for the assigned client
     */
    function renderShiftSummariesView() {
        // Get shift submissions from localStorage
        const submissions = JSON.parse(localStorage.getItem('shiftSubmissions') || '[]');
        
        // Filter to only show approved summaries for this client
        const clientSummaries = submissions.filter(s => {
            const patientName = (s.patient_name || '').toLowerCase().trim();
            const clientName = (associatedClient.name || '').toLowerCase().trim();
            // Match by name and only show approved summaries
            return patientName === clientName && s.status === 'approved';
        });
        
        // Sort by date descending
        clientSummaries.sort((a, b) => {
            const dateA = new Date(a.shift_date || a.submittedAt);
            const dateB = new Date(b.shift_date || b.submittedAt);
            return dateB - dateA;
        });
        
        let summariesHtml = '';
        if (clientSummaries.length === 0) {
            summariesHtml = `
                <div style="text-align: center; padding: 40px; color: #666;">
                    <i class="fas fa-clipboard-list" style="font-size: 48px; color: #ddd; margin-bottom: 15px;"></i>
                    <p>No shift summaries available yet.</p>
                    <p style="font-size: 14px; color: #999;">Summaries will appear here once approved by a supervisor.</p>
                </div>
            `;
        } else {
            summariesHtml = clientSummaries.map(summary => {
                const shiftDate = summary.shift_date || 'Date not specified';
                const staffName = summary.staff_name || 'Staff member';
                const approvedAt = summary.approvedAt ? new Date(summary.approvedAt).toLocaleDateString() : '';
                const familySummary = summary.familySummary || 'No summary available for family.';
                
                // Count completed tasks
                const tasks = summary.tasks || [];
                const completedCount = tasks.filter(t => t.status === 'completed').length;
                const totalCount = tasks.length;
                const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
                
                return `
                    <div class="shift-summary-card" style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #1F5B8C;">
                            <div>
                                <strong style="font-size: 16px;">📅 ${shiftDate}</strong>
                                <span style="margin-left: 15px; color: #666;">👤 ${staffName}</span>
                            </div>
                            <div style="text-align: right;">
                                <span style="background: ${completionRate >= 80 ? '#d4edda' : completionRate >= 50 ? '#fff3cd' : '#f8d7da'}; 
                                       color: ${completionRate >= 80 ? '#155724' : completionRate >= 50 ? '#856404' : '#721c24'}; 
                                       padding: 4px 12px; border-radius: 12px; font-size: 12px;">
                                    ${completedCount}/${totalCount} tasks (${completionRate}%)
                                </span>
                                ${approvedAt ? `<div style="font-size: 11px; color: #999; margin-top: 4px;">Approved: ${approvedAt}</div>` : ''}
                            </div>
                        </div>
                        
                        <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin-bottom: 15px;">
                            <h4 style="margin: 0 0 10px 0; color: #1F5B8C; font-size: 14px;">📝 Care Summary</h4>
                            <p style="margin: 0; line-height: 1.6; white-space: pre-wrap;">${familySummary}</p>
                        </div>
                        
                        ${tasks.length > 0 ? `
                        <details style="margin-top: 10px;">
                            <summary style="cursor: pointer; color: #1F5B8C; font-weight: 500;">View Completed Tasks (${completedCount})</summary>
                            <div style="margin-top: 10px; padding: 10px; background: #f8f9fa; border-radius: 6px;">
                                ${tasks.filter(t => t.status === 'completed').map(task => `
                                    <div style="display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px solid #eee;">
                                        <span>✅</span>
                                        <span>${task.task || task.name || 'Task'}</span>
                                        ${task.completedAt ? `<small style="color: #999; margin-left: auto;">${new Date(task.completedAt).toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}</small>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </details>
                        ` : ''}
                        
                        ${summary.notes ? `
                        <div style="margin-top: 10px; padding: 10px; background: #fff3e0; border-radius: 6px; border-left: 3px solid #ff9800;">
                            <strong style="font-size: 12px; color: #e65100;">📌 Caregiver Notes</strong>
                            <p style="margin: 5px 0 0 0; font-size: 14px;">${summary.notes}</p>
                        </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        }
        
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>📋 Shift Summaries for ${associatedClient.name}</h1>
            </header>
            <section class="dashboard-section">
                <p style="margin-bottom: 20px; color: #666;">
                    View detailed summaries of care visits. These summaries are prepared by caregivers and approved by supervisors.
                </p>
                ${summariesHtml}
            </section>
        `;
    }

    /**
     * Populates the visit logs table.
     */
    function populateVisitLogs() {
        const visitLogsTableBody = document.getElementById('visit-logs-table-body');
        if (!visitLogsTableBody) return;

        const clientVisitLogs = data.visitLogs.filter(log => log.clientId === associatedClient.id);

        if (clientVisitLogs.length === 0) {
            visitLogsTableBody.innerHTML = '<tr><td colspan="6">No visit logs found.</td></tr>';
            return;
        }

        visitLogsTableBody.innerHTML = clientVisitLogs.map(log => {
            const staff = data.users.find(u => u.id === log.staffId);
            return `
                <tr>
                    <td>${log.date}</td>
                    <td>${staff ? staff.name : 'N/A'}</td>
                    <td>${log.tasks.join(', ') || 'N/A'}</td>
                    <td>${log.activity}</td>
                    <td>${log.mood}</td>
                    <td>${log.notes || 'N/A'}</td>
                </tr>
            `;
        }).join('');
    }

    /**
     * Populates the staff contact info section.
     */
    function populateStaffContactInfo() {
        const staff = data.users.find(u => u.id === associatedClient.staffId);
        const staffContactInfo = document.getElementById('staff-contact-info');
        if (staff) {
            staffContactInfo.innerHTML = `
                <p><strong>Name:</strong> ${staff.name}</p>
                <p><strong>Email:</strong> <a href="mailto:${staff.email}">${staff.email}</a></p>
                <p><strong>Phone:</strong> <a href="tel:${staff.phone}">${staff.phone}</a></p>
            `;
        } else {
            staffContactInfo.innerHTML = '<p>No staff member assigned to this client.</p>';
        }
    }

    /**
     * Logs the user out.
     */
    function logout() {
        localStorage.removeItem('loggedInUser');
        window.location.href = '../index.html';
    }

    // --- Event Listeners ---
    logoutButton.addEventListener('click', logout);

    // --- Initialization ---
    init();

});
