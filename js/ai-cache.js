/**
 * AI Cache Manager
 * Caches AI responses to avoid redundant API calls
 * Supports batch requests for efficiency
 */

const AICache = {
    // In-memory cache
    cache: new Map(),
    
    // Cache TTL in minutes
    TTL_MINUTES: 30,
    
    // Batch queue
    batchQueue: [],
    batchTimeout: null,
    BATCH_DELAY_MS: 100, // Wait 100ms to collect batch
    
    // Storage key
    STORAGE_KEY: 'aiSummaryCache',
    
    /**
     * Initialize cache from localStorage
     */
    init() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                const data = JSON.parse(stored);
                const now = Date.now();
                
                // Restore non-expired entries
                Object.entries(data).forEach(([key, entry]) => {
                    if (entry.expiry > now) {
                        this.cache.set(key, entry);
                    }
                });
                
                console.log(`[AICache] Restored ${this.cache.size} cached entries`);
            }
        } catch (error) {
            console.warn('[AICache] Failed to restore cache:', error);
        }
    },
    
    /**
     * Generate cache key from shift data
     */
    generateKey(shiftData) {
        const keyData = {
            patient: shiftData.patient_name || shiftData.patient_id,
            date: shiftData.shift_date,
            staff: shiftData.staff_name || shiftData.staff_id,
            taskCount: (shiftData.tasks || []).length,
            completedCount: (shiftData.tasks || []).filter(t => t.status === 'completed').length
        };
        return btoa(JSON.stringify(keyData)).replace(/[^a-zA-Z0-9]/g, '');
    },
    
    /**
     * Get cached summary
     */
    get(shiftData) {
        const key = this.generateKey(shiftData);
        const entry = this.cache.get(key);
        
        if (entry && entry.expiry > Date.now()) {
            console.log('[AICache] Cache hit for:', key.substring(0, 20));
            return entry.data;
        }
        
        // Expired or not found
        if (entry) {
            this.cache.delete(key);
        }
        
        return null;
    },
    
    /**
     * Set cached summary
     */
    set(shiftData, summary) {
        const key = this.generateKey(shiftData);
        const entry = {
            data: summary,
            expiry: Date.now() + (this.TTL_MINUTES * 60 * 1000),
            cachedAt: Date.now()
        };
        
        this.cache.set(key, entry);
        this.persist();
        
        console.log('[AICache] Cached summary for:', key.substring(0, 20));
    },
    
    /**
     * Persist cache to localStorage
     */
    persist() {
        try {
            const data = {};
            this.cache.forEach((entry, key) => {
                data[key] = entry;
            });
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.warn('[AICache] Failed to persist cache:', error);
        }
    },
    
    /**
     * Clear cache
     */
    clear() {
        this.cache.clear();
        localStorage.removeItem(this.STORAGE_KEY);
        console.log('[AICache] Cache cleared');
    },
    
    /**
     * Get cache stats
     */
    getStats() {
        const now = Date.now();
        let active = 0;
        let expired = 0;
        
        this.cache.forEach(entry => {
            if (entry.expiry > now) {
                active++;
            } else {
                expired++;
            }
        });
        
        return { active, expired, total: this.cache.size };
    }
};

/**
 * Batch AI Request Manager
 * Collects multiple requests and sends them together
 */
