/**
 * Lazy Loader - Performance Optimization Module
 * Loads components/content only when visible on screen
 */

const LazyLoader = {
    // Intersection Observer for visibility detection
    observer: null,
    
    // Loaded modules cache
    loadedModules: new Set(),
    
    // Pending loads
    pendingLoads: new Map(),
    
    /**
     * Initialize the lazy loader
     */
    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver(
                (entries) => this.handleIntersection(entries),
                {
                    rootMargin: '100px', // Load slightly before visible
                    threshold: 0.1
                }
            );
        }
        
        // Set up lazy image loading
        this.setupLazyImages();
        
        // Set up lazy component loading
        this.setupLazyComponents();
        
        console.log('[LazyLoader] Initialized');
    },
    
    /**
     * Handle intersection events
     */
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                
                // Handle lazy images
                if (element.dataset.lazySrc) {
                    this.loadImage(element);
                }
                
                // Handle lazy components
                if (element.dataset.lazyComponent) {
                    this.loadComponent(element);
                }
                
                // Stop observing once loaded
                this.observer.unobserve(element);
            }
        });
    },
    
    /**
     * Setup lazy loading for images
     */
    setupLazyImages() {
        const lazyImages = document.querySelectorAll('img[data-lazy-src]');
        lazyImages.forEach(img => {
            // Set placeholder
            if (!img.src) {
                img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E';
            }
            
            if (this.observer) {
                this.observer.observe(img);
            } else {
                // Fallback for older browsers
                this.loadImage(img);
            }
        });
    },
    
    /**
     * Setup lazy loading for components
     */
    setupLazyComponents() {
        const lazyComponents = document.querySelectorAll('[data-lazy-component]');
        lazyComponents.forEach(component => {
            if (this.observer) {
                this.observer.observe(component);
            } else {
                this.loadComponent(component);
            }
        });
    },
    
    /**
     * Load a lazy image
     */
    loadImage(img) {
        const src = img.dataset.lazySrc;
        if (src) {
            const tempImg = new Image();
            tempImg.onload = () => {
                img.src = src;
                img.classList.add('lazy-loaded');
                img.removeAttribute('data-lazy-src');
            };
            tempImg.onerror = () => {
                console.warn('[LazyLoader] Failed to load image:', src);
            };
            tempImg.src = src;
        }
    },
    
    /**
     * Load a lazy component
     */
    async loadComponent(element) {
        const componentName = element.dataset.lazyComponent;
        const scriptUrl = element.dataset.lazyScript;
        
        if (this.loadedModules.has(componentName)) {
            return;
        }
        
        try {
            // Show loading state
            element.classList.add('lazy-loading');
            
            if (scriptUrl) {
                await this.loadScript(scriptUrl);
            }
            
            this.loadedModules.add(componentName);
            element.classList.remove('lazy-loading');
            element.classList.add('lazy-loaded');
            
            // Trigger custom event
            element.dispatchEvent(new CustomEvent('lazyLoaded', { 
                detail: { component: componentName } 
            }));
            
        } catch (error) {
            console.error('[LazyLoader] Failed to load component:', componentName, error);
            element.classList.remove('lazy-loading');
            element.classList.add('lazy-error');
        }
    },
    
    /**
     * Dynamically load a script
     */
    loadScript(url) {
        return new Promise((resolve, reject) => {
            // Check if already loaded
            if (document.querySelector(`script[src="${url}"]`)) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = url;
            script.async = true;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },
    
    /**
     * Dynamically load a stylesheet
     */
    loadStylesheet(url) {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`link[href="${url}"]`)) {
                resolve();
                return;
            }
            
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = url;
            link.onload = resolve;
            link.onerror = reject;
            document.head.appendChild(link);
        });
    },
    
    /**
     * Preload critical resources
     */
    preload(resources) {
        resources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource.url;
            link.as = resource.type || 'script';
            document.head.appendChild(link);
        });
    },
    
    /**
     * Defer non-critical scripts
     */
    deferScripts(scripts) {
        // Load after page is interactive
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.loadDeferredScripts(scripts);
            });
        } else {
            // Use requestIdleCallback if available
            if ('requestIdleCallback' in window) {
                requestIdleCallback(() => this.loadDeferredScripts(scripts));
            } else {
                setTimeout(() => this.loadDeferredScripts(scripts), 100);
            }
        }
    },
    
    loadDeferredScripts(scripts) {
        scripts.forEach(url => this.loadScript(url));
    }
};

// Auto-initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => LazyLoader.init());
} else {
    LazyLoader.init();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LazyLoader;
}

// Browser global
if (typeof window !== 'undefined') {
    window.LazyLoader = LazyLoader;
}
