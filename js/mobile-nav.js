/**
 * Mobile Navigation Handler
 * Handles sidebar toggle, swipe gestures, and mobile-specific interactions
 */

(function() {
    'use strict';

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileNav);
    } else {
        initMobileNav();
    }

    function initMobileNav() {
        // Only run on mobile
        if (window.innerWidth > 768) return;

        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');
        
        if (!sidebar) return;

        // Create mobile header if it doesn't exist
        createMobileHeader();
        
        // Create overlay
        createOverlay();
        
        // Setup touch gestures
        setupSwipeGestures();
        
        // Handle resize
        window.addEventListener('resize', debounce(handleResize, 250));
    }

    function createMobileHeader() {
        // Check if mobile header already exists
        if (document.querySelector('.mobile-header')) return;

        const header = document.createElement('div');
        header.className = 'mobile-header';
        header.innerHTML = `
            <button class="mobile-menu-btn" aria-label="Open menu" id="mobile-menu-toggle">
                <i class="fas fa-bars"></i>
            </button>
            <span class="mobile-header-title">Legacy Home Care</span>
            <img src="/assets/logo.svg" alt="Logo" class="mobile-header-logo" onerror="this.style.display='none'">
        `;
        
        document.body.insertBefore(header, document.body.firstChild);
        
        // Add click handler
        document.getElementById('mobile-menu-toggle').addEventListener('click', toggleSidebar);
    }

    function createOverlay() {
        // Check if overlay already exists
        if (document.querySelector('.sidebar-overlay')) return;

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.addEventListener('click', closeSidebar);
        
        const sidebar = document.querySelector('.sidebar');
        if (sidebar && sidebar.parentNode) {
            sidebar.parentNode.insertBefore(overlay, sidebar.nextSibling);
        }

        // Add close button to sidebar
        const closeBtn = document.createElement('button');
        closeBtn.className = 'sidebar-close';
        closeBtn.innerHTML = '&times;';
        closeBtn.setAttribute('aria-label', 'Close menu');
        closeBtn.addEventListener('click', closeSidebar);
        
        if (sidebar) {
            sidebar.insertBefore(closeBtn, sidebar.firstChild);
        }
    }

    function toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar) {
            sidebar.classList.toggle('open');
            document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
        }
        
        if (overlay) {
            overlay.classList.toggle('active');
        }
    }

    function closeSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar) {
            sidebar.classList.remove('open');
            document.body.style.overflow = '';
        }
        
        if (overlay) {
            overlay.classList.remove('active');
        }
    }

    function openSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        
        if (sidebar) {
            sidebar.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
        
        if (overlay) {
            overlay.classList.add('active');
        }
    }

    function setupSwipeGestures() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        
        const sidebar = document.querySelector('.sidebar');
        const edgeThreshold = 30; // pixels from edge
        const swipeThreshold = 80; // minimum swipe distance
        
        document.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        document.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            
            const diffX = touchEndX - touchStartX;
            const diffY = Math.abs(touchEndY - touchStartY);
            
            // Only handle horizontal swipes
            if (diffY > Math.abs(diffX)) return;
            
            // Swipe right from left edge to open
            if (diffX > swipeThreshold && touchStartX < edgeThreshold) {
                openSidebar();
            }
            
            // Swipe left to close
            if (diffX < -swipeThreshold && sidebar && sidebar.classList.contains('open')) {
                closeSidebar();
            }
        }, { passive: true });

        // Close sidebar when clicking a nav link on mobile
        const navLinks = document.querySelectorAll('.sidebar-nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    closeSidebar();
                }
            });
        });
    }

    function handleResize() {
        if (window.innerWidth > 768) {
            const sidebar = document.querySelector('.sidebar');
            const overlay = document.querySelector('.sidebar-overlay');
            
            if (sidebar) {
                sidebar.classList.remove('open');
            }
            if (overlay) {
                overlay.classList.remove('active');
            }
            document.body.style.overflow = '';
        }
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Expose functions globally
    window.MobileNav = {
        toggle: toggleSidebar,
        open: openSidebar,
        close: closeSidebar
    };
})();
