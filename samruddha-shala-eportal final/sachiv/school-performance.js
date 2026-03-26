// Sachiv School Performance JavaScript
let schoolData = [];
let performanceChart, distributionChart, trendChart, schoolTrendChart, comparisonChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadSchoolData();
    await loadDropdowns();
    renderRankings();
    initCharts();
    updateMetrics();
    renderInsights();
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

async function loadSchoolData() {
    // Mock school performance data
    schoolData = getMockSchoolData();
    updateStats();
}

function getMockSchoolData() {
    return [
        {
            id: 1,
            name: 'ZP School Pune',
            totalWorks: 12,
            completedWorks: 11,
            completionRate: 92,
            updateCompliance: 95,
            qualityScore: 8.5,
            status: 'excellent',
            monthlyProgress: [65, 70, 75, 80, 85, 92],
            works: [
                { code: 'SAM-2024-001', title: 'Classroom Repair', status: 'completed', completionDate: '2024-01-15', qualityScore: 8 },
                { code: 'SAM-2024-005', title: 'Water Tank', status: 'completed', completionDate: '2024-01-20', qualityScore: 9 },
                { code: 'SAM-2024-008', title: 'Playground', status: 'in_progress', progress: 75 }
            ]
        },
        {
            id: 2,
            name: 'Municipal School Pune',
            totalWorks: 10,
            completedWorks: 8,
            completionRate: 80,
            updateCompliance: 85,
            qualityScore: 7.8,
            status: 'good',
            monthlyProgress: [55, 60, 65, 70, 75, 80],
            works: [
                { code: 'SAM-2024-002', title: 'Library Construction', status: 'completed', completionDate: '2024-01-10', qualityScore: 8 },
                { code: 'SAM-2024-006', title: 'Toilet Renovation', status: 'completed', completionDate: '2024-01-18', qualityScore: 7 },
                { code: 'SAM-2024-009', title: 'Electrical Upgrade', status: 'in_progress', progress: 60 }
            ]
        },
        {
            id: 3,
            name: 'Girls High School Pune',
            totalWorks: 8,
            completedWorks: 6,
            completionRate: 75,
            updateCompliance: 70,
            qualityScore: 7.2,
            status: 'average',
            monthlyProgress: [50, 55, 60, 65, 70, 75],
            works: [
                { code: 'SAM-2024-003', title: 'Toilet Renovation', status: 'completed', completionDate: '2024-01-12', qualityScore: 7 },
                { code: 'SAM-2024-007', title: 'Painting', status: 'in_progress', progress: 50 },
                { code: 'SAM-2024-010', title: 'Furniture', status: 'pending' }
            ]
        },
        {
            id: 4,
            name: 'Primary School Pune',
            totalWorks: 6,
            completedWorks: 4,
            completionRate: 67,
            updateCompliance: 60,
            qualityScore: 6.5,
            status: 'average',
            monthlyProgress: [40, 45, 50, 55, 60, 67],
            works: [
                { code: 'SAM-2024-004', title: 'Electrical Upgrade', status: 'completed', completionDate: '2024-01-05', qualityScore: 7 },
                { code: 'SAM-2024-011', title: 'Flooring', status: 'in_progress', progress: 40 }
            ]
        },
        {
            id: 5,
            name: 'Rural School Pune',
            totalWorks: 5,
            completedWorks: 2,
            completionRate: 40,
            updateCompliance: 45,
            qualityScore: 5.5,
            status: 'poor',
            monthlyProgress: [20, 25, 30, 35, 38, 40],
            works: [
                { code: 'SAM-2024-012', title: 'Boundary Wall', status: 'in_progress', progress: 30 },
                { code: 'SAM-2024-013', title: 'Hand Pump', status: 'pending' }
            ]
        }
    ];
}

