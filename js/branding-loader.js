/*
    branding-loader.js
    Dynamically loads and applies agency-specific branding to dashboards
    Runs at startup for all user roles
*/

var legacyHomeCare = legacyHomeCare || {};
legacyHomeCare.brandingLoader = (function() {

    // Load branding for current user
    async function loadAndApplyBranding() {
        try {
            const loggedInUserJson = localStorage.getItem('loggedInUser');
            if (!loggedInUserJson) return; // Not logged in yet

            const loggedInUser = JSON.parse(loggedInUserJson);
            
            const agencyId = loggedInUser.agency_id || 1;

            // Fetch branding from server
            const response = await fetch(`/api/branding?agency_id=${encodeURIComponent(agencyId)}`);

            if (!response.ok) {
                console.warn('Failed to fetch branding, using defaults');
                return;
            }

            const branding = await response.json();
            
            // Apply branding to the page
            applyBranding(branding);

        } catch (error) {
            console.warn('Could not load branding:', error);
            // Fall back to defaults, don't break the app
        }
    }

    // Apply branding to the page
    function applyBranding(branding) {
        if (!branding) return;

        // Update logo throughout the page
        updateLogo(branding.logo_url);

        // Update company name
        updateCompanyName(branding.name);

        // Update CSS variables with agency colors
        if (branding.primary_color || branding.secondary_color) {
            updateCssVariables(branding.primary_color, branding.secondary_color);
        }

        // Store branding in session for use by other scripts
        window.currentBranding = branding;
    }

    // Update all logo elements
    function updateLogo(logoUrl) {
        // Update logo images
        const logoImages = document.querySelectorAll('.logo-img');
        logoImages.forEach(img => {
            img.src = logoUrl;
        });

        // Update sidebar logos
        const sidebarLogos = document.querySelectorAll('.sidebar-header .logo-img');
        sidebarLogos.forEach(img => {
            img.src = logoUrl;
        });

        // Update header logos
        const headerLogos = document.querySelectorAll('.brand img, .login-header img');
        headerLogos.forEach(img => {
            img.src = logoUrl;
        });
    }

    // Update company name throughout the page
    function updateCompanyName(agencyName) {
        // Sidebar header
        const sidebarHeaders = document.querySelectorAll('.sidebar-header h3, .sidebar-header h2');
        sidebarHeaders.forEach(header => {
            header.textContent = agencyName;
        });

        // Brand name in header
        const brandNames = document.querySelectorAll('.brand h1');
        brandNames.forEach(name => {
            name.textContent = agencyName;
        });

        // Page title elements
        const titleElements = document.querySelectorAll('[data-agency-name]');
        titleElements.forEach(el => {
            el.textContent = agencyName;
        });

        // Browser title
        document.title = `${agencyName} Dashboard`;
    }

    // Update CSS variables for colors
    function updateCssVariables(primaryColor, secondaryColor) {
        const root = document.documentElement;

        if (primaryColor) {
            root.style.setProperty('--primary-color', primaryColor);
            root.style.setProperty('--accent', primaryColor);
            
            // Update variant shades if possible
            const shade = adjustColor(primaryColor, -20);
            root.style.setProperty('--primary-dark', shade);
        }

        if (secondaryColor) {
            root.style.setProperty('--secondary-color', secondaryColor);
            root.style.setProperty('--accent-2', secondaryColor);
        }

        // Force repaint
        forceRepaint();
    }

    // Adjust color brightness
    function adjustColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return "#" + (0x1000000 + (R << 16) + (G << 8) + B).toString(16).slice(1);
    }

    // Force a repaint to apply CSS changes
    function forceRepaint() {
        void document.documentElement.offsetHeight;
    }

    // Public API
    return {
        load: loadAndApplyBranding,
        apply: applyBranding
    };

})();

// Load branding when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        legacyHomeCare.brandingLoader.load();
    });
} else {
    // DOM is already loaded
    legacyHomeCare.brandingLoader.load();
}

// Also reload branding when user logs in (after auth redirect)
window.addEventListener('storage', function(e) {
    if (e.key === 'loggedInUser') {
        setTimeout(() => {
            legacyHomeCare.brandingLoader.load();
        }, 100);
    }
});