const AIBatch = {
    // Pending requests
    queue: [],
    
    // Processing flag
    processing: false,
    
    // Batch timer
    timer: null,
    
    // Configuration
    config: {
        maxBatchSize: 5,
        batchDelayMs: 200,
        maxConcurrent: 2
    },
    
    /**
     * Add request to batch queue
     */
    add(shiftData) {
        return new Promise((resolve, reject) => {
            // Check cache first
            const cached = AICache.get(shiftData);
            if (cached) {
                resolve(cached);
                return;
            }
            
            // Add to queue
            this.queue.push({
                shiftData,
                resolve,
                reject,
                addedAt: Date.now()
            });
            
            // Start batch timer
            this.scheduleBatch();
        });
    },
    
    /**
     * Schedule batch processing
     */
    scheduleBatch() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
        
        // Process immediately if batch is full
        if (this.queue.length >= this.config.maxBatchSize) {
            this.processBatch();
            return;
        }
        
        // Wait for more requests
        this.timer = setTimeout(() => {
            this.processBatch();
        }, this.config.batchDelayMs);
    },
    
    /**
     * Process queued batch
     */
    async processBatch() {
        if (this.processing || this.queue.length === 0) return;
        
        this.processing = true;
        const batch = this.queue.splice(0, this.config.maxBatchSize);
        
        console.log(`[AIBatch] Processing batch of ${batch.length} requests`);
        
        try {
            // Send batch request
            const response = await fetch('/api/ai/shift-summary/batch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user': localStorage.getItem('loggedInUser') || '{}'
                },
                body: JSON.stringify({
                    shifts: batch.map(item => item.shiftData)
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const results = await response.json();
            
            // Process results
            if (results.summaries && Array.isArray(results.summaries)) {
                results.summaries.forEach((summary, index) => {
                    const item = batch[index];
                    if (item) {
                        if (summary.success) {
                            // Cache successful result
                            AICache.set(item.shiftData, summary);
                            item.resolve(summary);
                        } else {
                            item.reject(new Error(summary.error || 'Generation failed'));
                        }
                    }
                });
            }
            
        } catch (error) {
            console.error('[AIBatch] Batch request failed:', error);
            
            // Fall back to individual requests
            for (const item of batch) {
                try {
                    const result = await this.individualRequest(item.shiftData);
                    AICache.set(item.shiftData, result);
                    item.resolve(result);
                } catch (err) {
                    item.reject(err);
                }
            }
        } finally {
            this.processing = false;
            
            // Process remaining queue
            if (this.queue.length > 0) {
                this.scheduleBatch();
            }
        }
    },
    
    /**
     * Make individual request (fallback)
     */
    async individualRequest(shiftData) {
        const response = await fetch('/api/ai/shift-summary', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user': localStorage.getItem('loggedInUser') || '{}'
            },
            body: JSON.stringify({ shiftData })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        return response.json();
    }
};

/**
 * Optimized AI Summary Generator
 * Uses caching and batching for better performance
 */
const OptimizedAI = {
    /**
     * Generate shift summary with caching
     */
    async generateSummary(shiftData) {
        // Check cache
        const cached = AICache.get(shiftData);
        if (cached) {
            return { 
                ...cached, 
                fromCache: true 
            };
        }
        
        // Use batch queue
        return AIBatch.add(shiftData);
    },
    
    /**
     * Generate multiple summaries efficiently
     */
    async generateBatch(shiftsArray) {
        // Filter out cached entries
        const needsGeneration = [];
        const results = [];
        
        for (const shift of shiftsArray) {
            const cached = AICache.get(shift);
            if (cached) {
                results.push({ shift, summary: cached, fromCache: true });
            } else {
                needsGeneration.push(shift);
            }
        }
        
        // Generate non-cached summaries
        if (needsGeneration.length > 0) {
            const promises = needsGeneration.map(shift => 
                AIBatch.add(shift).then(summary => ({ shift, summary, fromCache: false }))
            );
            
            const generated = await Promise.allSettled(promises);
            generated.forEach(result => {
                if (result.status === 'fulfilled') {
                    results.push(result.value);
                }
            });
        }
        
        return results;
    },
    
    /**
     * Prefetch summaries for upcoming shifts
     */
    async prefetch(shiftsArray) {
        // Only prefetch if not already cached
        const uncached = shiftsArray.filter(shift => !AICache.get(shift));
        
        if (uncached.length > 0) {
            console.log(`[OptimizedAI] Prefetching ${uncached.length} summaries`);
            
            // Generate in background
            await this.generateBatch(uncached);
        }
    },
    
    /**
     * Clear cache
     */
    clearCache() {
        AICache.clear();
    },
    
    /**
     * Get cache statistics
     */
    getCacheStats() {
        return AICache.getStats();
    }
};

// Initialize cache on load
if (typeof document !== 'undefined') {
    AICache.init();
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AICache, AIBatch, OptimizedAI };
}

if (typeof window !== 'undefined') {
    window.AICache = AICache;
    window.AIBatch = AIBatch;
    window.OptimizedAI = OptimizedAI;
}
