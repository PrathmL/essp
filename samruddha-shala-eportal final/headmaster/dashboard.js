// Head Master Dashboard JavaScript
let progressChart, statusChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Set head master name and school
    document.getElementById('hmName').textContent = currentUser.name;
    document.getElementById('schoolName').textContent = currentUser.school || 'ZP School Pune';
    
    await loadComponents();
    await loadDashboardData();
    initCharts();
    await loadActiveWorks();
    await loadRecentAlerts();
});

async function loadComponents() {
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'headmaster';
    
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    await loadComponent('navbar', 'navbar-container');
    await loadComponent('footer', 'footer-container');
    
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadDashboardData() {
    // Mock data for head master's school
    const mockData = {
        totalWorks: 12,
        activeWorks: 4,
        completedWorks: 6,
        pendingRequests: 2,
        activeBlockers: 1,
        totalFunds: 875000,
        completionRate: 50,
        overdueUpdates: 1
    };
    
    // Animate counters
    animateCounter('totalWorks', 0, mockData.totalWorks, 1000);
    animateCounter('activeWorks', 0, mockData.activeWorks, 1000);
    animateCounter('completedWorks', 0, mockData.completedWorks, 1000);
    animateCounter('pendingRequests', 0, mockData.pendingRequests, 1000);
    animateCounter('activeBlockers', 0, mockData.activeBlockers, 1000);
    animateCounterCurrency('totalFunds', 0, mockData.totalFunds, 1000);
    animateCounterPercentage('completionRate', 0, mockData.completionRate, 1000);
    animateCounter('overdueUpdates', 0, mockData.overdueUpdates, 1000);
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

function animateCounterPercentage(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const increment = (end - start) / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = Math.round(end) + '%';
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current) + '%';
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
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Overall Progress (%)',
                data: [25, 32, 38, 45, 52, 60],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { position: 'top' } },
            scales: { y: { min: 0, max: 100 } }
        }
    });
    
    // Status Distribution Chart
    const ctx2 = document.getElementById('statusChart').getContext('2d');
    statusChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'In Progress', 'Not Started', 'On Hold'],
            datasets: [{
                data: [6, 3, 2, 1],
                backgroundColor: ['#48bb78', '#667eea', '#ed8936', '#f56565'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

async function loadActiveWorks() {
    // Mock active works data
    const works = [
        { id: 1, code: 'SAM-2024-001', title: 'Classroom Repair', progress: 45, lastUpdate: '2024-01-25', nextUpdateDue: '2024-02-09', status: 'on_track' },
        { id: 2, code: 'SAM-2024-002', title: 'Library Construction', progress: 25, lastUpdate: '2024-01-28', nextUpdateDue: '2024-02-12', status: 'on_track' },
        { id: 3, code: 'SAM-2024-003', title: 'Toilet Renovation', progress: 15, lastUpdate: '2024-01-22', nextUpdateDue: '2024-02-06', status: 'overdue' },
        { id: 4, code: 'SAM-2024-004', title: 'Electrical Upgrade', progress: 100, lastUpdate: '2024-02-01', nextUpdateDue: null, status: 'completed' }
    ];
    
    const activeWorksOnly = works.filter(w => w.progress < 100);
    const grid = document.getElementById('activeWorksGrid');
    
    if (activeWorksOnly.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center py-3 text-muted">No active works</div>';
        return;
    }
    
    grid.innerHTML = activeWorksOnly.map(work => `
        <div class="col-md-6 col-lg-4">
            <div class="work-card">
                <div class="work-card-header">
                    <div class="work-code">${work.code}</div>
                    <h6 class="work-title">${work.title}</h6>
                </div>
                <div class="work-card-body">
                    <div class="progress-section">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Progress</span>
                            <span>${work.progress}%</span>
                        </div>
                        <div class="progress" style="height: 6px;">
                            <div class="progress-bar" style="width: ${work.progress}%"></div>
                        </div>
                    </div>
                    <div class="update-due ${work.status === 'overdue' ? 'overdue' : 'on-time'}">
                        <i class="far fa-calendar-alt me-1"></i>
                        Last update: ${formatDate(work.lastUpdate)}
                        ${work.nextUpdateDue ? `<br>Next update due: ${formatDate(work.nextUpdateDue)}` : ''}
                    </div>
                </div>
                <div class="work-card-footer">
                    <button class="btn btn-sm btn-primary w-100" onclick="updateProgress(${work.id})">
                        <i class="fas fa-upload me-1"></i>Update Progress
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="reportBlocker(${work.id})">
                        <i class="fas fa-exclamation-triangle me-1"></i>Report Blocker
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadRecentAlerts() {
    // Mock alerts
    const alerts = [
        { type: 'warning', title: 'Update Reminder', message: 'Work SAM-2024-003 needs update', time: '2 days ago' },
        { type: 'info', title: 'Quotation Ready', message: 'Quotation prepared for new work request', time: '3 days ago' },
        { type: 'success', title: 'Work Approved', message: 'Your work request for playground equipment was approved', time: '5 days ago' }
    ];
    
    const container = document.getElementById('recentAlerts');
    
    if (alerts.length === 0) {
        container.innerHTML = '<div class="text-center py-3 text-muted">No new alerts</div>';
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

function updateProgress(workId) {
    window.location.href = `work-execution.html?id=${workId}`;
}

function reportBlocker(workId) {
    window.location.href = `blocker-management.html?work=${workId}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}