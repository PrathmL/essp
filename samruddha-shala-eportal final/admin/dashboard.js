// Admin Dashboard JavaScript
let progressChart, statusChart;

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Set admin name
    document.getElementById('adminName').textContent = currentUser.name;
    
    // Load components
    await loadComponents();
    
    // Load dashboard data
    await loadDashboardData();
    
    // Initialize charts
    initCharts();
    
    // Load recent requests
    await loadRecentRequests();
    
    // Load recent alerts
    await loadRecentAlerts();
});

async function loadComponents() {
    // Get user role for sidebar
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'admin';
    
    // Generate sidebar HTML
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    // Load navbar
    await loadComponent('navbar', 'navbar-container');
    
    // Load footer
    await loadComponent('footer', 'footer-container');
    
    // Update user info after components loaded
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadDashboardData() {
    // Mock data - in real app, this would be an API call
    const mockData = {
        totalWorks: 156,
        activeWorks: 42,
        completedWorks: 98,
        totalFunds: 12500000
    };
    
    // Animate counter
    animateCounter('totalWorks', 0, mockData.totalWorks, 1000);
    animateCounter('activeWorks', 0, mockData.activeWorks, 1000);
    animateCounter('completedWorks', 0, mockData.completedWorks, 1000);
    animateCounterCurrency('totalFunds', 0, mockData.totalFunds, 1000);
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
    if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function initCharts() {
    // Progress Trend Chart
    const ctx1 = document.getElementById('progressTrendChart').getContext('2d');
    progressChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Works Completed',
                data: [12, 19, 15, 22, 28, 35, 42, 48, 55, 62, 75, 98],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Active Works',
                data: [8, 12, 18, 25, 32, 38, 42, 45, 48, 50, 48, 42],
                borderColor: '#48bb78',
                backgroundColor: 'rgba(72, 187, 120, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top'
                }
            }
        }
    });
    
    // Status Distribution Chart
    const ctx2 = document.getElementById('statusChart').getContext('2d');
    statusChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'In Progress', 'Pending', 'On Hold'],
            datasets: [{
                data: [98, 32, 18, 8],
                backgroundColor: ['#48bb78', '#667eea', '#ed8936', '#f56565'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

async function loadRecentRequests() {
    // Mock recent requests
    const requests = [
        { id: 'REQ001', title: 'Classroom Repair', school: 'ZP School Pune', date: '2024-01-15', status: 'pending' },
        { id: 'REQ002', title: 'New Library Construction', school: 'Municipal School', date: '2024-01-14', status: 'approved' },
        { id: 'REQ003', title: 'Toilet Renovation', school: 'Girls High School', date: '2024-01-13', status: 'pending' },
        { id: 'REQ004', title: 'Playground Equipment', school: 'Primary School', date: '2024-01-12', status: 'rejected' }
    ];
    
    const tbody = document.getElementById('recentRequests');
    if (!tbody) return;
    
    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No recent requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = requests.map(req => `
        <tr>
            <td>${req.id}</td>
            <td>${req.title}</td>
            <td>${req.school}</td>
            <td>${formatDate(req.date)}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(req.status)}">${req.status}</span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewRequest('${req.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function loadRecentAlerts() {
    // Mock alerts
    const alerts = [
        { type: 'critical', title: 'Over Budget Alert', message: 'Work #W001 has exceeded budget by 15%', time: '2 hours ago' },
        { type: 'warning', title: 'No Update Warning', message: 'Work #W003 has no update for 15 days', time: '5 hours ago' },
        { type: 'info', title: 'New Work Request', message: 'New work request from ZP School', time: '1 day ago' }
    ];
    
    const container = document.getElementById('recentAlerts');
    if (!container) return;
    
    if (alerts.length === 0) {
        container.innerHTML = '<div class="text-center text-muted py-3">No new alerts</div>';
        return;
    }
    
    container.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.type}">
            <div class="alert-title">${alert.title}</div>
            <div class="alert-message">${alert.message}</div>
            <div class="alert-time"><i class="far fa-clock me-1"></i>${alert.time}</div>
        </div>
    `).join('');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function getStatusBadgeClass(status) {
    switch(status) {
        case 'pending': return 'badge-warning';
        case 'approved': return 'badge-success';
        case 'rejected': return 'badge-danger';
        default: return 'badge-info';
    }
}

function viewRequest(requestId) {
    window.location.href = `work-requests.html?id=${requestId}`;
}