function updateStats() {
    const avgCompletion = (schoolData.reduce((sum, s) => sum + s.completionRate, 0) / schoolData.length).toFixed(0);
    const avgCompliance = (schoolData.reduce((sum, s) => sum + s.updateCompliance, 0) / schoolData.length).toFixed(0);
    const avgQuality = (schoolData.reduce((sum, s) => sum + s.qualityScore, 0) / schoolData.length).toFixed(1);
    const topPerformer = schoolData.reduce((max, s) => max.completionRate > s.completionRate ? max : s);
    const needsAttention = schoolData.filter(s => s.completionRate < 60).length;
    
    document.getElementById('avgCompletionRate').textContent = avgCompletion + '%';
    document.getElementById('avgUpdateCompliance').textContent = avgCompliance + '%';
    document.getElementById('avgQualityScore').textContent = avgQuality + '/10';
    document.getElementById('topPerformer').textContent = topPerformer.name;
    document.getElementById('needsAttention').textContent = needsAttention;
}

function renderRankings() {
    const sortBy = document.getElementById('rankSortBy').value;
    let sortedSchools = [...schoolData];
    
    switch(sortBy) {
        case 'completion':
            sortedSchools.sort((a, b) => b.completionRate - a.completionRate);
            break;
        case 'updates':
            sortedSchools.sort((a, b) => b.updateCompliance - a.updateCompliance);
            break;
        case 'quality':
            sortedSchools.sort((a, b) => b.qualityScore - a.qualityScore);
            break;
        case 'works':
            sortedSchools.sort((a, b) => b.completedWorks - a.completedWorks);
            break;
    }
    
    const tbody = document.getElementById('rankingTableBody');
    
    tbody.innerHTML = sortedSchools.map((school, index) => `
        <tr onclick="viewSchoolDetails(${school.id})">
            <td class="text-center">
                ${index === 0 ? '<i class="fas fa-trophy medal medal-gold"></i>' : 
                  index === 1 ? '<i class="fas fa-trophy medal medal-silver"></i>' : 
                  index === 2 ? '<i class="fas fa-trophy medal medal-bronze"></i>' : 
                  `${index + 1}`}
            </td>
            <td><strong>${school.name}</strong></td>
            <td>${school.completedWorks}</td>
            <td>${school.totalWorks}</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1 progress-sm">
                        <div class="progress-bar" style="width: ${school.completionRate}%"></div>
                    </div>
                    <span class="small">${school.completionRate}%</span>
                </div>
            </td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1 progress-sm">
                        <div class="progress-bar" style="width: ${school.updateCompliance}%"></div>
                    </div>
                    <span class="small">${school.updateCompliance}%</span>
                </div>
            </td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1 progress-sm">
                        <div class="progress-bar bg-warning" style="width: ${school.qualityScore * 10}%"></div>
                    </div>
                    <span class="small">${school.qualityScore}/10</span>
                </div>
            </td>
            <td>
                <span class="school-status status-${school.status}">
                    ${school.status === 'excellent' ? 'Excellent' : 
                      school.status === 'good' ? 'Good' : 
                      school.status === 'average' ? 'Average' : 'Needs Attention'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="event.stopPropagation(); viewSchoolDetails(${school.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewSchoolDetails(schoolId) {
    const school = schoolData.find(s => s.id === schoolId);
    if (!school) return;
    
    const modalContent = document.getElementById('schoolDetailsContent');
    
    modalContent.innerHTML = `
        <div class="school-detail-section">
            <h6><i class="fas fa-school me-2"></i>School Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">School Name:</div>
                        <div class="info-value"><strong>${school.name}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Taluka:</div>
                        <div class="info-value">Pune Taluka</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Head Master:</div>
                        <div class="info-value">Suresh Patil</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Contact:</div>
                        <div class="info-value">9876543210</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="school-detail-section">
            <h6><i class="fas fa-chart-line me-2"></i>Performance Metrics</h6>
            <div class="row">
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-value">${school.completionRate}%</div>
                        <div class="metric-label">Completion Rate</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-value">${school.updateCompliance}%</div>
                        <div class="metric-label">Update Compliance</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-value">${school.qualityScore}/10</div>
                        <div class="metric-label">Quality Score</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="school-detail-section">
            <h6><i class="fas fa-tasks me-2"></i>Works Overview</h6>
            <div class="work-list">
                ${school.works.map(work => `
                    <div class="work-item">
                        <div class="work-title">${work.code} - ${work.title}</div>
                        <div class="work-meta">
                            Status: ${work.status === 'completed' ? '✅ Completed on ' + formatDate(work.completionDate) : 
                                      work.status === 'in_progress' ? '🔄 In Progress (' + work.progress + '%)' : 
                                      '⏳ Pending'}
                            ${work.qualityScore ? ` | Quality Score: ${work.qualityScore}/10` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="school-detail-section">
            <h6><i class="fas fa-chart-line me-2"></i>Monthly Progress Trend</h6>
            <canvas id="schoolDetailChart" height="200"></canvas>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('schoolDetailsModal'));
    modal.show();
    
    // Initialize chart after modal is shown
    setTimeout(() => {
        const ctx = document.getElementById('schoolDetailChart')?.getContext('2d');
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    datasets: [{
                        label: 'Completion Rate (%)',
                        data: school.monthlyProgress,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102,126,234,0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        }
    }, 100);
}

function initCharts() {
    // Performance Chart
    const ctx1 = document.getElementById('performanceChart')?.getContext('2d');
    if (ctx1) {
        performanceChart = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: schoolData.map(s => s.name),
                datasets: [
                    {
                        label: 'Completion Rate (%)',
                        data: schoolData.map(s => s.completionRate),
                        backgroundColor: '#667eea',
                        borderRadius: 8
                    },
                    {
                        label: 'Update Compliance (%)',
                        data: schoolData.map(s => s.updateCompliance),
                        backgroundColor: '#48bb78',
                        borderRadius: 8
                    },
                    {
                        label: 'Quality Score (x10)',
                        data: schoolData.map(s => s.qualityScore * 10),
                        backgroundColor: '#ed8936',
                        borderRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });
    }
    
    // Distribution Chart
    const excellent = schoolData.filter(s => s.status === 'excellent').length;
    const good = schoolData.filter(s => s.status === 'good').length;
    const average = schoolData.filter(s => s.status === 'average').length;
    const poor = schoolData.filter(s => s.status === 'poor').length;
    
    const ctx2 = document.getElementById('distributionChart')?.getContext('2d');
    if (ctx2) {
        distributionChart = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: ['Excellent', 'Good', 'Average', 'Needs Attention'],
                datasets: [{
                    data: [excellent, good, average, poor],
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
    
    // Trend Chart
    const ctx3 = document.getElementById('trendChart')?.getContext('2d');
    if (ctx3) {
        trendChart = new Chart(ctx3, {
            type: 'line',
            data: {
                labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Average Completion Rate',
                    data: [45, 52, 58, 65, 70, 72],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102,126,234,0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }
    
    // Initialize school trend chart
    initSchoolTrendChart();
}

function initSchoolTrendChart() {
    const schoolSelect = document.getElementById('schoolTrendSelect');
    schoolSelect.innerHTML = '<option value="all">All Schools</option>' + 
        schoolData.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    
    const ctx = document.getElementById('schoolTrendChart')?.getContext('2d');
    if (ctx) {
        schoolTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: schoolData.map((school, idx) => ({
                    label: school.name,
                    data: school.monthlyProgress,
                    borderColor: `hsl(${idx * 60}, 70%, 50%)`,
                    backgroundColor: 'transparent',
                    tension: 0.4,
                    fill: false
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'top', labels: { font: { size: 10 } } }
                }
            }
        });
    }
}

function updateTrendChart() {
    const selectedId = document.getElementById('schoolTrendSelect').value;
    
    if (selectedId === 'all') {
        schoolTrendChart.data.datasets = schoolData.map((school, idx) => ({
            label: school.name,
            data: school.monthlyProgress,
            borderColor: `hsl(${idx * 60}, 70%, 50%)`,
            backgroundColor: 'transparent',
            tension: 0.4,
            fill: false
        }));
    } else {
        const school = schoolData.find(s => s.id == selectedId);
        if (school) {
            schoolTrendChart.data.datasets = [{
                label: school.name,
                data: school.monthlyProgress,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102,126,234,0.1)',
                tension: 0.4,
                fill: true
            }];
        }
    }
    schoolTrendChart.update();
}

async function loadDropdowns() {
    const schoolSelect1 = document.getElementById('compareSchool1');
    const schoolSelect2 = document.getElementById('compareSchool2');
    
    const options = schoolData.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    schoolSelect1.innerHTML = '<option value="">Select School</option>' + options;
    schoolSelect2.innerHTML = '<option value="">Select School</option>' + options;
}

function updateComparison() {
    const school1Id = document.getElementById('compareSchool1').value;
    const school2Id = document.getElementById('compareSchool2').value;
    const metric = document.getElementById('compareMetric').value;
    
    if (!school1Id || !school2Id) return;
    
    const school1 = schoolData.find(s => s.id == school1Id);
    const school2 = schoolData.find(s => s.id == school2Id);
    
    if (!school1 || !school2) return;
    
    let value1, value2, label;
    switch(metric) {
        case 'completion':
            value1 = school1.completionRate;
            value2 = school2.completionRate;
            label = 'Completion Rate (%)';
            break;
        case 'updates':
            value1 = school1.updateCompliance;
            value2 = school2.updateCompliance;
            label = 'Update Compliance (%)';
            break;
        case 'quality':
            value1 = school1.qualityScore;
            value2 = school2.qualityScore;
            label = 'Quality Score (/10)';
            break;
        case 'works':
            value1 = school1.completedWorks;
            value2 = school2.completedWorks;
            label = 'Works Completed';
            break;
    }
    
    const ctx = document.getElementById('comparisonChart')?.getContext('2d');
    if (comparisonChart) comparisonChart.destroy();
    
    if (ctx) {
        comparisonChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [school1.name, school2.name],
                datasets: [{
                    label: label,
                    data: [value1, value2],
                    backgroundColor: ['#667eea', '#48bb78'],
                    borderRadius: 8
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
    }
}

function updateMetrics() {
    const highest = schoolData.reduce((max, s) => s.completionRate > max.completionRate ? s : max);
    const lowest = schoolData.reduce((min, s) => s.completionRate < min.completionRate ? s : min);
    const improved = schoolData.reduce((best, s) => {
        const improvement = s.monthlyProgress[5] - s.monthlyProgress[0];
        return improvement > best.improvement ? { name: s.name, improvement } : best;
    }, { name: '', improvement: -Infinity });
    
    document.getElementById('highestCompletion').textContent = `${highest.name} (${highest.completionRate}%)`;
    document.getElementById('lowestCompletion').textContent = `${lowest.name} (${lowest.completionRate}%)`;
    document.getElementById('mostImproved').textContent = improved.name;
}

function renderInsights() {
    const insights = document.getElementById('insightsList');
    // Already populated with mock insights
}

function sendFeedback() {
    showToast('Feedback sent to school', 'success');
    bootstrap.Modal.getInstance(document.getElementById('schoolDetailsModal')).hide();
}

function exportPerformanceData() {
    const csv = convertToCSV(schoolData);
    downloadCSV(csv, 'school-performance.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(data) {
    const headers = ['School Name', 'Total Works', 'Completed Works', 'Completion Rate', 'Update Compliance', 'Quality Score', 'Status'];
    const rows = data.map(s => [
        s.name,
        s.totalWorks,
        s.completedWorks,
        s.completionRate + '%',
        s.updateCompliance + '%',
        s.qualityScore + '/10',
        s.status
    ]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadSchoolData();
        renderRankings();
        initCharts();
        updateMetrics();
        showToast('Data refreshed', 'success');
    }, 500);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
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