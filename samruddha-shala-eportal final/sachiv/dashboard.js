// Sachiv Dashboard JavaScript
let progressChart, statusChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Set sachiv name and taluka
    document.getElementById('sachivName').textContent = currentUser.name;
    document.getElementById('talukaName').textContent = currentUser.taluka || 'Pune Taluka';
    
    await loadComponents();
    await loadDashboardData();
    initCharts();
    await loadSchoolPerformance();
    await loadRecentAlerts();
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

async function loadDashboardData() {
    // Mock data for Sachiv's taluka
    const mockData = {
        totalSchools: 25,
        activeWorks: 18,
        completedWorks: 32,
        pendingVerification: 5,
        activeBlockers: 3,
        totalFunds: 4250000,
        completionRate: 64,
        overdueWorks: 4
    };
    
    // Animate counters
    animateCounter('totalSchools', 0, mockData.totalSchools, 1000);
    animateCounter('activeWorks', 0, mockData.activeWorks, 1000);
    animateCounter('completedWorks', 0, mockData.completedWorks, 1000);
    animateCounter('pendingVerification', 0, mockData.pendingVerification, 1000);
    animateCounter('activeBlockers', 0, mockData.activeBlockers, 1000);
    animateCounterCurrency('totalFunds', 0, mockData.totalFunds, 1000);
    animateCounterPercentage('completionRate', 0, mockData.completionRate, 1000);
    animateCounter('overdueWorks', 0, mockData.overdueWorks, 1000);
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
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Works Completed',
                data: [5, 8, 12, 15, 18, 22, 25, 28, 30, 32, 32, 32],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Active Works',
                data: [10, 12, 15, 18, 20, 22, 24, 25, 23, 20, 18, 18],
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
                legend: { position: 'top' }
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
                data: [32, 12, 8, 6],
                backgroundColor: ['#48bb78', '#667eea', '#ed8936', '#f56565'],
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

async function loadSchoolPerformance() {
    // Mock school performance data
    const schools = [
        { name: 'ZP School Pune', totalWorks: 8, completed: 6, inProgress: 2, completionRate: 75, lastUpdate: '2024-01-28', status: 'good' },
        { name: 'Municipal School Pune', totalWorks: 6, completed: 4, inProgress: 2, completionRate: 67, lastUpdate: '2024-01-27', status: 'good' },
        { name: 'Girls High School Pune', totalWorks: 5, completed: 3, inProgress: 2, completionRate: 60, lastUpdate: '2024-01-25', status: 'average' },
        { name: 'Primary School Pune', totalWorks: 4, completed: 2, inProgress: 2, completionRate: 50, lastUpdate: '2024-01-20', status: 'average' },
        { name: 'Rural School Pune', totalWorks: 3, completed: 1, inProgress: 2, completionRate: 33, lastUpdate: '2024-01-15', status: 'poor' }
    ];
    
    const tbody = document.getElementById('schoolPerformanceTable');
    
    tbody.innerHTML = schools.map(school => `
        <tr>
            <td><strong>${school.name}</strong></td>
            <td>${school.totalWorks}</td>
            <td>${school.completed}</td>
            <td>${school.inProgress}</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1" style="height: 6px;">
                        <div class="progress-bar" style="width: ${school.completionRate}%"></div>
                    </div>
                    <span class="small">${school.completionRate}%</span>
                </div>
            </td>
            <td>${formatDate(school.lastUpdate)}</td>
            <td>
                <span class="school-status status-${school.status}">
                    ${school.status === 'good' ? 'Good' : school.status === 'average' ? 'Average' : 'Needs Attention'}
                </span>
            </td>
        </tr>
    `).join('');
}

async function loadRecentAlerts() {
    // Mock alerts
    const alerts = [
        { type: 'warning', title: 'No Update Warning', message: 'Work SAM-2024-001 has no update for 15 days', time: '2 hours ago' },
        { type: 'critical', title: 'Blocker Reported', message: 'New blocker reported for work SAM-2024-003', time: '5 hours ago' },
        { type: 'info', title: 'Work Ready for Verification', message: 'Work SAM-2024-005 marked as complete', time: '1 day ago' }
    ];
    
    const container = document.getElementById('recentAlerts');
    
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