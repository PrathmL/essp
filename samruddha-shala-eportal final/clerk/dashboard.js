// Clerk Dashboard JavaScript
let consumptionChart, categoryChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Set clerk name and school
    document.getElementById('clerkName').textContent = currentUser.name;
    document.getElementById('schoolName').textContent = currentUser.school || 'ZP School Pune';
    
    await loadComponents();
    await loadDashboardData();
    initCharts();
    await loadLowStockAlerts();
    await loadPendingRequests();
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

async function loadDashboardData() {
    // Mock data for clerk's school
    const mockData = {
        totalMaterials: 24,
        lowStockItems: 5,
        pendingRequests: 3,
        activeWorks: 4,
        inventoryValue: 187500,
        monthlyConsumption: 42500,
        approvedQuotes: 8,
        alertsCount: 2
    };
    
    // Animate counters
    animateCounter('totalMaterials', 0, mockData.totalMaterials, 1000);
    animateCounter('lowStockItems', 0, mockData.lowStockItems, 1000);
    animateCounter('pendingRequests', 0, mockData.pendingRequests, 1000);
    animateCounter('activeWorks', 0, mockData.activeWorks, 1000);
    animateCounterCurrency('inventoryValue', 0, mockData.inventoryValue, 1000);
    animateCounterCurrency('monthlyConsumption', 0, mockData.monthlyConsumption, 1000);
    animateCounter('approvedQuotes', 0, mockData.approvedQuotes, 1000);
    animateCounter('alertsCount', 0, mockData.alertsCount, 1000);
}

function animateCounter(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const increment = (end - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = Math.round(end);
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, 16);
}

function animateCounterCurrency(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const increment = (end - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = '₹' + formatNumber(Math.round(end));
            clearInterval(timer);
        } else {
            element.textContent = '₹' + formatNumber(Math.round(current));
        }
    }, 16);
}

function formatNumber(num) {
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function initCharts() {
    // Consumption Chart
    const ctx1 = document.getElementById('consumptionChart').getContext('2d');
    consumptionChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Material Consumption (₹)',
                data: [28000, 32000, 35000, 38000, 42000, 42500],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function(value) {
                            return '₹' + formatNumber(value);
                        }
                    }
                }
            }
        }
    });
    
    // Category Chart
    const ctx2 = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Construction', 'Electrical', 'Plumbing', 'Paint', 'Other'],
            datasets: [{
                data: [45, 20, 15, 12, 8],
                backgroundColor: ['#667eea', '#48bb78', '#ed8936', '#f56565', '#9f7aea'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

async function loadLowStockAlerts() {
    // Mock low stock alerts
    const lowStockItems = [
        { id: 1, name: 'Cement', currentStock: 45, minLevel: 50, unit: 'bags', critical: false },
        { id: 2, name: 'Steel', currentStock: 180, minLevel: 200, unit: 'kg', critical: false },
        { id: 3, name: 'Paint', currentStock: 25, minLevel: 40, unit: 'liters', critical: false },
        { id: 4, name: 'Bricks', currentStock: 300, minLevel: 500, unit: 'pieces', critical: false },
        { id: 5, name: 'Tiles', currentStock: 0, minLevel: 100, unit: 'sq ft', critical: true }
    ];
    
    const container = document.getElementById('lowStockAlerts');
    
    if (lowStockItems.length === 0) {
        container.innerHTML = '<div class="text-center py-3 text-muted">No low stock alerts</div>';
        return;
    }
    
    container.innerHTML = lowStockItems.map(item => `
        <div class="low-stock-item ${item.critical ? 'critical' : 'warning'}">
            <div class="stock-info">
                <span class="stock-name"><strong>${item.name}</strong></span>
                <span class="stock-level">Current: ${item.currentStock} ${item.unit} | Min: ${item.minLevel} ${item.unit}</span>
            </div>
            <div class="stock-progress">
                <div class="progress" style="height: 6px;">
                    <div class="progress-bar ${item.critical ? 'bg-danger' : 'bg-warning'}" 
                         style="width: ${Math.min(100, (item.currentStock / item.minLevel * 100))}%"></div>
                </div>
            </div>
            <div class="stock-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="updateStock(${item.id})">
                    <i class="fas fa-plus me-1"></i>Update Stock
                </button>
                <button class="btn btn-sm btn-outline-secondary" onclick="alertHeadMaster('${item.name}')">
                    <i class="fas fa-bell me-1"></i>Alert HM
                </button>
            </div>
        </div>
    `).join('');
}

async function loadPendingRequests() {
    // Mock pending work requests
    const requests = [
        { id: 'REQ001', title: 'Classroom Flooring Repair', priority: 'High', date: '2024-01-20', daysPending: 5 },
        { id: 'REQ002', title: 'Toilet Renovation', priority: 'Urgent', date: '2024-01-22', daysPending: 3 },
        { id: 'REQ003', title: 'Electrical Wiring Upgrade', priority: 'Medium', date: '2024-01-25', daysPending: 0 }
    ];
    
    const tbody = document.getElementById('pendingRequestsTable');
    
    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No pending requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = requests.map(req => `
        <tr>
            <td><strong>${req.id}</strong></td>
            <td>${req.title}</td>
            <td><span class="priority-${req.priority.toLowerCase()}">${req.priority}</span></td>
            <td>${formatDate(req.date)}</td>
            <td>${req.daysPending} days</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="prepareQuotation('${req.id}')">
                    <i class="fas fa-file-invoice me-1"></i>Prepare Quotation
                </button>
            </td>
        </tr>
    `).join('');
}

function updateStock(itemId) {
    showToast('Opening stock update form...', 'info');
    // In real app, redirect to inventory page with item selected
    window.location.href = 'inventory.html?item=' + itemId;
}

function alertHeadMaster(materialName) {
    showToast(`Alert sent to Head Master about ${materialName} shortage`, 'success');
}

function prepareQuotation(requestId) {
    showToast(`Opening quotation form for request ${requestId}`, 'info');
    window.location.href = 'work-requests.html?id=' + requestId;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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