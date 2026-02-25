/*
    ui-rbac.js
    Hide UI elements based on role permissions.
*/

document.addEventListener('DOMContentLoaded', function () {
    if (!window.RBAC) return;
    const user = window.RBAC.getCurrentUser();
    if (!user) return;

    const canCreateUsers = window.RBAC.can(user, 'canCreateUsers');
    const canDeleteUsers = window.RBAC.can(user, 'canDeleteUsers');
    const canAssignClients = window.RBAC.can(user, 'canAssignClients');
    const canApproveVisits = window.RBAC.can(user, 'canApproveVisits');

    // Hide create-user buttons
    if (!canCreateUsers) {
        document.querySelectorAll('#create-user-button,[data-action="create-user"]').forEach(el => {
            el.style.display = 'none';
        });
    }

    // Hide delete buttons
    if (!canDeleteUsers) {
        document.querySelectorAll('.delete-staff-button,[data-action="delete-staff"]').forEach(el => {
            el.style.display = 'none';
        });
    }

    // Hide assign buttons
    if (!canAssignClients) {
        document.querySelectorAll('.assign-client-button,[data-action="assign-client"]').forEach(el => {
            el.style.display = 'none';
        });
    }

    // Hide approval buttons
    if (!canApproveVisits) {
        document.querySelectorAll('#approve-visit-btn,[data-action="approve-visit"]').forEach(el => {
            el.style.display = 'none';
        });
    }
});
