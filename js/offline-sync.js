/**
 * Offline Sync Module
 * Stores data locally and syncs when connection restored
 */

const OfflineSync = {
    // Database name
    DB_NAME: 'legacyHomeCareOffline',
    DB_VERSION: 1,
    
    // Stores
    STORES: {
        PENDING_ACTIONS: 'pendingActions',
        CACHED_DATA: 'cachedData',
        VISIT_LOGS: 'visitLogs'
    },
    
    // IndexedDB instance
    db: null,
    
    // Online status
    isOnline: navigator.onLine,
    
    // Sync in progress flag
    syncing: false,
    
    /**
     * Initialize offline sync
     */
    async init() {
        // Set up online/offline listeners
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Open IndexedDB
        try {
            this.db = await this.openDatabase();
            console.log('[OfflineSync] Initialized');
            
            // Sync any pending actions if online
            if (this.isOnline) {
                this.syncPendingActions();
            }
        } catch (error) {
            console.error('[OfflineSync] Init failed:', error);
        }
    },
    
    /**
     * Open IndexedDB database
     */
    openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Pending actions store
                if (!db.objectStoreNames.contains(this.STORES.PENDING_ACTIONS)) {
                    const store = db.createObjectStore(this.STORES.PENDING_ACTIONS, { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    store.createIndex('timestamp', 'timestamp');
                    store.createIndex('type', 'type');
                }
                
                // Cached data store
                if (!db.objectStoreNames.contains(this.STORES.CACHED_DATA)) {
                    const store = db.createObjectStore(this.STORES.CACHED_DATA, { 
                        keyPath: 'key' 
                    });
                    store.createIndex('expiry', 'expiry');
                }
                
                // Visit logs store (for offline logging)
                if (!db.objectStoreNames.contains(this.STORES.VISIT_LOGS)) {
                    const store = db.createObjectStore(this.STORES.VISIT_LOGS, { 
                        keyPath: 'localId', 
                        autoIncrement: true 
                    });
                    store.createIndex('synced', 'synced');
                    store.createIndex('date', 'date');
                }
            };
        });
    },
    
    /**
     * Handle coming online
     */
    async handleOnline() {
        console.log('[OfflineSync] Connection restored');
        this.isOnline = true;
        
        // Show notification
        this.notify('Connection restored. Syncing data...');
        
        // Sync pending actions
        await this.syncPendingActions();
    },
    
    /**
     * Handle going offline
     */
    handleOffline() {
        console.log('[OfflineSync] Connection lost');
        this.isOnline = false;
        
        // Show notification
        this.notify('You are offline. Data will sync when connection is restored.', 'warning');
    },
    
    /**
     * Queue an action for later sync
     */
    async queueAction(type, endpoint, data) {
        const action = {
            type,
            endpoint,
            data,
            timestamp: Date.now(),
            retries: 0
        };
        
        const transaction = this.db.transaction(this.STORES.PENDING_ACTIONS, 'readwrite');
        const store = transaction.objectStore(this.STORES.PENDING_ACTIONS);
        
        return new Promise((resolve, reject) => {
            const request = store.add(action);
            request.onsuccess = () => {
                console.log('[OfflineSync] Action queued:', type);
                resolve(request.result);
            };
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Sync all pending actions
     */
    async syncPendingActions() {
        if (this.syncing || !this.isOnline) return;
        
        this.syncing = true;
        
        try {
            const actions = await this.getPendingActions();
            console.log(`[OfflineSync] Syncing ${actions.length} pending actions`);
            
            for (const action of actions) {
                try {
                    await this.executeAction(action);
                    await this.removeAction(action.id);
                } catch (error) {
                    console.error('[OfflineSync] Action failed:', action.id, error);
                    
                    // Increment retry count
                    action.retries++;
                    if (action.retries < 3) {
                        await this.updateAction(action);
                    } else {
                        // Too many retries, remove and log error
                        await this.removeAction(action.id);
                        console.error('[OfflineSync] Max retries reached for action:', action.id);
                    }
                }
            }
            
            console.log('[OfflineSync] Sync complete');
            this.notify('Data synced successfully!', 'success');
            
        } catch (error) {
            console.error('[OfflineSync] Sync failed:', error);
        } finally {
            this.syncing = false;
        }
    },
    
    /**
     * Get all pending actions
     */
    async getPendingActions() {
        const transaction = this.db.transaction(this.STORES.PENDING_ACTIONS, 'readonly');
        const store = transaction.objectStore(this.STORES.PENDING_ACTIONS);
        
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Execute a queued action
     */
    async executeAction(action) {
        const response = await fetch(action.endpoint, {
            method: action.type,
            headers: {
                'Content-Type': 'application/json',
                'x-user': localStorage.getItem('loggedInUser') || '{}'
            },
            body: JSON.stringify(action.data)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        return response.json();
    },
    
    /**
     * Remove an action from pending queue
     */
    async removeAction(id) {
        const transaction = this.db.transaction(this.STORES.PENDING_ACTIONS, 'readwrite');
        const store = transaction.objectStore(this.STORES.PENDING_ACTIONS);
        
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Update an action in pending queue
     */
    async updateAction(action) {
        const transaction = this.db.transaction(this.STORES.PENDING_ACTIONS, 'readwrite');
        const store = transaction.objectStore(this.STORES.PENDING_ACTIONS);
        
        return new Promise((resolve, reject) => {
            const request = store.put(action);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Save a visit log offline
     */
    async saveVisitLogOffline(logData) {
        const log = {
            ...logData,
            synced: false,
            createdAt: Date.now()
        };
        
        const transaction = this.db.transaction(this.STORES.VISIT_LOGS, 'readwrite');
        const store = transaction.objectStore(this.STORES.VISIT_LOGS);
        
        return new Promise((resolve, reject) => {
            const request = store.add(log);
            request.onsuccess = () => {
                console.log('[OfflineSync] Visit log saved offline');
                
                // Queue for sync
                this.queueAction('POST', '/api/visit-log', log);
                
                resolve(request.result);
            };
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Cache data with expiry
     */
    async cacheData(key, data, ttlMinutes = 30) {
        const cacheEntry = {
            key,
            data,
            expiry: Date.now() + (ttlMinutes * 60 * 1000),
            cachedAt: Date.now()
        };
        
        const transaction = this.db.transaction(this.STORES.CACHED_DATA, 'readwrite');
        const store = transaction.objectStore(this.STORES.CACHED_DATA);
        
        return new Promise((resolve, reject) => {
            const request = store.put(cacheEntry);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Get cached data
     */
    async getCachedData(key) {
        const transaction = this.db.transaction(this.STORES.CACHED_DATA, 'readonly');
        const store = transaction.objectStore(this.STORES.CACHED_DATA);
        
        return new Promise((resolve, reject) => {
            const request = store.get(key);
            request.onsuccess = () => {
                const result = request.result;
                
                // Check if expired
                if (result && result.expiry > Date.now()) {
                    resolve(result.data);
                } else {
                    resolve(null);
                }
            };
            request.onerror = () => reject(request.error);
        });
    },
    
    /**
     * Clear expired cache entries
     */
    async clearExpiredCache() {
        const transaction = this.db.transaction(this.STORES.CACHED_DATA, 'readwrite');
        const store = transaction.objectStore(this.STORES.CACHED_DATA);
        const index = store.index('expiry');
        const now = Date.now();
        
        const range = IDBKeyRange.upperBound(now);
        const request = index.openCursor(range);
        
        request.onsuccess = (event) => {
            const cursor = event.target.result;
            if (cursor) {
                store.delete(cursor.primaryKey);
                cursor.continue();
            }
        };
    },
    
    /**
     * Show notification
     */
    notify(message, type = 'info') {
        // Try using the app's notification system
        if (typeof showToast === 'function') {
            showToast(message, type);
        } else if (window.NotificationManager) {
            window.NotificationManager.show(message, type);
        } else {
            console.log(`[OfflineSync] ${type}: ${message}`);
        }
    }
};

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => OfflineSync.init());
} else {
    OfflineSync.init();
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OfflineSync;
}

if (typeof window !== 'undefined') {
    window.OfflineSync = OfflineSync;
}
