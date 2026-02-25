/**
 * Pagination Utility
 * Efficient data pagination for tables and lists
 */

const Paginator = {
    /**
     * Create a paginated view
     * @param {Array} data - Full dataset
     * @param {Object} options - Pagination options
     * @returns {Object} Paginated result
     */
    paginate(data, options = {}) {
        const {
            page = 1,
            pageSize = 25,
            sortBy = null,
            sortOrder = 'asc',
            filters = {}
        } = options;
        
        let filtered = [...data];
        
        // Apply filters
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                filtered = filtered.filter(item => {
                    const itemValue = String(item[key] || '').toLowerCase();
                    const filterValue = String(value).toLowerCase();
                    return itemValue.includes(filterValue);
                });
            }
        });
        
        // Apply sorting
        if (sortBy) {
            filtered.sort((a, b) => {
                const aVal = a[sortBy] ?? '';
                const bVal = b[sortBy] ?? '';
                
                let comparison = 0;
                if (typeof aVal === 'number' && typeof bVal === 'number') {
                    comparison = aVal - bVal;
                } else {
                    comparison = String(aVal).localeCompare(String(bVal));
                }
                
                return sortOrder === 'desc' ? -comparison : comparison;
            });
        }
        
        // Calculate pagination
        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / pageSize);
        const currentPage = Math.min(Math.max(1, page), totalPages || 1);
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalItems);
        
        return {
            items: filtered.slice(startIndex, endIndex),
            pagination: {
                currentPage,
                pageSize,
                totalItems,
                totalPages,
                hasNext: currentPage < totalPages,
                hasPrev: currentPage > 1,
                startIndex: startIndex + 1,
                endIndex
            }
        };
    },
    
    /**
     * Render pagination controls
     * @param {Object} pagination - Pagination info from paginate()
     * @param {Function} onPageChange - Callback for page change
     * @returns {string} HTML for pagination controls
     */
    renderControls(pagination, containerId) {
        const { currentPage, totalPages, totalItems, startIndex, endIndex } = pagination;
        
        if (totalPages <= 1) {
            return `<div class="pagination-info">Showing all ${totalItems} items</div>`;
        }
        
        // Generate page numbers
        const pageNumbers = this.getPageNumbers(currentPage, totalPages);
        
        return `
            <div class="pagination-container" data-container="${containerId}">
                <div class="pagination-info">
                    Showing ${startIndex}–${endIndex} of ${totalItems}
                </div>
                <div class="pagination-controls">
                    <button class="pagination-btn" data-page="1" ${currentPage === 1 ? 'disabled' : ''}>
                        ⟨⟨
                    </button>
                    <button class="pagination-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
                        ⟨
                    </button>
                    
                    ${pageNumbers.map(num => 
                        num === '...' 
                            ? '<span class="pagination-ellipsis">...</span>'
                            : `<button class="pagination-btn ${num === currentPage ? 'active' : ''}" data-page="${num}">${num}</button>`
                    ).join('')}
                    
                    <button class="pagination-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
                        ⟩
                    </button>
                    <button class="pagination-btn" data-page="${totalPages}" ${currentPage === totalPages ? 'disabled' : ''}>
                        ⟩⟩
                    </button>
                </div>
                <div class="pagination-size">
                    <select class="page-size-select">
                        <option value="10" ${pagination.pageSize === 10 ? 'selected' : ''}>10</option>
                        <option value="25" ${pagination.pageSize === 25 ? 'selected' : ''}>25</option>
                        <option value="50" ${pagination.pageSize === 50 ? 'selected' : ''}>50</option>
                        <option value="100" ${pagination.pageSize === 100 ? 'selected' : ''}>100</option>
                    </select>
                    per page
                </div>
            </div>
        `;
    },
    
    /**
     * Get array of page numbers to display
     */
    getPageNumbers(current, total) {
        const pages = [];
        const maxVisible = 5;
        
        if (total <= maxVisible + 2) {
            // Show all pages
            for (let i = 1; i <= total; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);
            
            // Calculate range around current
            let start = Math.max(2, current - 1);
            let end = Math.min(total - 1, current + 1);
            
            // Adjust if at edges
            if (current <= 3) {
                end = Math.min(total - 1, maxVisible);
            } else if (current >= total - 2) {
                start = Math.max(2, total - maxVisible + 1);
            }
            
            // Add ellipsis before range
            if (start > 2) {
                pages.push('...');
            }
            
            // Add range
            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
            
            // Add ellipsis after range
            if (end < total - 1) {
                pages.push('...');
            }
            
            // Always show last page
            pages.push(total);
        }
        
        return pages;
    },
    
    /**
     * Create a paginated table manager
     */
    createTableManager(tableId, data, renderRow, options = {}) {
        let currentOptions = {
            page: 1,
            pageSize: options.pageSize || 25,
            sortBy: options.sortBy || null,
            sortOrder: options.sortOrder || 'asc',
            filters: {}
        };
        
        const render = () => {
            const result = this.paginate(data, currentOptions);
            const tbody = document.querySelector(`#${tableId} tbody`);
            const paginationContainer = document.querySelector(`#${tableId}-pagination`);
            
            if (tbody) {
                if (result.items.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="100" style="text-align: center; padding: 20px; color: #999;">No data found</td></tr>`;
                } else {
                    tbody.innerHTML = result.items.map(renderRow).join('');
                }
            }
            
            if (paginationContainer) {
                paginationContainer.innerHTML = this.renderControls(result.pagination, tableId);
                this.attachEvents(paginationContainer, currentOptions, render);
            }
        };
        
        return {
            render,
            setPage: (page) => { currentOptions.page = page; render(); },
            setPageSize: (size) => { currentOptions.pageSize = size; currentOptions.page = 1; render(); },
            setSort: (field, order) => { currentOptions.sortBy = field; currentOptions.sortOrder = order; render(); },
            setFilter: (key, value) => { currentOptions.filters[key] = value; currentOptions.page = 1; render(); },
            clearFilters: () => { currentOptions.filters = {}; currentOptions.page = 1; render(); },
            refresh: render
        };
    },
    
    /**
     * Attach pagination event handlers
     */
    attachEvents(container, options, renderCallback) {
        // Page button clicks
        container.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (!isNaN(page)) {
                    options.page = page;
                    renderCallback();
                }
            });
        });
        
        // Page size change
        const sizeSelect = container.querySelector('.page-size-select');
        if (sizeSelect) {
            sizeSelect.addEventListener('change', () => {
                options.pageSize = parseInt(sizeSelect.value);
                options.page = 1;
                renderCallback();
            });
        }
    }
};

// Pagination CSS (injected once)
if (typeof document !== 'undefined' && !document.querySelector('#pagination-styles')) {
    const style = document.createElement('style');
    style.id = 'pagination-styles';
    style.textContent = `
        .pagination-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px 0;
            flex-wrap: wrap;
            gap: 10px;
        }
        .pagination-info {
            color: #666;
            font-size: 14px;
        }
        .pagination-controls {
            display: flex;
            gap: 5px;
        }
        .pagination-btn {
            padding: 6px 12px;
            border: 1px solid #ddd;
            background: white;
            cursor: pointer;
            border-radius: 4px;
            font-size: 14px;
            min-width: 36px;
            transition: all 0.2s;
        }
        .pagination-btn:hover:not(:disabled) {
            background: #f0f0f0;
            border-color: #1F5B8C;
        }
        .pagination-btn.active {
            background: #1F5B8C;
            color: white;
            border-color: #1F5B8C;
        }
        .pagination-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        .pagination-ellipsis {
            padding: 6px 8px;
            color: #999;
        }
        .pagination-size {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            color: #666;
        }
        .page-size-select {
            padding: 5px 10px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        @media (max-width: 768px) {
            .pagination-container {
                flex-direction: column;
            }
        }
    `;
    document.head.appendChild(style);
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Paginator;
}

if (typeof window !== 'undefined') {
    window.Paginator = Paginator;
}
