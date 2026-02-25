document.addEventListener('DOMContentLoaded', function () {
    // Route protection
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || loggedInUser.role !== 'supervisor') {
        window.location.href = '../index.html';
        return; // Stop script execution
    }

    // Load data first
    const data = window.legacyHomeCare.data.getSampleData();

    // DOM Elements
    const sidebarNav = document.querySelector('.sidebar-nav');
    const logoutButton = document.getElementById('logout-button');
    const mainContent = document.getElementById('view-content');
    const loggedInUserSpan = document.getElementById('loggedInUser');
    const visitReviewModal = document.getElementById('visit-review-modal');
    const visitReviewForm = document.getElementById('visit-review-form');
    const rejectVisitBtn = document.getElementById('reject-visit-btn');

    // Set user name in header
    if (loggedInUserSpan) {
        loggedInUserSpan.textContent = loggedInUser.name || loggedInUser.username || 'Supervisor';
    }

    // --- View Navigation ---
    function navigateTo(view) {
        switch (view) {
            case 'dashboard':
                renderDashboardView();
                break;
            case 'clients':
                renderClientsView();
                break;
            case 'staff':
            case 'schedules':
            case 'logs':
                renderVisitLogsView();
                break;
            case 'reports':
                renderReportsView();
                break;
            case 'gps':
                renderGpsView();
                break;
            case 'settings':
                renderPlaceholderView(view);
                break;
            default:
                renderDashboardView();
        }
    }

    // --- View Rendering ---
    function renderDashboardView() {
        mainContent.innerHTML = `
            <section class="dashboard-section">
                <h2>Schedule Approval</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Staff</th>
                                <th>Client</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="schedule-approval-table-body">
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="dashboard-section">
                <h2>Recent Visit Logs</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Staff</th>
                                <th>Client</th>
                                <th>Mood</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="visit-log-review-table-body">
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="dashboard-section">
                <h2>Staff Performance</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Staff</th>
                                <th>Visits This Month</th>
                                <th>Avg Client Mood</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="staff-performance-table-body">
                        </tbody>
                    </table>
                </div>
            </section>
        `;
        populateVisitLogs();
        populateStaffPerformance();
    }

    function ensureGpsData() {
        let updated = false;
        if (!data.gpsLogs) {
            data.gpsLogs = [];
            updated = true;
        }
        if (!data.shiftStatus) {
            data.shiftStatus = {};
            updated = true;
        }
        if (updated) {
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        }
    }

    function getLatestGpsByStaff(staffId) {
        for (let i = data.gpsLogs.length - 1; i >= 0; i--) {
            const log = data.gpsLogs[i];
            if (log.staffId === staffId) return log;
        }
        return null;
    }

    function renderGpsView() {
        ensureGpsData();
        const viewTitle = document.getElementById('view-title');
        if (viewTitle) viewTitle.textContent = 'GPS';

        const activeStaffIds = Object.keys(data.shiftStatus).filter(id => data.shiftStatus[id]);
        const activeStaff = data.users.filter(u => (u.role === 'cna' || u.role === 'rn' || u.role === 'therapist') && activeStaffIds.includes(String(u.id)));

        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Live GPS Tracking</h1>
                <button id="refresh-gps" class="submit-button">Refresh</button>
            </header>
            <p>Only staff who are clocked in will appear here.</p>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Staff</th>
                            <th>Status</th>
                            <th>Last Update</th>
                            <th>Location</th>
                            <th>Map</th>
                        </tr>
                    </thead>
                    <tbody id="gps-table-body"></tbody>
                </table>
            </div>
        `;

        const gpsTableBody = document.getElementById('gps-table-body');
        if (activeStaff.length === 0) {
            gpsTableBody.innerHTML = '<tr><td colspan="5">No staff are currently clocked in.</td></tr>';
        } else {
            gpsTableBody.innerHTML = activeStaff.map(staff => {
                const lastLog = getLatestGpsByStaff(staff.id);
                const lastUpdate = lastLog ? new Date(lastLog.timestamp).toLocaleString() : 'No GPS data yet';
                const coords = lastLog ? `${lastLog.lat.toFixed(5)}, ${lastLog.lng.toFixed(5)}` : 'N/A';
                const mapLink = lastLog ? `https://www.google.com/maps?q=${lastLog.lat},${lastLog.lng}` : '#';
                const mapAnchor = lastLog ? `<a href="${mapLink}" target="_blank">Open Map</a>` : 'N/A';

                return `
                    <tr>
                        <td>${staff.name}</td>
                        <td>Clocked In</td>
                        <td>${lastUpdate}</td>
                        <td>${coords}</td>
                        <td>${mapAnchor}</td>
                    </tr>
                `;
            }).join('');
        }

        const refreshBtn = document.getElementById('refresh-gps');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', renderGpsView);
        }
    }

    function renderVisitLogsView() {
        mainContent.innerHTML = `
            <section class="dashboard-section">
                <h2>All Visit Logs</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Staff</th>
                                <th>Client</th>
                                <th>Tasks</th>
                                <th>Mood</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="all-visit-logs-table-body">
                        </tbody>
                    </table>
                </div>
            </section>
        `;
        populateAllVisitLogs();
    }

    function renderClientsView() {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Client Management</h1>
                <button id="create-client-button" class="submit-button">Create Client</button>
            </header>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Phone</th>
                            <th>Assigned Staff</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="client-management-table-body"></tbody>
                </table>
            </div>
        `;
        populateClientsTable();
        addClientManagementListeners();
    }

    function renderPlaceholderView(view) {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>${view.charAt(0).toUpperCase() + view.slice(1)}</h1>
            </header>
            <p>Content for ${view} will be here.</p>
        `;
    }

    // --- Data Population ---
    
    function populateVisitLogs() {
        const tableBody = document.getElementById('visit-log-review-table-body');
        // Get visits from staff supervised by this supervisor
        const supervisedStaff = data.users.filter(u => u.supervisorId === loggedInUser.id);
        const staffIds = supervisedStaff.map(s => s.id);
        
        // Filter visit logs for supervised staff (most recent first)
        const relevantVisits = data.visitLogs.filter(v => staffIds.includes(v.staffId)).reverse().slice(0, 10);
        
        if (relevantVisits.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6">No visit logs to review.</td></tr>';
            return;
        }

        tableBody.innerHTML = relevantVisits.map((log, idx) => {
            const staff = data.users.find(u => u.id === log.staffId);
            const client = data.clients.find(c => c.id === log.clientId);
            const status = log.supervisorApproved ? 'Approved' : log.supervisorApproved === false ? 'Rejected' : 'Pending';
            const statusClass = log.supervisorApproved ? 'success' : log.supervisorApproved === false ? 'error' : 'warning';
            
            return `
                <tr>
                    <td>${log.date}</td>
                    <td>${staff ? staff.name : 'N/A'}</td>
                    <td>${client ? client.name : 'N/A'}</td>
                    <td>${log.mood}</td>
                    <td><span style="padding:4px 8px;border-radius:4px;background:var(--color-${statusClass}, #f0f0f0);">${status}</span></td>
                    <td><button class="review-visit-btn" data-visit-index="${data.visitLogs.indexOf(log)}">Review</button></td>
                </tr>
            `;
        }).join('');

        // Add event listeners
        tableBody.querySelectorAll('.review-visit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const visitIndex = parseInt(e.target.dataset.visitIndex);
                openVisitReviewModal(visitIndex);
            });
        });
    }

    function populateAllVisitLogs() {
        const tableBody = document.getElementById('all-visit-logs-table-body');
        const supervisedStaff = data.users.filter(u => u.supervisorId === loggedInUser.id);
        const staffIds = supervisedStaff.map(s => s.id);
        
        const relevantVisits = data.visitLogs.filter(v => staffIds.includes(v.staffId)).reverse();
        
        if (relevantVisits.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7">No visit logs.</td></tr>';
            return;
        }

        tableBody.innerHTML = relevantVisits.map((log, idx) => {
            const staff = data.users.find(u => u.id === log.staffId);
            const client = data.clients.find(c => c.id === log.clientId);
            const status = log.supervisorApproved ? 'Approved' : log.supervisorApproved === false ? 'Rejected' : 'Pending';
            
            return `
                <tr>
                    <td>${log.date}</td>
                    <td>${staff ? staff.name : 'N/A'}</td>
                    <td>${client ? client.name : 'N/A'}</td>
                    <td>${log.tasks ? log.tasks.join(', ') : 'N/A'}</td>
                    <td>${log.mood}</td>
                    <td>${status}</td>
                    <td><button class="review-visit-btn" data-visit-index="${data.visitLogs.indexOf(log)}">Review</button></td>
                </tr>
            `;
        }).join('');

        // Add event listeners
        tableBody.querySelectorAll('.review-visit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const visitIndex = parseInt(e.target.dataset.visitIndex);
                openVisitReviewModal(visitIndex);
            });
        });
    }

    function populateStaffPerformance() {
        const tableBody = document.getElementById('staff-performance-table-body');
        const supervisedStaff = data.users.filter(u => u.supervisorId === loggedInUser.id);
        
        if (supervisedStaff.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4">No staff assigned.</td></tr>';
            return;
        }

        tableBody.innerHTML = supervisedStaff.map(staff => {
            const staffVisits = data.visitLogs.filter(v => v.staffId === staff.id);
            const avgMood = staffVisits.length > 0
                ? (staffVisits.reduce((sum, v) => sum + (v.mood === 'Happy' ? 3 : v.mood === 'Neutral' ? 2 : v.mood === 'Sad' ? 1 : 0), 0) / staffVisits.length).toFixed(1)
                : 'N/A';
            
            return `
                <tr>
                    <td>${staff.name}</td>
                    <td>${staffVisits.length}</td>
                    <td>${avgMood}</td>
                    <td><button class="staff-details-btn" data-staff-id="${staff.id}">View Details</button></td>
                </tr>
            `;
        }).join('');
    }

    function populateClientsTable() {
        const clientManagementTableBody = document.getElementById('client-management-table-body');
        clientManagementTableBody.innerHTML = data.clients.map(client => {
            const staff = data.users.find(u => u.id === client.staffId);
            return `
                <tr>
                    <td>${client.name}</td>
                    <td>${client.address}</td>
                    <td>${client.phone}</td>
                    <td>${staff ? staff.name : 'Unassigned'}</td>
                    <td class="actions"><button class="edit-client-button" data-client-id="${client.id}">Edit</button></td>
                </tr>
            `;
        }).join('');
    }

    // --- Modal Functions ---
    
    function openVisitReviewModal(visitIndex) {
        const visit = data.visitLogs[visitIndex];
        if (!visit) return;

        const staff = data.users.find(u => u.id === visit.staffId);
        const client = data.clients.find(c => c.id === visit.clientId);

        document.getElementById('review-visit-index').value = visitIndex;
        document.getElementById('review-staff-name').textContent = staff ? staff.name : 'N/A';
        document.getElementById('review-client-name').textContent = client ? client.name : 'N/A';
        document.getElementById('review-visit-date').textContent = visit.date;
        document.getElementById('review-tasks').textContent = visit.tasks ? visit.tasks.join(', ') : 'None';
        document.getElementById('review-activity').textContent = visit.activity || 'N/A';
        document.getElementById('review-mood').textContent = visit.mood || 'N/A';
        document.getElementById('review-notes').textContent = visit.notes || 'No notes';
        document.getElementById('supervisor-feedback').value = visit.supervisorFeedback || '';

        visitReviewModal.style.display = 'block';
    }

    function closeVisitReviewModal() {
        visitReviewModal.style.display = 'none';
    }

    function addClientManagementListeners() {
        const createClientButton = document.getElementById('create-client-button');
        const createClientModal = document.getElementById('create-client-modal');
        const createClientForm = document.getElementById('create-client-form');

        if (createClientButton) {
            createClientButton.addEventListener('click', () => {
                if (createClientModal) {
                    createClientModal.style.display = 'block';
                }
            });
        }

        if (createClientForm) {
            createClientForm.addEventListener('submit', (e) => {
                e.preventDefault();
                createNewClient();
            });
        }
    }

    function createNewClient() {
        const newClient = {
            id: data.clients.length > 0 ? Math.max(...data.clients.map(c => c.id)) + 1 : 1,
            name: document.getElementById('create-client-name').value,
            address: document.getElementById('create-client-address').value,
            phone: document.getElementById('create-client-phone').value,
            staffId: null // Initially unassigned
        };

        data.clients.push(newClient);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        populateClientsTable();
        const modal = document.getElementById('create-client-modal');
        if (modal) modal.style.display = 'none';
        const form = document.getElementById('create-client-form');
        if (form) form.reset();
        if (typeof showNotification === 'function') {
            showNotification('Client created successfully!', 'success');
        }
    }

    // --- Global Event Listeners ---
    sidebarNav.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            e.preventDefault();
            navigateTo(e.target.dataset.view);
            sidebarNav.querySelectorAll('a').forEach(a => a.classList.remove('active'));
            e.target.classList.add('active');
        }
    });

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('loggedInUser');
        window.location.href = '../index.html';
    });

    // Global listener for all modal close buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('close-button')) {
            e.target.closest('.modal').style.display = 'none';
        }
    });

    // Visit Review Modal - Approve
    if (visitReviewForm) {
        visitReviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const visitIndex = parseInt(document.getElementById('review-visit-index').value);
            const feedback = document.getElementById('supervisor-feedback').value;
            
            const visit = data.visitLogs[visitIndex];
            if (visit) {
                visit.supervisorApproved = true;
                visit.supervisorFeedback = feedback;
                visit.supervisorId = loggedInUser.id;
                visit.supervisorReviewDate = new Date().toISOString().split('T')[0];
                
                localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
                
                if (typeof showNotification === 'function') {
                    showNotification('Visit approved successfully!', 'success');
                }
                closeVisitReviewModal();
                renderDashboardView();
            }
        });
    }

    // Visit Review Modal - Reject
    if (rejectVisitBtn) {
        rejectVisitBtn.addEventListener('click', () => {
            const visitIndex = parseInt(document.getElementById('review-visit-index').value);
            const feedback = document.getElementById('supervisor-feedback').value;
            
            const visit = data.visitLogs[visitIndex];
            if (visit) {
                visit.supervisorApproved = false;
                visit.supervisorFeedback = feedback;
                visit.supervisorId = loggedInUser.id;
                visit.supervisorReviewDate = new Date().toISOString().split('T')[0];
                
                localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
                
                if (typeof showNotification === 'function') {
                    showNotification('Visit rejected. Feedback sent to staff.', 'info');
                }
                closeVisitReviewModal();
                renderDashboardView();
            }
        });
    }

    // --- Reports View ---
    function renderReportsView() {
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>Incident Reports</h1>
                <button id="create-report-button-sv" class="submit-button">Create New Report</button>
            </header>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Client</th>
                            <th>Reported By</th>
                            <th>Severity</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="reports-table-body-sv"></tbody>
                </table>
            </div>

            <!-- Create Report Modal -->
            <div id="create-report-modal-sv" class="modal">
                <div class="modal-content">
                    <span class="close-button" onclick="document.getElementById('create-report-modal-sv').style.display='none'">&times;</span>
                    <h2>Create Incident Report</h2>
                    <form id="create-report-form-sv">
                        <div class="form-group">
                            <label for="report-date-sv">Date</label>
                            <input type="date" id="report-date-sv" required>
                        </div>
                        <div class="form-group">
                            <label for="report-client-sv">Client</label>
                            <select id="report-client-sv" required></select>
                        </div>
                        <div class="form-group">
                            <label for="report-severity-sv">Severity</label>
                            <select id="report-severity-sv" required>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="report-description-sv">Description</label>
                            <textarea id="report-description-sv" rows="4" required placeholder="Describe the incident..."></textarea>
                        </div>
                        <div class="form-group">
                            <label for="report-action-sv">Action Taken</label>
                            <textarea id="report-action-sv" rows="3" placeholder="What action was taken?"></textarea>
                        </div>
                        <button type="submit" class="submit-button">Submit Report</button>
                    </form>
                </div>
            </div>
        `;
        populateReportsTableSV();
        addReportsListenersSV();
    }

    function populateReportsTableSV() {
        const reportsTableBody = document.getElementById('reports-table-body-sv');
        const incidents = data.incidents || [];
        
        if (incidents.length === 0) {
            reportsTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No reports found.</td></tr>';
            return;
        }

        reportsTableBody.innerHTML = incidents.map((incident, index) => {
            const client = data.clients.find(c => c.id === incident.clientId);
            const staff = data.users.find(u => u.id === incident.staffId);
            const severity = incident.severity || 'Low';
            const status = incident.status || 'Pending';
            
            return `
                <tr>
                    <td>${incident.date}</td>
                    <td>${client ? client.name : 'N/A'}</td>
                    <td>${staff ? staff.name : incident.reportedBy || 'N/A'}</td>
                    <td><span class="severity-badge severity-${severity.toLowerCase()}">${severity}</span></td>
                    <td>${incident.description}</td>
                    <td><span class="status-badge status-${status.toLowerCase().replace(/\\s/g, '-')}">${status}</span></td>
                    <td class="actions">
                        <button class="view-report-button-sv" data-index="${index}">View</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    function addReportsListenersSV() {
        const createReportButton = document.getElementById('create-report-button-sv');
        const createReportForm = document.getElementById('create-report-form-sv');
        const reportsTableBody = document.getElementById('reports-table-body-sv');

        if (createReportButton) {
            createReportButton.addEventListener('click', () => {
                const clientSelect = document.getElementById('report-client-sv');
                clientSelect.innerHTML = data.clients.map(client => 
                    `<option value="${client.id}">${client.name}</option>`
                ).join('');
                
                const today = new Date().toISOString().split('T')[0];
                document.getElementById('report-date-sv').value = today;
                
                document.getElementById('create-report-modal-sv').style.display = 'block';
            });
        }

        if (createReportForm) {
            createReportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newIncident = {
                    date: document.getElementById('report-date-sv').value,
                    clientId: parseInt(document.getElementById('report-client-sv').value, 10),
                    staffId: loggedInUser.id,
                    reportedBy: loggedInUser.name,
                    severity: document.getElementById('report-severity-sv').value,
                    description: document.getElementById('report-description-sv').value,
                    actionTaken: document.getElementById('report-action-sv').value,
                    status: 'Pending'
                };

                data.incidents.push(newIncident);
                localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
                document.getElementById('create-report-modal-sv').style.display = 'none';
                document.getElementById('create-report-form-sv').reset();
                if (typeof showNotification === 'function') {
                    showNotification('Report created successfully!', 'success');
                }
                populateReportsTableSV();
            });
        }

        if (reportsTableBody) {
            reportsTableBody.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                if (e.target.classList.contains('view-report-button-sv') && index !== undefined) {
                    const incident = data.incidents[parseInt(index, 10)];
                    if (incident) {
                        const client = data.clients.find(c => c.id === incident.clientId);
                        const staff = data.users.find(u => u.id === incident.staffId);
                        alert(`Report Details:\\n\\nDate: ${incident.date}\\nClient: ${client ? client.name : 'N/A'}\\nReported By: ${staff ? staff.name : incident.reportedBy || 'N/A'}\\nSeverity: ${incident.severity || 'Low'}\\nStatus: ${incident.status || 'Pending'}\\nDescription: ${incident.description}\\nAction Taken: ${incident.actionTaken || 'None'}`);
                    }
                }
            });
        }
    }

    // --- Initialization ---
    function init() {
        // Initial view
        navigateTo('dashboard');
    }

    init();
});
