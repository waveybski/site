/**
 * Mobile Utilities
 * Offline detection, toast notifications, and mobile helpers
 */

(function() {
    'use strict';

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileUtils);
    } else {
        initMobileUtils();
    }

    function initMobileUtils() {
        initOfflineDetection();
        initToast();
        initViewportFix();
        initFastClick();
    }

    // ==========================================
    // OFFLINE DETECTION
    // ==========================================

    function initOfflineDetection() {
        // Create offline indicator if it doesn't exist
        if (!document.querySelector('.offline-indicator')) {
            const indicator = document.createElement('div');
            indicator.className = 'offline-indicator';
            indicator.innerHTML = '<i class="fas fa-wifi-slash"></i> You are offline. Changes will sync when connected.';
            document.body.insertBefore(indicator, document.body.firstChild);
        }

        const indicator = document.querySelector('.offline-indicator');

        function updateOnlineStatus() {
            if (!navigator.onLine) {
                indicator.classList.add('show');
                document.body.classList.add('is-offline');
            } else {
                indicator.classList.remove('show');
                document.body.classList.remove('is-offline');
                
                // Show reconnected toast
                if (document.body.classList.contains('was-offline')) {
                    showToast('Back online! Syncing changes...', 'success');
                    document.body.classList.remove('was-offline');
                    
                    // Trigger sync if available
                    if (window.OfflineSync && typeof window.OfflineSync.syncPendingActions === 'function') {
                        window.OfflineSync.syncPendingActions();
                    }
                }
            }
        }

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', function() {
            document.body.classList.add('was-offline');
            updateOnlineStatus();
        });

        // Initial check
        updateOnlineStatus();
    }

    // ==========================================
    // TOAST NOTIFICATIONS
    // ==========================================

    let toastTimeout;

    function initToast() {
        // Create toast container if it doesn't exist
        if (!document.querySelector('.toast')) {
            const toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
    }

    function showToast(message, type = 'info', duration = 3000) {
        const toast = document.querySelector('.toast');
        if (!toast) return;

        // Clear existing timeout
        clearTimeout(toastTimeout);

        // Update content and type
        toast.textContent = message;
        toast.className = 'toast ' + type;

        // Show toast
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Hide after duration
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, duration);
    }

    // ==========================================
    // VIEWPORT HEIGHT FIX (iOS Safari)
    // ==========================================

    function initViewportFix() {
        function setVH() {
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        }

        setVH();
        window.addEventListener('resize', debounce(setVH, 100));
        window.addEventListener('orientationchange', () => {
            setTimeout(setVH, 100);
        });
    }

    // ==========================================
    // FAST CLICK (Remove 300ms delay)
    // ==========================================

    function initFastClick() {
        // Modern browsers don't have the delay, but this ensures it
        if ('ontouchstart' in window) {
            document.documentElement.style.touchAction = 'manipulation';
        }
    }

    // ==========================================
    // HELPERS
    // ==========================================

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

    // ==========================================
    // HAPTIC FEEDBACK (if supported)
    // ==========================================

    function hapticFeedback(type = 'light') {
        if ('vibrate' in navigator) {
            switch (type) {
                case 'light':
                    navigator.vibrate(10);
                    break;
                case 'medium':
                    navigator.vibrate(25);
                    break;
                case 'heavy':
                    navigator.vibrate(50);
                    break;
                case 'success':
                    navigator.vibrate([10, 50, 10]);
                    break;
                case 'error':
                    navigator.vibrate([50, 30, 50, 30, 50]);
                    break;
            }
        }
    }

    // ==========================================
    // PULL TO REFRESH
    // ==========================================

    function initPullToRefresh(callback) {
        let touchStartY = 0;
        let touchY = 0;
        const threshold = 80;
        let isPulling = false;

        const indicator = document.createElement('div');
        indicator.className = 'pull-to-refresh';
        indicator.innerHTML = '<i class="fas fa-sync-alt"></i> Refreshing...';
        document.body.appendChild(indicator);

        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        mainContent.addEventListener('touchstart', (e) => {
            if (mainContent.scrollTop === 0) {
                touchStartY = e.touches[0].clientY;
                isPulling = true;
            }
        }, { passive: true });

        mainContent.addEventListener('touchmove', (e) => {
            if (!isPulling) return;
            
            touchY = e.touches[0].clientY;
            const diff = touchY - touchStartY;
            
            if (diff > 0 && diff < threshold * 2) {
                indicator.style.transform = `translateX(-50%) translateY(${Math.min(diff - 60, 50)}px)`;
            }
        }, { passive: true });

        mainContent.addEventListener('touchend', () => {
            if (!isPulling) return;
            
            const diff = touchY - touchStartY;
            
            if (diff > threshold) {
                indicator.classList.add('visible');
                hapticFeedback('medium');
                
                // Execute callback
                if (typeof callback === 'function') {
                    callback().finally(() => {
                        setTimeout(() => {
                            indicator.classList.remove('visible');
                            indicator.style.transform = '';
                        }, 500);
                    });
                } else {
                    setTimeout(() => {
                        indicator.classList.remove('visible');
                        indicator.style.transform = '';
                        location.reload();
                    }, 500);
                }
            } else {
                indicator.style.transform = '';
            }
            
            isPulling = false;
            touchStartY = 0;
            touchY = 0;
        });
    }

    // Expose functions globally
    window.MobileUtils = {
        showToast: showToast,
        haptic: hapticFeedback,
        initPullToRefresh: initPullToRefresh
    };
})();
