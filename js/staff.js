/*
    staff.js
    Handles logic for the Staff Dashboard.
*/

document.addEventListener('DOMContentLoaded', function() {

    // --- Route Protection ---
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!loggedInUser || loggedInUser.role !== 'cna') {
        window.location.href = '../index.html'; // Redirect to login if not authenticated or not a care staff member
        return;
    }

    // --- DOM Element Selections ---
    const userName = document.getElementById('user-name');
    const userRole = document.getElementById('user-role');
    const logoutButton = document.getElementById('logout-button');
    const clientName = document.getElementById('client-name');
    const clientCarePlan = document.getElementById('client-care-plan');
    const visitLogForm = document.getElementById('visit-log-form');
    const incidentReportForm = document.getElementById('incident-report-form');
    const scheduleTableBody = document.getElementById('schedule-table-body');
    const shiftStatus = document.getElementById('shift-status');
    const clockInButton = document.getElementById('clock-in-btn');
    const clockOutButton = document.getElementById('clock-out-btn');
    const sidebarNav = document.querySelector('.sidebar nav ul');
    const mainSections = document.getElementById('staff-main-sections');
    const viewSections = document.querySelectorAll('[data-view-section]');
    // Modal elements
    const openChecklistModalBtn = document.getElementById('open-checklist-modal');
    const visitChecklistModal = document.getElementById('visit-checklist-modal');
    const visitChecklistForm = document.getElementById('visit-checklist-modal-form');
    const visitChecklistClose = document.getElementById('visit-checklist-close');
    const modalCancelBtn = document.getElementById('modal-checklist-cancel');
    let gpsIntervalId = null;

    // --- Data ---
    const data = window.legacyHomeCare.data.getSampleData();
    const assignedClient = data.clients.find(c => c.staffId === loggedInUser.id);

    // --- Functions ---

    /**
     * Initializes the dashboard.
     */
    function init() {
        ensureGpsData();
        populateHeader();
        populateClientInfo();
        populateScheduleTable();
        setupNavigation();
        showView('dashboard');
        initializeShiftStatus();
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

    function initializeShiftStatus() {
        updateShiftStatusUI();
        if (data.shiftStatus[loggedInUser.id]) {
            startGpsTracking();
        }
    }

    function updateShiftStatusUI() {
        if (!shiftStatus || !clockInButton || !clockOutButton) return;
        const isClockedIn = !!data.shiftStatus[loggedInUser.id];
        shiftStatus.textContent = isClockedIn ? 'Clocked In' : 'Clocked Out';
        clockInButton.disabled = isClockedIn;
        clockOutButton.disabled = !isClockedIn;
    }

    function recordGpsPoint() {
        if (!navigator.geolocation) {
            if (typeof showNotification === 'function') {
                showNotification('GPS not supported on this device.', 'error');
            } else {
                alert('GPS not supported on this device.');
            }
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                data.gpsLogs.push({
                    staffId: loggedInUser.id,
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    timestamp: new Date().toISOString()
                });
                localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            },
            () => {
                if (typeof showNotification === 'function') {
                    showNotification('Unable to access GPS location.', 'error');
                } else {
                    alert('Unable to access GPS location.');
                }
            }
        );
    }

    function startGpsTracking() {
        if (gpsIntervalId) return;
        recordGpsPoint();
        gpsIntervalId = setInterval(recordGpsPoint, 300000);
    }

    function stopGpsTracking() {
        if (gpsIntervalId) {
            clearInterval(gpsIntervalId);
            gpsIntervalId = null;
        }
    }

    function setupNavigation() {
        if (!sidebarNav) return;
        sidebarNav.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.tagName !== 'A' || !e.target.dataset.view) return;

            const view = e.target.dataset.view;
            showView(view);

            sidebarNav.querySelectorAll('a').forEach(a => a.classList.remove('active'));
            e.target.classList.add('active');
        });
    }

    function showView(view) {
        if (!mainSections || !viewSections.length) return;
        const normalizedView = view || 'dashboard';
        viewSections.forEach((section) => {
            const sectionView = section.getAttribute('data-view-section');
            if (sectionView === normalizedView) {
                section.classList.remove('hidden');
            } else {
                section.classList.add('hidden');
            }
        });
        mainSections.classList.remove('hidden');
    }

    /**
     * Populates the header with user information.
     */
    function populateHeader() {
        userName.textContent = loggedInUser.name;
        userRole.textContent = loggedInUser.role;
    }

    /**
     * Populates the assigned client's information.
     */
    function populateClientInfo() {
        if (assignedClient) {
            clientName.textContent = assignedClient.name;
            clientCarePlan.textContent = assignedClient.carePlan;
        } else {
            document.getElementById('current-visit-section').innerHTML = '<p>No client assigned.</p>';
        }
    }

    /**
     * Handles the submission of the visit log form.
     * @param {Event} e The form submission event.
     */
    function handleVisitLogSubmit(e) {
        e.preventDefault();
        if (!assignedClient) {
            alert('You do not have an assigned client to log a visit for.');
            return;
        }

        const newLog = {
            staffId: loggedInUser.id,
            clientId: assignedClient.id,
            date: new Date().toISOString().split('T')[0],
            tasks: [...visitLogForm.querySelectorAll('input[name="tasks"]:checked')].map(t => t.value),
            activity: document.getElementById('activity-selection').value,
            mood: visitLogForm.querySelector('input[name="mood"]:checked').value,
            notes: document.getElementById('visit-notes').value
        };

        data.visitLogs.push(newLog);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));

        alert('Visit log submitted successfully!');
        visitLogForm.reset();
    }

    /**
     * Handles the submission of the incident report form.
     * @param {Event} e The form submission event.
     */
    function handleIncidentReportSubmit(e) {
        e.preventDefault();
        if (!assignedClient) {
            alert('You do not have an assigned client to report an incident for.');
            return;
        }

        const newIncident = {
            date: new Date().toISOString().split('T')[0],
            clientId: assignedClient.id,
            staffId: loggedInUser.id,
            description: document.getElementById('incident-description').value,
            status: 'Pending Supervisor Review'
        };

        data.incidents.push(newIncident);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));

        alert('Incident report submitted successfully!');
        incidentReportForm.reset();
    }

    /**
     * Populates the schedule table with the staff member's schedule.
     */
    function populateScheduleTable() {
        const staffSchedules = data.schedules.filter(s => s.staffId === loggedInUser.id);

        if (staffSchedules.length === 0) {
            scheduleTableBody.innerHTML = '<tr><td colspan="3">No schedule found.</td></tr>';
            return;
        }

        scheduleTableBody.innerHTML = staffSchedules.map(schedule => {
            const client = data.clients.find(c => c.id === schedule.clientId);
            return `
                <tr>
                    <td>${schedule.date}</td>
                    <td>${client ? client.name : 'N/A'}</td>
                    <td>${schedule.status}</td>
                </tr>
            `;
        }).join('');
    }

    /**
     * Logs the user out.
     */
    function logout() {
        localStorage.removeItem('loggedInUser');
        window.location.href = '../index.html';
    }

    // --- Modal Functions ---
    function openChecklistModal() {
        if (!assignedClient) { alert('No client assigned'); return; }
        // Prefill modal from inline visit form values
        visitChecklistForm.reset();

        // Copy checked tasks from inline form to modal
        const inlineCheckedTasks = [...visitLogForm.querySelectorAll('input[name="tasks"]:checked')].map(t => t.value);
        visitChecklistForm.querySelectorAll('input[name="tasks"]').forEach(inp => {
            inp.checked = inlineCheckedTasks.includes(inp.value);
        });

        // Copy activity selection
        const inlineActivityEl = document.getElementById('activity-selection');
        const modalActivityEl = document.getElementById('modal-activity-selection');
        if (inlineActivityEl && modalActivityEl) modalActivityEl.value = inlineActivityEl.value;

        // Copy mood radio selection
        const inlineMoodEl = visitLogForm.querySelector('input[name="mood"]:checked');
        const inlineMood = inlineMoodEl ? inlineMoodEl.value : '';
        visitChecklistForm.querySelectorAll('input[name="mood"]').forEach(r => {
            r.checked = (r.value === inlineMood);
        });

        // Copy notes
        const inlineNotesEl = document.getElementById('visit-notes');
        const modalNotesEl = document.getElementById('modal-visit-notes');
        if (inlineNotesEl && modalNotesEl) modalNotesEl.value = inlineNotesEl.value;

        visitChecklistModal.style.display = 'block';
    }

    function closeChecklistModal() {
        visitChecklistModal.style.display = 'none';
    }

    function handleChecklistSubmit(e) {
        e.preventDefault();
        if (!assignedClient) { alert('No client assigned'); return; }
        const tasks = [...visitChecklistForm.querySelectorAll('input[name="tasks"]:checked')].map(i => i.value);
        const activity = document.getElementById('modal-activity-selection').value;
        const moodEl = visitChecklistForm.querySelector('input[name="mood"]:checked');
        const mood = moodEl ? moodEl.value : '';
        const notes = document.getElementById('modal-visit-notes').value;

        const newLog = {
            staffId: loggedInUser.id,
            clientId: assignedClient.id,
            date: new Date().toISOString().split('T')[0],
            tasks,
            activity,
            mood,
            notes
        };

        data.visitLogs.push(newLog);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));

        // Update inline visit form values to match saved checklist
        visitLogForm.querySelectorAll('input[name="tasks"]').forEach(i => {
            i.checked = tasks.includes(i.value);
        });
        const inlineActivity = document.getElementById('activity-selection');
        if (inlineActivity) inlineActivity.value = activity;
        visitLogForm.querySelectorAll('input[name="mood"]').forEach(r => {
            r.checked = (r.value === mood);
        });
        const inlineNotes = document.getElementById('visit-notes');
        if (inlineNotes) inlineNotes.value = notes;

        // Notify user and close modal
        if (typeof showNotification === 'function') {
            showNotification('Visit saved', 'success');
        } else {
            alert('Visit saved');
        }

        visitChecklistForm.reset();
        closeChecklistModal();
        populateScheduleTable();
    }

    // --- Event Listeners ---
    logoutButton.addEventListener('click', logout);
    visitLogForm.addEventListener('submit', handleVisitLogSubmit);
    incidentReportForm.addEventListener('submit', handleIncidentReportSubmit);
    if (clockInButton) {
        clockInButton.addEventListener('click', () => {
            data.shiftStatus[loggedInUser.id] = true;
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            startGpsTracking();
            updateShiftStatusUI();
            if (typeof showNotification === 'function') {
                showNotification('Clocked in. GPS tracking started.', 'success');
            }
        });
    }
    if (clockOutButton) {
        clockOutButton.addEventListener('click', () => {
            data.shiftStatus[loggedInUser.id] = false;
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            stopGpsTracking();
            updateShiftStatusUI();
            if (typeof showNotification === 'function') {
                showNotification('Clocked out. GPS tracking stopped.', 'info');
            }
        });
    }
    if (openChecklistModalBtn) openChecklistModalBtn.addEventListener('click', openChecklistModal);
    if (visitChecklistClose) visitChecklistClose.addEventListener('click', closeChecklistModal);
    if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeChecklistModal);
    if (visitChecklistForm) visitChecklistForm.addEventListener('submit', handleChecklistSubmit);

    // --- Initialization ---
    init();

});
