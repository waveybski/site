/*
    tenant-isolation.js
    Multi-Tenant Data Isolation Module
    
    SECURITY FEATURES:
    - Each agency's data is isolated by agency_id
    - Cross-tenant access is blocked
    - Data queries are automatically scoped
    - Audit logging for access attempts
    
    USAGE:
    - All data access should go through TenantManager
    - Never query data without tenant context
*/

(function() {
    'use strict';

    const isNode = typeof window === 'undefined';

    /**
     * Tenant Isolation Manager
     */
    const TenantManager = {
        _currentTenantId: null,
        _currentUser: null,

        /**
         * Set the current tenant context
         * @param {number|string} agencyId 
         * @param {Object} user - Current logged in user
         */
        setContext(agencyId, user) {
            this._currentTenantId = agencyId;
            this._currentUser = user;
            console.log(`[Tenant] Context set: Agency ${agencyId}, User: ${user?.username || 'unknown'}`);
        },

        /**
         * Get current tenant ID
         * @returns {number|string|null}
         */
        getCurrentTenantId() {
            return this._currentTenantId;
        },

        /**
         * Get current user
         * @returns {Object|null}
         */
        getCurrentUser() {
            return this._currentUser;
        },

        /**
         * Clear tenant context (on logout)
         */
        clearContext() {
            this._currentTenantId = null;
            this._currentUser = null;
            console.log('[Tenant] Context cleared');
        },

        /**
         * Check if user has access to an agency
         * @param {number|string} agencyId 
         * @returns {boolean}
         */
        hasAccess(agencyId) {
            // Platform owners can access all agencies
            if (this._currentUser?.role === 'owner') {
                return true;
            }

            // All other roles can only access their own agency
            return String(this._currentTenantId) === String(agencyId);
        },

        /**
         * Filter array to only include current tenant's data
         * @param {Array} data - Array of records
         * @param {string} agencyField - Field name containing agency ID
         * @returns {Array}
         */
        filterByTenant(data, agencyField = 'agency_id') {
            if (!Array.isArray(data)) return [];
            
            // Platform owners see all
            if (this._currentUser?.role === 'owner') {
                return data;
            }

            if (!this._currentTenantId) {
                console.warn('[Tenant] No tenant context set, returning empty array');
                return [];
            }

            return data.filter(item => 
                String(item[agencyField]) === String(this._currentTenantId)
            );
        },

        /**
         * Add tenant ID to a new record
         * @param {Object} record 
         * @param {string} agencyField - Field name for agency ID
         * @returns {Object}
         */
        addTenantId(record, agencyField = 'agency_id') {
            if (!this._currentTenantId) {
                throw new Error('Cannot create record without tenant context');
            }

            return {
                ...record,
                [agencyField]: this._currentTenantId
            };
        },

        /**
         * Validate record belongs to current tenant
         * @param {Object} record 
         * @param {string} agencyField 
         * @returns {boolean}
         */
        validateOwnership(record, agencyField = 'agency_id') {
            if (!record) return false;

            // Platform owners can access all
            if (this._currentUser?.role === 'owner') {
                return true;
            }

            return String(record[agencyField]) === String(this._currentTenantId);
        },

        /**
         * Create a tenant-scoped data accessor
         * @param {string} storageKey - localStorage key
         * @returns {Object} - Accessor with CRUD operations
         */
        createScopedAccessor(storageKey) {
            const self = this;

            return {
                getAll() {
                    const raw = localStorage.getItem(storageKey);
                    if (!raw) return [];
                    
                    try {
                        const data = JSON.parse(raw);
                        return self.filterByTenant(Array.isArray(data) ? data : []);
                    } catch (e) {
                        console.error(`[Tenant] Failed to parse ${storageKey}:`, e);
                        return [];
                    }
                },

                getById(id) {
                    const all = this.getAll();
                    const record = all.find(item => item.id == id);
                    
                    if (record && !self.validateOwnership(record)) {
                        console.warn(`[Tenant] Access denied to record ${id} in ${storageKey}`);
                        return null;
                    }
                    
                    return record || null;
                },

                create(record) {
                    const raw = localStorage.getItem(storageKey);
                    const all = raw ? JSON.parse(raw) : [];
                    
                    const newRecord = self.addTenantId({
                        ...record,
                        id: record.id || Date.now(),
                        createdAt: new Date().toISOString(),
                        createdBy: self._currentUser?.id
                    });
                    
                    all.push(newRecord);
                    localStorage.setItem(storageKey, JSON.stringify(all));
                    
                    return newRecord;
                },

                update(id, updates) {
                    const raw = localStorage.getItem(storageKey);
                    if (!raw) return null;
                    
                    const all = JSON.parse(raw);
                    const index = all.findIndex(item => item.id == id);
                    
                    if (index === -1) return null;
                    
                    if (!self.validateOwnership(all[index])) {
                        console.warn(`[Tenant] Update denied for record ${id} in ${storageKey}`);
                        return null;
                    }
                    
                    all[index] = {
                        ...all[index],
                        ...updates,
                        updatedAt: new Date().toISOString(),
                        updatedBy: self._currentUser?.id
                    };
                    
                    localStorage.setItem(storageKey, JSON.stringify(all));
                    return all[index];
                },

                delete(id) {
                    const raw = localStorage.getItem(storageKey);
                    if (!raw) return false;
                    
                    const all = JSON.parse(raw);
                    const record = all.find(item => item.id == id);
                    
                    if (!record) return false;
                    
                    if (!self.validateOwnership(record)) {
                        console.warn(`[Tenant] Delete denied for record ${id} in ${storageKey}`);
                        return false;
                    }
                    
                    const filtered = all.filter(item => item.id != id);
                    localStorage.setItem(storageKey, JSON.stringify(filtered));
                    
                    return true;
                }
            };
        }
    };

    /**
     * Security audit for tenant access
     */
    const TenantAudit = {
        STORAGE_KEY: 'tenantAccessLog',

        /**
         * Log an access attempt
         * @param {string} action - Action type (read, write, delete)
         * @param {string} resource - Resource accessed
         * @param {boolean} allowed - Whether access was allowed
         * @param {Object} details - Additional details
         */
        log(action, resource, allowed, details = {}) {
            const entry = {
                timestamp: new Date().toISOString(),
                action: action,
                resource: resource,
                allowed: allowed,
                tenantId: TenantManager.getCurrentTenantId(),
                userId: TenantManager.getCurrentUser()?.id,
                username: TenantManager.getCurrentUser()?.username,
                ...details
            };

            // Log to console
            if (!allowed) {
                console.warn('[TenantAudit] ACCESS DENIED:', entry);
            }

            // Store in localStorage (limited to last 100 entries)
            try {
                const raw = localStorage.getItem(this.STORAGE_KEY);
                const logs = raw ? JSON.parse(raw) : [];
                logs.unshift(entry);
                
                // Keep only last 100
                if (logs.length > 100) {
                    logs.length = 100;
                }
                
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(logs));
            } catch (e) {
                console.error('[TenantAudit] Failed to store log:', e);
            }
        },

        /**
         * Get recent access logs
         * @param {number} limit 
         * @returns {Array}
         */
        getRecentLogs(limit = 50) {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return [];
            
            try {
                const logs = JSON.parse(raw);
                return logs.slice(0, limit);
            } catch (e) {
                return [];
            }
        },

        /**
         * Get access denied events
         * @returns {Array}
         */
        getDeniedAccess() {
            return this.getRecentLogs(100).filter(log => !log.allowed);
        },

        /**
         * Clear old logs
         */
        clearOldLogs() {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return;
            
            try {
                const logs = JSON.parse(raw);
                const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                
                const filtered = logs.filter(log => 
                    new Date(log.timestamp) > oneDayAgo
                );
                
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
            } catch (e) {
                console.error('[TenantAudit] Failed to clear logs:', e);
            }
        }
    };

    /**
     * Initialize tenant context from logged in user
     */
    function initializeTenantFromSession() {
        const raw = localStorage.getItem('loggedInUser');
        if (!raw) return false;
        
        try {
            const user = JSON.parse(raw);
            if (user && user.agency_id) {
                TenantManager.setContext(user.agency_id, user);
                return true;
            }
        } catch (e) {
            console.error('[Tenant] Failed to initialize from session:', e);
        }
        
        return false;
    }

    // Auto-initialize if user is logged in
    if (!isNode) {
        initializeTenantFromSession();
    }

    // Export
    if (isNode) {
        module.exports = { TenantManager, TenantAudit, initializeTenantFromSession };
    } else {
        window.TenantManager = TenantManager;
        window.TenantAudit = TenantAudit;
        window.initializeTenantFromSession = initializeTenantFromSession;
    }

})();
