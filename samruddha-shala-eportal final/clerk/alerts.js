// Clerk Alerts JavaScript
let allAlerts = [];
let filteredAlerts = [];
let currentPage = 1;
let currentSort = 'date';
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadAlerts();
    await loadMaterialFilter();
    applyFilters();
});

async function loadComponents() {
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'clerk';
    
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    await loadComponent('navbar', 'navbar-container');
    await loadComponent('footer', 'footer-container');
    
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadAlerts() {
    // Mock alerts data
    allAlerts = getMockAlerts();
    updateStats();
}

function getMockAlerts() {
    return [
        {
            id: 'ALT001',
            type: 'warning',
            category: 'low_stock',
            title: 'Low Stock Alert - Cement',
            message: 'Cement stock is below minimum level. Current stock: 45 bags, Minimum required: 50 bags.',
            materialId: 1,
            materialName: 'Cement',
            currentStock: 45,
            minLevel: 50,
            unit: 'bags',
            status: 'active',
            read: false,
            createdAt: '2024-01-28T10:30:00',
            actionLink: 'inventory.html?material=1',
            actionText: 'Update Stock'
        },
        {
            id: 'ALT002',
            type: 'critical',
            category: 'out_of_stock',
            title: 'Out of Stock - Tiles',
            message: 'Tiles are completely out of stock. Current stock: 0 sq ft. Required for ongoing work.',
            materialId: 5,
            materialName: 'Tiles',
            currentStock: 0,
            minLevel: 100,
            unit: 'sq ft',
            status: 'active',
            read: false,
            createdAt: '2024-01-27T14:15:00',
            actionLink: 'inventory.html?material=5',
            actionText: 'Order Now'
        },
        {
            id: 'ALT003',
            type: 'warning',
            category: 'low_stock',
            title: 'Low Stock Alert - Steel',
            message: 'Steel stock is below minimum level. Current stock: 180 kg, Minimum required: 200 kg.',
            materialId: 2,
            materialName: 'Steel',
            currentStock: 180,
            minLevel: 200,
            unit: 'kg',
            status: 'active',
            read: true,
            createdAt: '2024-01-26T09:45:00',
            actionLink: 'inventory.html?material=2',
            actionText: 'Update Stock'
        },
        {
            id: 'ALT004',
            type: 'info',
            category: 'consumption',
            title: 'High Consumption Alert',
            message: 'Paint consumption increased by 50% this month. Consider reviewing usage.',
            materialId: 3,
            materialName: 'Paint',
            consumptionRate: '+50%',
            status: 'active',
            read: true,
            createdAt: '2024-01-25T11:20:00',
            actionLink: 'reports.html?material=3',
            actionText: 'View Report'
        },
        {
            id: 'ALT005',
            type: 'info',
            category: 'procurement',
            title: 'Procurement Reminder',
            message: 'Time to reorder cement based on consumption pattern. Last order was 45 days ago.',
            materialId: 1,
            materialName: 'Cement',
            lastOrderDate: '2024-12-15',
            status: 'active',
            read: false,
            createdAt: '2024-01-24T16:30:00',
            actionLink: '#',
            actionText: 'Create Request'
        },
        {
            id: 'ALT006',
            type: 'critical',
            category: 'out_of_stock',
            title: 'Out of Stock - Sanitary Ware',
            message: 'Sanitary ware is completely out of stock. Required for ongoing toilet renovation work.',
            materialId: 7,
            materialName: 'Sanitary Ware',
            currentStock: 0,
            minLevel: 5,
            unit: 'sets',
            status: 'active',
            read: false,
            createdAt: '2024-01-23T10:00:00',
            actionLink: 'inventory.html?material=7',
            actionText: 'Order Now'
        },
        {
            id: 'ALT007',
            type: 'warning',
            category: 'low_stock',
            title: 'Low Stock Alert - Pipes',
            message: 'Pipes stock is below minimum level. Current stock: 30 meters, Minimum required: 50 meters.',
            materialId: 6,
            materialName: 'Pipes',
            currentStock: 30,
            minLevel: 50,
            unit: 'meters',
            status: 'resolved',
            read: true,
            createdAt: '2024-01-22T09:30:00',
            resolvedAt: '2024-01-25T14:00:00',
            actionLink: 'inventory.html?material=6',
            actionText: 'Update Stock'
        },
        {
            id: 'ALT008',
            type: 'info',
            category: 'procurement',
            title: 'Procurement Reminder',
            message: 'Regular order for paint is due. Consider placing order this week.',
            materialId: 3,
            materialName: 'Paint',
            status: 'active',
            read: true,
            createdAt: '2024-01-21T14:00:00',
            actionLink: '#',
            actionText: 'Create Request'
        }
    ];
}

function updateStats() {
    const total = allAlerts.length;
    const critical = allAlerts.filter(a => a.type === 'critical').length;
    const warning = allAlerts.filter(a => a.type === 'warning').length;
    const info = allAlerts.filter(a => a.type === 'info').length;
    
    document.getElementById('totalAlerts').textContent = total;
    document.getElementById('criticalAlerts').textContent = critical;
    document.getElementById('warningAlerts').textContent = warning;
    document.getElementById('infoAlerts').textContent = info;
}

async function loadMaterialFilter() {
    const materials = getUniqueMaterials();
    const materialSelect = document.getElementById('filterMaterial');
    materialSelect.innerHTML = '<option value="all">All Materials</option>' + 
        materials.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
}

function getUniqueMaterials() {
    const materialsMap = new Map();
    allAlerts.forEach(alert => {
        if (alert.materialId && !materialsMap.has(alert.materialId)) {
            materialsMap.set(alert.materialId, { id: alert.materialId, name: alert.materialName });
        }
    });
    return Array.from(materialsMap.values());
}

function applyFilters() {
    const type = document.getElementById('filterType').value;
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    const material = document.getElementById('filterMaterial').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredAlerts = [...allAlerts];
    
    // Type filter
    if (type !== 'all') {
        filteredAlerts = filteredAlerts.filter(a => a.type === type);
    }
    
    // Category filter
    if (category !== 'all') {
        filteredAlerts = filteredAlerts.filter(a => a.category === category);
    }
    
    // Status filter
    if (status !== 'all') {
        if (status === 'active') {
            filteredAlerts = filteredAlerts.filter(a => a.status === 'active');
        } else if (status === 'read') {
            filteredAlerts = filteredAlerts.filter(a => a.read === true);
        } else if (status === 'resolved') {
            filteredAlerts = filteredAlerts.filter(a => a.status === 'resolved');
        }
    }
    
    // Material filter
    if (material !== 'all') {
        filteredAlerts = filteredAlerts.filter(a => a.materialId == material);
    }
    
    // Search filter
    if (searchTerm) {
        filteredAlerts = filteredAlerts.filter(a => 
            a.title.toLowerCase().includes(searchTerm) ||
            a.message.toLowerCase().includes(searchTerm) ||
            (a.materialName && a.materialName.toLowerCase().includes(searchTerm))
        );
    }
    
    // Sort
    sortAlertsData(currentSort);
    
    // Render
    currentPage = 1;
    renderAlerts();
}

function sortAlerts(sortBy) {
    currentSort = sortBy;
    sortAlertsData(sortBy);
    renderAlerts();
    
    // Update button states
    const sortDateBtn = document.querySelector('button[onclick="sortAlerts(\'date\')"]');
    const sortPriorityBtn = document.querySelector('button[onclick="sortAlerts(\'priority\')"]');
    
    if (sortBy === 'date') {
        sortDateBtn.classList.add('active');
        sortPriorityBtn.classList.remove('active');
    } else {
        sortPriorityBtn.classList.add('active');
        sortDateBtn.classList.remove('active');
    }
}

function sortAlertsData(sortBy) {
    if (sortBy === 'date') {
        filteredAlerts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'priority') {
        const priorityOrder = { critical: 1, warning: 2, info: 3 };
        filteredAlerts.sort((a, b) => priorityOrder[a.type] - priorityOrder[b.type]);
    }
}

function renderAlerts() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageAlerts = filteredAlerts.slice(startIndex, endIndex);
    const container = document.getElementById('alertsList');
    
    if (pageAlerts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-bell-slash fa-4x text-muted mb-3"></i>
                <h5 class="text-muted">No alerts found</h5>
                <p class="text-muted">All inventory levels are normal.</p>
            </div>
        `;
        renderPagination(0);
        return;
    }
    
    container.innerHTML = pageAlerts.map(alert => `
        <div class="alert-item ${alert.type} ${!alert.read ? 'unread' : ''}" onclick="viewAlertDetails('${alert.id}')">
            <div class="alert-icon ${alert.type}">
                <i class="${getAlertIcon(alert.type)}"></i>
            </div>
            <div class="alert-content">
                <div class="alert-title">
                    <strong>${escapeHtml(alert.title)}</strong>
                    <span class="category-badge category-${alert.category}">${getCategoryName(alert.category)}</span>
                </div>
                <div class="alert-message">${escapeHtml(alert.message)}</div>
                <div class="alert-meta">
                    <span><i class="fas fa-box"></i> ${alert.materialName}</span>
                    <span><i class="far fa-clock"></i> ${formatTimeAgo(alert.createdAt)}</span>
                    ${alert.currentStock !== undefined ? `<span><i class="fas fa-chart-line"></i> Stock: ${alert.currentStock} ${alert.unit}</span>` : ''}
                </div>
            </div>
            <div class="alert-actions" onclick="event.stopPropagation()">
                ${!alert.read ? `
                    <button class="btn btn-sm btn-outline-secondary" onclick="markAsRead('${alert.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
                ${alert.status === 'active' ? `
                    <button class="btn btn-sm btn-outline-primary" onclick="takeAction('${alert.id}')">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-outline-primary" onclick="viewAlertDetails('${alert.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    renderPagination(filteredAlerts.length);
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination').querySelector('.pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">Previous</a>
        </li>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `
                <li class="page-item ${currentPage === i ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    html += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">Next</a>
        </li>
    `;
    
    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    renderAlerts();
}

function viewAlertDetails(alertId) {
    const alert = allAlerts.find(a => a.id === alertId);
    if (!alert) return;
    
    // Mark as read if not already
    if (!alert.read) {
        markAsRead(alertId);
    }
    
    const modalContent = document.getElementById('alertDetailsContent');
    const modalFooter = document.getElementById('alertModalFooter');
    
    const stockPercentage = alert.minLevel ? Math.min(100, (alert.currentStock / alert.minLevel * 100)) : 0;
    
    modalContent.innerHTML = `
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Alert Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Alert ID:</div>
                        <div class="info-value"><strong>${alert.id}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Type:</div>
                        <div class="info-value">
                            <span class="badge bg-${alert.type === 'critical' ? 'danger' : alert.type === 'warning' ? 'warning' : 'info'}">
                                ${alert.type.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Category:</div>
                        <div class="info-value">
                            <span class="category-badge category-${alert.category}">${getCategoryName(alert.category)}</span>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Created:</div>
                        <div class="info-value">${formatDateTime(alert.createdAt)}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Status:</div>
                        <div class="info-value">
                            ${alert.status === 'resolved' ? 
                                '<span class="badge badge-success">Resolved</span>' : 
                                '<span class="badge badge-warning">Active</span>'}
                        </div>
                    </div>
                    ${alert.resolvedAt ? `
                        <div class="info-row">
                            <div class="info-label">Resolved:</div>
                            <div class="info-value">${formatDateTime(alert.resolvedAt)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
        
        <div class="details-section">
            <h6><i class="fas fa-cube me-2"></i>Material Details</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Material:</div>
                        <div class="info-value"><strong>${alert.materialName}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Current Stock:</div>
                        <div class="info-value">${alert.currentStock !== undefined ? alert.currentStock + ' ' + alert.unit : 'N/A'}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Minimum Level:</div>
                        <div class="info-value">${alert.minLevel !== undefined ? alert.minLevel + ' ' + alert.unit : 'N/A'}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Unit:</div>
                        <div class="info-value">${alert.unit || 'N/A'}</div>
                    </div>
                </div>
            </div>
            ${alert.minLevel ? `
                <div class="stock-progress mt-2">
                    <div class="progress" style="height: 8px;">
                        <div class="progress-bar ${stockPercentage < 30 ? 'bg-danger' : 'bg-warning'}" 
                             style="width: ${stockPercentage}%"></div>
                    </div>
                    <div class="small text-muted mt-1">Stock level: ${stockPercentage.toFixed(0)}% of minimum requirement</div>
                </div>
            ` : ''}
        </div>
        
        <div class="details-section">
            <h6><i class="fas fa-envelope me-2"></i>Alert Message</h6>
            <div class="alert alert-${alert.type === 'critical' ? 'danger' : alert.type === 'warning' ? 'warning' : 'info'}">
                ${escapeHtml(alert.message)}
            </div>
        </div>
        
        ${alert.category === 'procurement' && alert.lastOrderDate ? `
            <div class="details-section">
                <h6><i class="fas fa-history me-2"></i>Procurement History</h6>
                <div class="info-row">
                    <div class="info-label">Last Order Date:</div>
                    <div class="info-value">${formatDate(alert.lastOrderDate)}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Days Since Last Order:</div>
                    <div class="info-value">${getDaysSince(alert.lastOrderDate)} days</div>
                </div>
            </div>
        ` : ''}
    `;
    
    modalFooter.innerHTML = `
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
        ${alert.actionLink && alert.status === 'active' ? `
            <button type="button" class="btn btn-primary" onclick="takeActionFromModal('${alert.id}')">
                <i class="fas fa-arrow-right me-2"></i>${alert.actionText}
            </button>
        ` : ''}
        ${alert.status === 'active' && alert.category !== 'consumption' ? `
            <button type="button" class="btn btn-success" onclick="resolveAlert('${alert.id}')">
                <i class="fas fa-check-double me-2"></i>Mark as Resolved
            </button>
        ` : ''}
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('alertDetailsModal'));
    modal.show();
}

function markAsRead(alertId) {
    const alert = allAlerts.find(a => a.id === alertId);
    if (alert && !alert.read) {
        alert.read = true;
        renderAlerts();
        updateStats();
        showToast('Alert marked as read', 'success');
    }
}

function markAllAsRead() {
    allAlerts.forEach(alert => {
        if (!alert.read && alert.status === 'active') {
            alert.read = true;
        }
    });
    renderAlerts();
    updateStats();
    showToast('All alerts marked as read', 'success');
}

function resolveAlert(alertId) {
    const alert = allAlerts.find(a => a.id === alertId);
    if (alert && alert.status === 'active') {
        alert.status = 'resolved';
        alert.resolvedAt = new Date().toISOString();
        renderAlerts();
        updateStats();
        showToast('Alert resolved successfully', 'success');
    }
}

function takeAction(alertId) {
    const alert = allAlerts.find(a => a.id === alertId);
    if (!alert) return;
    
    if (alert.category === 'low_stock' || alert.category === 'out_of_stock') {
        openUpdateStockModal(alert.materialId, alert.materialName);
    } else if (alert.category === 'procurement') {
        openProcurementModal(alert.materialId, alert.materialName);
    } else if (alert.actionLink && alert.actionLink !== '#') {
        window.location.href = alert.actionLink;
    } else {
        showToast('Action not configured for this alert', 'info');
    }
}

function takeActionFromModal(alertId) {
    const modal = bootstrap.Modal.getInstance(document.getElementById('alertDetailsModal'));
    modal.hide();
    setTimeout(() => {
        takeAction(alertId);
    }, 300);
}

function openUpdateStockModal(materialId, materialName) {
    // This would normally fetch material details from inventory
    document.getElementById('updateMaterialId').value = materialId;
    document.getElementById('updateMaterialName').value = materialName;
    document.getElementById('currentStock').value = 'Loading...';
    document.getElementById('stockQuantity').value = '';
    document.getElementById('stockSource').value = '';
    document.getElementById('stockRemarks').value = '';
    
    // Mock current stock
    const material = getMaterialById(materialId);
    if (material) {
        document.getElementById('currentStock').value = `${material.stock} ${material.unit}`;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('updateStockModal'));
    modal.show();
}

function openProcurementModal(materialId, materialName) {
    const material = getMaterialById(materialId);
    if (!material) return;
    
    document.getElementById('procurementMaterialId').value = materialId;
    document.getElementById('procurementMaterialName').value = materialName;
    document.getElementById('procurementCurrentStock').value = `${material.stock} ${material.unit}`;
    document.getElementById('procurementMinLevel').value = `${material.minLevel} ${material.unit}`;
    document.getElementById('procurementQuantity').value = material.minLevel - material.stock + 10; // Recommended
    document.getElementById('procurementUrgency').value = material.stock <= 0 ? 'critical' : 'normal';
    document.getElementById('procurementNotes').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('procurementModal'));
    modal.show();
}

function updateStock() {
    const materialId = parseInt(document.getElementById('updateMaterialId').value);
    const transactionType = document.getElementById('transactionType').value;
    const quantity = parseFloat(document.getElementById('stockQuantity').value);
    const source = document.getElementById('stockSource').value;
    const remarks = document.getElementById('stockRemarks').value;
    
    if (!quantity || quantity <= 0) {
        showToast('Please enter a valid quantity', 'error');
        return;
    }
    
    // Update the alert status
    const alert = allAlerts.find(a => a.materialId === materialId && a.status === 'active');
    if (alert) {
        alert.status = 'resolved';
        alert.resolvedAt = new Date().toISOString();
        
        // Update stock if needed (in real app, would update actual inventory)
        if (transactionType === 'in') {
            alert.currentStock += quantity;
        } else {
            alert.currentStock -= quantity;
        }
    }
    
    showToast('Stock updated successfully', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('updateStockModal'));
    modal.hide();
    
    renderAlerts();
    updateStats();
}

function createProcurementRequest() {
    const materialId = parseInt(document.getElementById('procurementMaterialId').value);
    const materialName = document.getElementById('procurementMaterialName').value;
    const quantity = parseFloat(document.getElementById('procurementQuantity').value);
    const urgency = document.getElementById('procurementUrgency').value;
    const notes = document.getElementById('procurementNotes').value;
    
    if (!quantity || quantity <= 0) {
        showToast('Please enter a valid quantity', 'error');
        return;
    }
    
    showToast(`Procurement request for ${quantity} ${materialName} submitted to Head Master`, 'success');
    
    // Resolve the procurement alert
    const alert = allAlerts.find(a => a.materialId === materialId && a.category === 'procurement' && a.status === 'active');
    if (alert) {
        alert.status = 'resolved';
        alert.resolvedAt = new Date().toISOString();
        renderAlerts();
        updateStats();
    }
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('procurementModal'));
    modal.hide();
}

function getMaterialById(materialId) {
    const materials = {
        1: { name: 'Cement', stock: 45, unit: 'bags', minLevel: 50 },
        2: { name: 'Steel', stock: 180, unit: 'kg', minLevel: 200 },
        3: { name: 'Paint', stock: 80, unit: 'liters', minLevel: 40 },
        4: { name: 'Bricks', stock: 2000, unit: 'pieces', minLevel: 500 },
        5: { name: 'Tiles', stock: 0, unit: 'sq ft', minLevel: 100 },
        6: { name: 'Pipes', stock: 30, unit: 'meters', minLevel: 50 },
        7: { name: 'Sanitary Ware', stock: 0, unit: 'sets', minLevel: 5 }
    };
    return materials[materialId];
}

function resetFilters() {
    document.getElementById('filterType').value = 'all';
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterMaterial').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing alerts...', 'info');
    setTimeout(() => {
        loadAlerts();
        loadMaterialFilter();
        applyFilters();
        showToast('Alerts refreshed', 'success');
    }, 500);
}

function getAlertIcon(type) {
    switch(type) {
        case 'critical': return 'fas fa-exclamation-circle';
        case 'warning': return 'fas fa-exclamation-triangle';
        case 'info': return 'fas fa-info-circle';
        default: return 'fas fa-bell';
    }
}

function getCategoryName(category) {
    const categories = {
        'low_stock': 'Low Stock',
        'out_of_stock': 'Out of Stock',
        'consumption': 'Consumption Alert',
        'procurement': 'Procurement Reminder'
    };
    return categories[category] || category;
}

function formatTimeAgo(dateTimeString) {
    const date = new Date(dateTimeString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-IN');
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-IN');
}

function getDaysSince(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / 86400000);
    return diffDays;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message, type) {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} border-0 show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} me-2"></i>
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}