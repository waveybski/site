/*
    role-assignment.js
    Shared utility for role assignment across dashboards
    Allows owners, supervisors, and agency owners to assign roles to staff
*/

window.legacyHomeCare = window.legacyHomeCare || {};
window.legacyHomeCare.roleAssignment = (function() {

    // Assign role to a user
    async function assignRoleToUser(targetUserId, newRole, userRole) {
        try {
            const response = await fetch('/api/assign-role', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-User': JSON.stringify(JSON.parse(localStorage.getItem('loggedInUser')))
                },
                body: JSON.stringify({
                    targetUserId,
                    newRole
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to assign role');
            }

            return result;
        } catch (error) {
            console.error('Error assigning role:', error);
            throw error;
        }
    }

    // Get available roles for this subscription tier
    async function getAvailableRoles(agencyId) {
        try {
            const response = await fetch(`/api/available-roles?agencyId=${agencyId}`, {
                headers: {
                    'X-User': JSON.stringify(JSON.parse(localStorage.getItem('loggedInUser')))
                }
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch available roles');
            }

            return result;
        } catch (error) {
            console.error('Error fetching available roles:', error);
            throw error;
        }
    }

    // Create role selector HTML
    function createRoleSelector(currentRole, roleOptions, onChangeCallback) {
        let options = '';
        roleOptions.forEach(roleId => {
            const role = window.legacyHomeCare.roles.getRole(roleId);
            if (role) {
                const selected = role.id === currentRole ? 'selected' : '';
                options += `<option value="${role.id}" ${selected}>${role.name}</option>`;
            }
        });

        const html = `
            <select onchange="window.legacyHomeCare.roleAssignment.handleRoleChange(event, ${onChangeCallback})" 
                    style="padding: 6px 10px; border: 1px solid #ddd; border-radius: 4px; cursor: pointer;">
                ${options}
            </select>
        `;
        return html;
    }

    // Handle role change event
    function handleRoleChange(event, callback) {
        if (callback && typeof callback === 'function') {
            callback(event.target.value);
        }
    }

    // Create role assignment dialog
    function showRoleAssignmentDialog(targetUserId, targetUserName, currentRole, availableRoles) {
        return new Promise((resolve, reject) => {
            const roleOptions = availableRoles.map(r => `<option value="${r.id}" ${r.id === currentRole ? 'selected' : ''}>${r.name}</option>`).join('');
            
            // Create a simple prompt-style dialog or alert
            const newRole = prompt(
                `Assign new role for ${targetUserName}:\n\nCurrent Role: ${currentRole}\n\nAvailable Roles:\n${availableRoles.map((r, i) => `${i + 1}. ${r.name}`).join('\n')}\n\nEnter role ID or name:`,
                currentRole
            );

            if (!newRole) {
                resolve(null);
                return;
            }

            // Try to find matching role
            const matchedRole = availableRoles.find(r => 
                r.id.toLowerCase() === newRole.toLowerCase() || 
                r.name.toLowerCase() === newRole.toLowerCase()
            );

            if (matchedRole) {
                resolve(matchedRole.id);
            } else {
                reject(new Error(`Invalid role: ${newRole}`));
            }
        });
    }

    // Update user role in UI (reflects change in frontend data)
    function updateUserRoleInData(userId, newRole) {
        const data = window.getSampleData();
        const user = data.users.find(u => u.id === userId);
        if (user) {
            user.role = newRole.toLowerCase();
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            return true;
        }
        return false;
    }

    // PUBLIC API
    return {
        assignRoleToUser,
        getAvailableRoles,
        createRoleSelector,
        handleRoleChange,
        showRoleAssignmentDialog,
        updateUserRoleInData
    };

})();
