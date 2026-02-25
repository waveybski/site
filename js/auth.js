/*
    auth.js
    Handles login logic, session management, and route protection.
*/

document.addEventListener('DOMContentLoaded', function() {

    // DOM Elements
    const loginForm = document.getElementById('login-form');
    const loginButton = document.getElementById('login-button');
    const errorMessage = document.getElementById('error-message');
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.querySelector('.password-toggle-icon');

    // Quick check to ensure all required elements exist
    console.log('Auth script loaded. Checking for elements:', { loginForm, loginButton, errorMessage, passwordInput, passwordToggle });

    // --- Event Listeners ---

    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    // Handle password visibility toggle
    if (passwordToggle) {
        passwordToggle.addEventListener('click', togglePasswordVisibility);
    }

    // --- Functions ---

    /**
     * Handles the form submission event.
     * @param {Event} e The form submission event.
     */
    async function handleLoginSubmit(e) {
        e.preventDefault();
        hideError();

        const username = document.getElementById('username').value;
        const password = passwordInput.value;
        const role = document.getElementById('role').value;

        // 1. Basic validation (password can be blank for first-login)
        if (!username || !role) {
            showError('Username and role are required.');
            return;
        }

        // 2. Show loading state
        setLoading(true);

        try {
            const data = window.legacyHomeCare.data.getSampleData();
            // Find by username only
            const found = data.users.find(u => u.username === username && u.role.toLowerCase() === role.toLowerCase());

            if (!found) {
                showError('Account not found. Ask the owner to create an account for you.');
                return;
            }

            // If user exists but has no password set -> first login flow
            if (!found.password || found.password === '') {
                // If user provided a password in the form, set it; otherwise prompt
                if (password && password.length >= 4) {
                    found.password = password;
                    localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
                    createSession(found);
                    redirectToDashboard(found.role);
                    return;
                }
                // Prompt user to set a password
                openSetPasswordDialog(found);
                return;
            }

            // Normal login
            if (found.password === password) {
                createSession(found);
                redirectToDashboard(found.role);
            } else {
                showError('Invalid password.');
            }
        } catch (error) {
            console.error(error);
            showError('An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    /**
     * Toggles the visibility of the password input.
     */
    function togglePasswordVisibility() {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        this.textContent = isPassword ? '🙈' : '👁️';
    }

    /**
     * Simulates a user authentication API call.
     * @param {string} username - The user's username.
     * @param {string} password - The user's password.
     * @param {string} role - The user's selected role.
     * @returns {Promise<object|null>} A promise that resolves with the user object or null.
     */
    function authenticateUser(username, password, role) {
        return new Promise(resolve => {
            setTimeout(() => { // Simulate network delay
                const data = window.legacyHomeCare.data.getSampleData();
                console.log('Auth attempt. Data available:', window.legacyHomeCare);
                console.log('User data being checked:', data.users);
                const user = data.users.find(u => u.username === username && u.password === password && u.role.toLowerCase() === role.toLowerCase());
                console.log('Matched user:', user);
                resolve(user || null);
            }, 1000);
        });
    }

    /**
     * Creates a user session in sessionStorage.
     * @param {object} user - The user object to store.
     */
    function createSession(user) {
        localStorage.setItem('loggedInUser', JSON.stringify(user));
    }

    /**
     * Redirects the user to the appropriate dashboard based on their role.
     * @param {string} role - The user's role.
     */
    function redirectToDashboard(role) {
        const roleLower = role.toLowerCase();
        const roleToPath = {
            'owner': 'dashboards/owner-dashboard.html',
            'supervisor': 'dashboards/supervisor-dashboard.html',
            'cna': 'dashboards/staff-dashboard.html',
            'rn': 'dashboards/nurse-dashboard.html',
            'therapist': 'dashboards/therapist-dashboard.html',
            'family': 'dashboards/family-portal.html',
            'agency_owner': 'dashboards/agency-owner-dashboard.html'
        };
        const destination = roleToPath[roleLower] || 'dashboards/owner-dashboard.html';
        window.location.href = destination;
    }

    /**
     * Displays an error message to the user.
     * @param {string} message - The error message to display.
     */
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        errorMessage.classList.add('shake');
        setTimeout(() => errorMessage.classList.remove('shake'), 500);
    }

    /**
     * Hides the error message.
     */
    function hideError() {
        errorMessage.style.display = 'none';
    }

    /**
     * Sets the loading state of the login button.
     * @param {boolean} isLoading - Whether the button should be in a loading state.
     */
    function setLoading(isLoading) {
        loginButton.disabled = isLoading;
        if (isLoading) {
            loginButton.classList.add('loading');
        } else {
            loginButton.classList.remove('loading');
        }
    }

    // --- Registration & First-Login Password Setup ---

    window.registerNewAccount = function() {
        const email = prompt('Enter email for new account (used as username):');
        if (!email) return;
        const role = prompt('Enter role for this account (Owner, Supervisor, Staff, Family):');
        if (!role) return;
        const roleClean = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

        const data = window.legacyHomeCare.data.getSampleData();
        // Check duplicate
        if (data.users.find(u => u.email === email || u.username === email)) {
            alert('An account with that email already exists.');
            return;
        }

        const newId = Math.max(0, ...data.users.map(u => u.id)) + 1;
        const newUser = {
            id: newId,
            username: email,
            password: '', // user sets on first login
            role: roleClean,
            name: email.split('@')[0],
            email: email,
            phone: ''
        };
        data.users.push(newUser);
        localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        alert(`Account created for ${email}. They must set a password on first login.`);
    }

    function openSetPasswordDialog(user) {
        const pw = prompt(`First login for ${user.username}\n\nEnter a new password (min 4 chars):`);
        if (!pw) return;
        if (pw.length < 4) {
            alert('Password must be at least 4 characters');
            return;
        }
        const pw2 = prompt('Confirm password:');
        if (pw !== pw2) {
            alert('Passwords do not match');
            return;
        }
        const data = window.legacyHomeCare.data.getSampleData();
        const u = data.users.find(x => x.username === user.username);
        if (u) {
            u.password = pw;
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            createSession(u);
            redirectToDashboard(u.role);
            alert('Password set — you are now logged in.');
        } else {
            alert('Account not found');
        }
    }
});
