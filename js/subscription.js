/*
    subscription.js
    Subscription Tier Management and Enforcement
    Manages feature access control and subscription-based restrictions
*/

var legacyHomeCare = legacyHomeCare || {};
legacyHomeCare.subscription = (function() {

    let currentSubscription = null;

    // Load subscription info for current user
    async function loadSubscription() {
        try {
            const loggedInUserJson = localStorage.getItem('loggedInUser');
            if (!loggedInUserJson) return null;

            const loggedInUser = JSON.parse(loggedInUserJson);
            
            // For now, get from localStorage data
            const data = window.legacyHomeCare.data.getSampleData();
            const agency = data.agencies.find(a => a.id === (loggedInUser.agency_id || 1));
            
            if (!agency) {
                return null;
            }

            const tier = data.subscription_tiers.find(t => t.id === agency.subscription_tier_id);
            if (!tier) {
                return null;
            }

            const staffCount = data.users.filter(u => (u.role === 'cna' || u.role === 'rn' || u.role === 'therapist') && u.agency_id === agency.id).length;

            currentSubscription = {
                tier: tier.name,
                tier_id: tier.id,
                staff_limit: tier.staff_limit,
                current_staff_count: staffCount,
                features: {
                    schedules: tier.can_use_schedules,
                    notifications: tier.can_use_notifications,
                    incident_logging: tier.can_use_incident_logging,
                    gps: tier.can_use_gps,
                    white_label: tier.can_use_white_label
                }
            };

            return currentSubscription;
        } catch (error) {
            console.warn('Error loading subscription:', error);
            return null;
        }
    }

    // Check if feature is available
    function hasFeature(featureName) {
        if (!currentSubscription) return false;
        return currentSubscription.features[featureName] === true;
    }

    // Check if staff limit is reached
    function isStaffLimitReached() {
        if (!currentSubscription) return false;
        if (currentSubscription.staff_limit === -1) return false; // Unlimited
        return currentSubscription.current_staff_count >= currentSubscription.staff_limit;
    }

    // Hide restricted features in UI
    function enforceFeatureVisibility() {
        if (!currentSubscription) return;

        const featureMap = {
            'gps': '[data-feature="gps"]',
            'incident_logging': '[data-feature="incident-logging"]',
            'notifications': '[data-feature="notifications"]',
            'white_label': '[data-feature="white-label"]'
        };

        for (const [featureName, selector] of Object.entries(featureMap)) {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                if (!hasFeature(featureName)) {
                    el.style.display = 'none';
                    // Add upgrade prompt if not already present
                    const prompt = el.querySelector('.feature-upgrade-prompt');
                    if (!prompt) {
                        const div = document.createElement('div');
                        div.className = 'feature-upgrade-prompt';
                        div.innerHTML = `
                            <p>This feature requires ${featureName === 'white_label' ? 'Enterprise' : 'Pro or Enterprise'} subscription.</p>
                            <button class="upgrade-btn" onclick="alert('Contact support to upgrade your subscription.')">Upgrade Subscription</button>
                        `;
                        el.parentNode.insertBefore(div, el);
                    }
                }
            });
        }
    }

    // Display staff limit warning if needed
    function enforceStaffLimitUI() {
        if (!currentSubscription) return;

        const userRole = JSON.parse(localStorage.getItem('loggedInUser')).role;
        if (userRole !== 'owner') return;

        // Find the create user button
        const createUserBtn = document.getElementById('create-user-button');
        if (!createUserBtn) return;

        if (isStaffLimitReached()) {
            createUserBtn.disabled = true;
            createUserBtn.title = `Staff limit reached (${currentSubscription.current_staff_count}/${currentSubscription.staff_limit}). Upgrade to add more staff.`;
            createUserBtn.style.opacity = '0.5';
            createUserBtn.style.cursor = 'not-allowed';

            // Add warning message
            let warning = document.getElementById('staff-limit-warning');
            if (!warning) {
                warning = document.createElement('div');
                warning.id = 'staff-limit-warning';
                warning.className = 'warning-banner';
                warning.innerHTML = `
                    <strong>Staff Limit Reached</strong><br>
                    You have reached the staff limit for your ${currentSubscription.tier} subscription (${currentSubscription.current_staff_count}/${currentSubscription.staff_limit} staff).
                    <a href="#" onclick="alert('Contact support to upgrade your subscription.'); return false;">Upgrade now</a>
                `;
                createUserBtn.parentNode.insertBefore(warning, createUserBtn);
            }
        } else {
            createUserBtn.disabled = false;
            createUserBtn.style.opacity = '1';
            createUserBtn.style.cursor = 'pointer';
            createUserBtn.title = '';

            const warning = document.getElementById('staff-limit-warning');
            if (warning) {
                warning.remove();
            }
        }
    }

    // Display subscription info in dashboard
    function displaySubscriptionInfo() {
        if (!currentSubscription) return;

        const container = document.querySelector('.subscription-info-container');
        if (!container) return;

        let html = `
            <div class="subscription-info">
                <h4>Subscription: ${currentSubscription.tier}</h4>
                <p>Staff: ${currentSubscription.current_staff_count}/${currentSubscription.staff_limit === -1 ? '∞' : currentSubscription.staff_limit}</p>
                <div class="feature-list">
                    <small>
                        ${currentSubscription.features.gps ? '✓ GPS Tracking' : '- GPS Tracking'}
                        | ${currentSubscription.features.incident_logging ? '✓ Incident Logging' : '- Incident Logging'}
                        | ${currentSubscription.features.white_label ? '✓ White Label' : '- White Label'}
                    </small>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    // Change subscription tier
    function changeTier(tierId) {
        const data = window.legacyHomeCare.data.getSampleData();
        const agency = data.agencies.find(a => a.id === 1) || data.agencies[0];
        
        if (agency) {
            agency.subscription_tier_id = tierId;
            localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
            return loadSubscription();
        }
        return Promise.resolve(null);
    }

    // Revoke/downgrade subscription to Basic
    function revokeSubscription() {
        return changeTier(1); // Basic tier ID
    }

    // Public API
    return {
        load: loadSubscription,
        hasFeature: hasFeature,
        isStaffLimitReached: isStaffLimitReached,
        enforceFeatureVisibility: enforceFeatureVisibility,
        enforceStaffLimitUI: enforceStaffLimitUI,
        displaySubscriptionInfo: displaySubscriptionInfo,
        changeTier: changeTier,
        revoke: revokeSubscription,
        getCurrent: () => currentSubscription
    };

})();

// Load subscription when page is ready
document.addEventListener('DOMContentLoaded', async function() {
    await legacyHomeCare.subscription.load();
    legacyHomeCare.subscription.enforceFeatureVisibility();
    legacyHomeCare.subscription.enforceStaffLimitUI();
    legacyHomeCare.subscription.displaySubscriptionInfo();
});

// Reload subscription when user logs in (after auth redirect)
window.addEventListener('storage', async function(e) {
    if (e.key === 'loggedInUser') {
        setTimeout(async () => {
            await legacyHomeCare.subscription.load();
            legacyHomeCare.subscription.enforceFeatureVisibility();
            legacyHomeCare.subscription.enforceStaffLimitUI();
            legacyHomeCare.subscription.displaySubscriptionInfo();
        }, 100);
    }
});
