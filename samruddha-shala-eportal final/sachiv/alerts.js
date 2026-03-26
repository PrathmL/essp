// Sachiv Alerts JavaScript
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
    await loadSchoolFilter();
    applyFilters();
});

async function loadComponents() {
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'sachiv';
    
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    await loadComponent('navbar', 'navbar-container');
    await loadComponent('footer', 'footer-container');
    
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadAlerts() {
    // Mock alerts data for Sachiv's taluka
    allAlerts = getMockAlerts();
    updateStats();
}

function getMockAlerts() {
    return [
        {
            id: 'ALT001',
            type: 'warning',
            category: 'update',
            title: '15-Day No Update Warning',
            message: 'Work SAM-2024-001 (Classroom Repair) at ZP School Pune has not been updated for 15 days.',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            workId: 'W001',
            workCode: 'SAM-2024-001',
            status: 'active',
            read: false,
            createdAt: '2024-01-28T10:30:00',
            resolvedAt: null,
            actionLink: 'work-monitoring.html?id=W001',
            actionText: 'View Work'
        },
        {
            id: 'ALT002',
            type: 'critical',
            category: 'budget',
            title: 'Over Budget Alert',
            message: 'Work SAM-2024-002 (Library Construction) has exceeded budget by 15%. Current utilization: 115% of allocated funds.',
            schoolId: 2,
            schoolName: 'Municipal School Pune',
            workId: 'W002',
            workCode: 'SAM-2024-002',
            status: 'active',
            read: false,
            createdAt: '2024-01-27T14:15:00',
            resolvedAt: null,
            actionLink: 'work-monitoring.html?id=W002',
            actionText: 'Review Finances',
            metrics: { allocated: 1100000, utilized: 1265000, percentage: 115 }
        },
        {
            id: 'ALT003',
            type: 'critical',
            category: 'blocker',
            title: 'New Blocker Reported',
            message: 'A high-priority blocker has been reported for work SAM-2024-001: "Material Shortage"',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            workId: 'W001',
            workCode: 'SAM-2024-001',
            blockerId: 'B001',
            blockerTitle: 'Material Shortage',
            status: 'active',
            read: false,
            createdAt: '2024-01-26T09:45:00',
            resolvedAt: null,
            actionLink: 'blocker-management.html?id=B001',
            actionText: 'View Blocker'
        },
        {
            id: 'ALT004',
            type: 'warning',
            category: 'inventory',
            title: 'Low Stock Alert',
            message: 'Cement stock at ZP School Pune is below minimum level. Current: 45 bags, Minimum: 50 bags.',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            materialId: 1,
            materialName: 'Cement',
            currentStock: 45,
            minLevel: 50,
            status: 'active',
            read: true,
            createdAt: '2024-01-25T11:20:00',
            resolvedAt: null,
            actionLink: 'inventory.html?school=1',
            actionText: 'View Inventory'
        },
        {
            id: 'ALT005',
            type: 'info',
            category: 'verification',
            title: 'Work Ready for Verification',
            message: 'Work SAM-2024-004 (Electrical Upgrade) at Primary School Pune has been marked as complete and is awaiting verification.',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            workId: 'W004',
            workCode: 'SAM-2024-004',
            status: 'active',
            read: true,
            createdAt: '2024-01-24T16:30:00',
            resolvedAt: null,
            actionLink: 'work-verification.html?id=W004',
            actionText: 'Verify Work'
        },
        {
            id: 'ALT006',
            type: 'warning',
            category: 'update',
            title: '15-Day No Update Warning',
            message: 'Work SAM-2024-003 (Toilet Renovation) at Girls High School Pune has not been updated for 18 days.',
            schoolId: 3,
            schoolName: 'Girls High School Pune',
            workId: 'W003',
            workCode: 'SAM-2024-003',
            status: 'active',
            read: false,
            createdAt: '2024-01-23T10:00:00',
            resolvedAt: null,
            actionLink: 'work-monitoring.html?id=W003',
            actionText: 'View Work'
        },
        {
            id: 'ALT007',
            type: 'info',
            category: 'verification',
            title: 'Work Verified',
            message: 'Work SAM-2024-005 (Water Tank Installation) has been successfully verified.',
            schoolId: 5,
            schoolName: 'Rural School Pune',
            workId: 'W005',
            workCode: 'SAM-2024-005',
            status: 'resolved',
            read: true,
            createdAt: '2024-01-22T09:30:00',
            resolvedAt: '2024-01-22T09:30:00',
            actionLink: 'work-monitoring.html?id=W005',
            actionText: 'View Certificate'
        },
        {
            id: 'ALT008',
            type: 'warning',
            category: 'inventory',
            title: 'Low Stock Alert',
            message: 'Paint stock at Primary School Pune is critically low. Current: 30 liters, Minimum: 40 liters.',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            materialId: 3,
            materialName: 'Paint',
            currentStock: 30,
            minLevel: 40,
            status: 'active',
            read: true,
            createdAt: '2024-01-21T14:00:00',
            resolvedAt: null,
            actionLink: 'inventory.html?school=4',
            actionText: 'View Inventory'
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

async function loadSchoolFilter() {
    const schools = getSchoolsInTaluka();
    const schoolSelect = document.getElementById('filterSchool');
    schoolSelect.innerHTML = '<option value="all">All Schools</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function getSchoolsInTaluka() {
    return [
        { id: 1, name: 'ZP School Pune' },
        { id: 2, name: 'Municipal School Pune' },
        { id: 3, name: 'Girls High School Pune' },
        { id: 4, name: 'Primary School Pune' },
        { id: 5, name: 'Rural School Pune' }
    ];
}

function applyFilters() {
    const type = document.getElementById('filterType').value;
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    const school = document.getElementById('filterSchool').value;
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
    
    // School filter
    if (school !== 'all') {
        filteredAlerts = filteredAlerts.filter(a => a.schoolId == school);
    }
    
    // Search filter
    if (searchTerm) {
        filteredAlerts = filteredAlerts.filter(a => 
            a.title.toLowerCase().includes(searchTerm) ||
            a.message.toLowerCase().includes(searchTerm) ||
            a.schoolName.toLowerCase().includes(searchTerm) ||
            (a.workCode && a.workCode.toLowerCase().includes(searchTerm))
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
                <p class="text-muted">All clear! No alerts match your filters.</p>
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
                    <span><i class="fas fa-school"></i> ${alert.schoolName}</span>
                    <span><i class="far fa-clock"></i> ${formatTimeAgo(alert.createdAt)}</span>
                    ${alert.workCode ? `<span><i class="fas fa-tasks"></i> ${alert.workCode}</span>` : ''}
                </div>
            </div>
            <div class="alert-actions" onclick="event.stopPropagation()">
                ${!alert.read ? `
                    <button class="btn btn-sm btn-outline-secondary" onclick="markAsRead('${alert.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
                ${alert.status === 'active' && alert.category !== 'verification' ? `
                    <button class="btn btn-sm btn-outline-primary" onclick="showReminderModal('${alert.id}')">
                        <i class="fas fa-bell"></i>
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
                            <span class="alert-icon-small ${alert.type}">
                                <i class="${getAlertIcon(alert.type)}"></i> ${alert.type.toUpperCase()}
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
                </div>
            </div>
        </div>
        
        <div class="details-section">
            <h6><i class="fas fa-bell me-2"></i>Alert Details</h6>
            <div class="info-row mb-2">
                <div class="info-label">Title:</div>
                <div class="info-value"><strong>${escapeHtml(alert.title)}</strong></div>
            </div>
            <div class="info-row">
                <div class="info-label">Message:</div>
                <div class="info-value">${escapeHtml(alert.message)}</div>
            </div>
        </div>
        
        <div class="details-section">
            <h6><i class="fas fa-school me-2"></i>Related Information</h6>
            <div class="info-row">
                <div class="info-label">School:</div>
                <div class="info-value">${alert.schoolName}</div>
            </div>
            ${alert.workCode ? `
                <div class="info-row">
                    <div class="info-label">Work:</div>
                    <div class="info-value">${alert.workCode}</div>
                </div>
            ` : ''}
            ${alert.materialName ? `
                <div class="info-row">
                    <div class="info-label">Material:</div>
                    <div class="info-value">${alert.materialName}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Current Stock:</div>
                    <div class="info-value">${alert.currentStock} (Min: ${alert.minLevel})</div>
                </div>
            ` : ''}
            ${alert.metrics ? `
                <div class="info-row">
                    <div class="info-label">Budget Utilization:</div>
                    <div class="info-value">${alert.metrics.percentage}% (₹${formatNumber(alert.metrics.utilized)} / ₹${formatNumber(alert.metrics.allocated)})</div>
                </div>
            ` : ''}
        </div>
    `;
    
    modalFooter.innerHTML = `
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
        ${alert.actionLink ? `
            <a href="${alert.actionLink}" class="btn btn-primary">
                <i class="fas fa-arrow-right me-2"></i>${alert.actionText}
            </a>
        ` : ''}
        ${alert.status === 'active' && alert.category !== 'verification' ? `
            <button type="button" class="btn btn-warning" onclick="showReminderFromModal('${alert.id}')">
                <i class="fas fa-bell me-2"></i>Send Reminder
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

function showReminderModal(alertId) {
    document.getElementById('reminderAlertId').value = alertId;
    document.getElementById('reminderRecipient').value = 'both';
    document.getElementById('reminderMessage').value = '';
    const modal = new bootstrap.Modal(document.getElementById('reminderModal'));
    modal.show();
}

function showReminderFromModal(alertId) {
    bootstrap.Modal.getInstance(document.getElementById('alertDetailsModal')).hide();
    setTimeout(() => {
        showReminderModal(alertId);
    }, 300);
}

function sendReminder() {
    const alertId = document.getElementById('reminderAlertId').value;
    const recipient = document.getElementById('reminderRecipient').value;
    const customMessage = document.getElementById('reminderMessage').value;
    
    const alert = allAlerts.find(a => a.id === alertId);
    if (alert) {
        let message = '';
        if (customMessage) {
            message = customMessage;
        } else {
            message = `Reminder: ${alert.title} - ${alert.message}`;
        }
        
        let recipientText = '';
        if (recipient === 'headmaster') recipientText = 'Head Master';
        else if (recipient === 'clerk') recipientText = 'Clerk';
        else recipientText = 'Head Master and Clerk';
        
        showToast(`Reminder sent to ${recipientText} at ${alert.schoolName}`, 'success');
    }
    
    bootstrap.Modal.getInstance(document.getElementById('reminderModal')).hide();
}

function resetFilters() {
    document.getElementById('filterType').value = 'all';
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing alerts...', 'info');
    setTimeout(() => {
        loadAlerts();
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
        'update': 'No Update',
        'budget': 'Over Budget',
        'blocker': 'Blocker',
        'inventory': 'Low Stock',
        'verification': 'Verification'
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

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-IN');
}

function formatNumber(num) {
    if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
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