/**
 * Service Worker - PWA Caching
 * Handles offline access, caching, and app-like behavior
 */

const CACHE_VERSION = 'v2';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const API_CACHE = `api-${CACHE_VERSION}`;

// Static assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/login.html',
    '/dashboard.html',
    '/manifest.json',
    '/dashboards/staff-dashboard.html',
    '/dashboards/supervisor-dashboard.html',
    '/dashboards/family-portal.html',
    '/dashboards/nurse-dashboard.html',
    '/dashboards/therapist-dashboard.html',
    '/dashboards/agency-owner-dashboard.html',
    '/dashboards/owner-dashboard.html',
    '/dashboards/schedule-manager.html',
    '/css/style.css',
    '/css/dashboard.css',
    '/css/professional.css',
    '/css/chat.css',
    '/css/mobile-optimizations.css',
    '/js/auth.js',
    '/js/data.js',
    '/js/notifications.js',
    '/js/lazy-loader.js',
    '/js/rbac.js',
    '/js/offline-sync.js',
    '/js/pagination.js',
    '/js/mobile-nav.js',
    '/js/mobile-utils.js',
    '/assets/logo.svg',
    '/assets/icons/icon-192.svg',
    '/assets/icons/icon-512.svg'
];

// API endpoints to cache
const CACHEABLE_APIS = [
    '/api/users',
    '/api/clients',
    '/api/schedules',
    '/api/branding'
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('[ServiceWorker] Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[ServiceWorker] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean old caches
self.addEventListener('activate', event => {
    console.log('[ServiceWorker] Activating...');
    
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames
                    .filter(name => name !== STATIC_CACHE && name !== API_CACHE)
                    .map(name => {
                        console.log('[ServiceWorker] Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }
    
    // Skip WebSocket connections
    if (url.protocol === 'ws:' || url.protocol === 'wss:') {
        return;
    }
    
    // Handle API requests
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(handleAPIRequest(event.request));
        return;
    }
    
    // Handle static assets
    event.respondWith(handleStaticRequest(event.request));
});

/**
 * Handle static asset requests
 * Strategy: Cache First, then Network
 */
async function handleStaticRequest(request) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        // Return cached and update in background
        updateCache(request);
        return cachedResponse;
    }
    
    // Not in cache, fetch from network
    try {
        const response = await fetch(request);
        
        // Cache successful responses
        if (response.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        console.warn('[ServiceWorker] Network failed for:', request.url);
        // Return offline page if available
        return caches.match('/offline.html');
    }
}

/**
 * Handle API requests
 * Strategy: Network First, Cache Fallback for GETs
 */
async function handleAPIRequest(request) {
    const url = new URL(request.url);
    const isCacheable = CACHEABLE_APIS.some(api => url.pathname.startsWith(api));
    
    try {
        const response = await fetch(request);
        
        // Cache successful GET responses for cacheable APIs
        if (response.ok && isCacheable) {
            const cache = await caches.open(API_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        // Network failed, try cache
        if (isCacheable) {
            const cachedResponse = await caches.match(request);
            if (cachedResponse) {
                console.log('[ServiceWorker] Serving cached API:', request.url);
                return cachedResponse;
            }
        }
        
        // Return error response
        return new Response(
            JSON.stringify({ error: 'Network unavailable', offline: true }),
            { 
                status: 503,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}

/**
 * Update cache in background
 */
async function updateCache(request) {
    try {
        const response = await fetch(request);
        if (response.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, response);
        }
    } catch (error) {
        // Silent fail for background updates
    }
}

// Message handler for cache control
self.addEventListener('message', event => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
    
    if (event.data === 'clearCache') {
        caches.keys().then(names => {
            names.forEach(name => caches.delete(name));
        });
    }
});
