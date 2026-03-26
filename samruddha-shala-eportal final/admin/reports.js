// Reports JavaScript
let workChart, financialChart, blockerChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadFilterOptions();
    await generateWorkReport();
    await generateFinancialReport();
    await generatePerformanceReport();
    await generateBlockerReport();
    await generateExecutiveSummary();
    
    setupDateRangeListeners();
});

async function loadComponents() {
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'admin';
    
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    await loadComponent('navbar', 'navbar-container');
    await loadComponent('footer', 'footer-container');
    
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadFilterOptions() {
    const talukas = getTalukaList();
    const workTaluka = document.getElementById('workTaluka');
    const financialTaluka = document.getElementById('financialTaluka');
    const performanceTaluka = document.getElementById('performanceTaluka');
    const blockerTaluka = document.getElementById('blockerTaluka');
    
    const options = '<option value="all">All Talukas</option>' + 
        talukas.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    
    workTaluka.innerHTML = options;
    financialTaluka.innerHTML = options;
    performanceTaluka.innerHTML = options;
    blockerTaluka.innerHTML = options;
}

function setupDateRangeListeners() {
    const workDateRange = document.getElementById('workDateRange');
    const workFromDate = document.getElementById('workFromDate');
    const workToDate = document.getElementById('workToDate');
    
    workDateRange.addEventListener('change', function() {
        if (this.value === 'custom') {
            workFromDate.disabled = false;
            workToDate.disabled = false;
        } else {
            workFromDate.disabled = true;
            workToDate.disabled = true;
            generateWorkReport();
        }
    });
    
    workFromDate.addEventListener('change', generateWorkReport);
    workToDate.addEventListener('change', generateWorkReport);
    
    // Set default dates
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setDate(today.getDate() - 30);
    workFromDate.value = monthAgo.toISOString().split('T')[0];
    workToDate.value = today.toISOString().split('T')[0];
    workFromDate.disabled = true;
    workToDate.disabled = true;
}

async function generateWorkReport() {
    const dateRange = document.getElementById('workDateRange').value;
    const taluka = document.getElementById('workTaluka').value;
    const includeStages = document.getElementById('includeStages').checked;
    
    // Get date range
    let fromDate, toDate;
    if (dateRange === 'custom') {
        fromDate = document.getElementById('workFromDate').value;
        toDate = document.getElementById('workToDate').value;
    } else {
        const dates = getDateRange(dateRange);
        fromDate = dates.from;
        toDate = dates.to;
    }
    
    // Mock report data
    const reportData = getMockWorkReportData(taluka, fromDate, toDate);
    
    const container = document.getElementById('workReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Work Completion Report</h5>
            <p class="text-muted">Period: ${formatDate(fromDate)} to ${formatDate(toDate)} | Taluka: ${taluka === 'all' ? 'All' : getTalukaName(taluka)}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.totalWorks}</div>
                    <div class="kpi-label">Total Works</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.completedWorks}</div>
                    <div class="kpi-label">Completed</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.completionRate}%</div>
                    <div class="kpi-label">Completion Rate</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.averageDuration} days</div>
                    <div class="kpi-label">Avg. Completion Time</div>
                </div>
            </div>
        </div>
        
        <div class="row mb-4">
            <div class="col-lg-6">
                <canvas id="workStatusChart" height="250"></canvas>
            </div>
            <div class="col-lg-6">
                <canvas id="workTrendChart" height="250"></canvas>
            </div>
        </div>
        
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Taluka</th>
                        <th>Total Works</th>
                        <th>Completed</th>
                        <th>In Progress</th>
                        <th>Completion Rate</th>
                        <th>Avg. Duration</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.talukaBreakdown.map(t => `
                        <tr>
                            <td><strong>${t.name}</strong></td>
                            <td>${t.total}</td>
                            <td>${t.completed}</td>
                            <td>${t.inProgress}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height: 6px;">
                                        <div class="progress-bar" style="width: ${t.completionRate}%"></div>
                                    </div>
                                    <span class="small">${t.completionRate}%</span>
                                </div>
                            </td>
                            <td>${t.avgDuration} days</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        ${includeStages ? `
            <div class="mt-4">
                <h6>Stage-wise Completion Analysis</h6>
                <div class="table-container mt-2">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Stage Name</th>
                                <th>Works at Stage</th>
                                <th>Avg. Time at Stage</th>
                                <th>Completion %</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportData.stageAnalysis.map(s => `
                                <tr>
                                    <td>${s.name}</td>
                                    <td>${s.worksCount}</td>
                                    <td>${s.avgTime} days</td>
                                    <td>
                                        <div class="progress" style="height: 6px;">
                                            <div class="progress-bar" style="width: ${s.completionRate}%"></div>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        ` : ''}
    `;
    
    // Initialize charts
    initWorkCharts(reportData);
}

function getMockWorkReportData(taluka, fromDate, toDate) {
    return {
        totalWorks: 156,
        completedWorks: 98,
        completionRate: 63,
        averageDuration: 45,
        talukaBreakdown: [
            { name: 'Pune Taluka', total: 42, completed: 28, inProgress: 12, completionRate: 67, avgDuration: 42 },
            { name: 'Mumbai Taluka', total: 38, completed: 24, inProgress: 12, completionRate: 63, avgDuration: 48 },
            { name: 'Nagpur Taluka', total: 35, completed: 22, inProgress: 10, completionRate: 63, avgDuration: 44 },
            { name: 'Nashik Taluka', total: 41, completed: 24, inProgress: 14, completionRate: 59, avgDuration: 46 }
        ],
        stageAnalysis: [
            { name: 'Foundation', worksCount: 42, avgTime: 12, completionRate: 85 },
            { name: 'Structure', worksCount: 38, avgTime: 18, completionRate: 70 },
            { name: 'Finishing', worksCount: 28, avgTime: 15, completionRate: 55 },
            { name: 'Painting', worksCount: 22, avgTime: 10, completionRate: 45 }
        ]
    };
}

function initWorkCharts(data) {
    const statusCtx = document.getElementById('workStatusChart')?.getContext('2d');
    if (statusCtx && workChart) workChart.destroy();
    if (statusCtx) {
        workChart = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'In Progress', 'Not Started', 'On Hold'],
                datasets: [{
                    data: [data.completedWorks, 32, 18, 8],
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
    
    const trendCtx = document.getElementById('workTrendChart')?.getContext('2d');
    if (trendCtx) {
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Works Completed',
                    data: [12, 19, 15, 22, 28, 35],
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
}

async function generateFinancialReport() {
    const financialYear = document.getElementById('financialYear').value;
    const quarter = document.getElementById('financialQuarter').value;
    const taluka = document.getElementById('financialTaluka').value;
    const reportType = document.getElementById('financialType').value;
    
    const reportData = getMockFinancialReportData(financialYear, quarter, taluka);
    
    const container = document.getElementById('financialReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Financial Report</h5>
            <p class="text-muted">Year: ${financialYear} | Quarter: ${quarter === 'all' ? 'Full Year' : quarter} | Taluka: ${taluka === 'all' ? 'All' : getTalukaName(taluka)}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">₹${formatNumber(reportData.totalAllocated)}</div>
                    <div class="kpi-label">Total Allocated</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">₹${formatNumber(reportData.totalUtilized)}</div>
                    <div class="kpi-label">Total Utilized</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.utilizationRate}%</div>
                    <div class="kpi-label">Utilization Rate</div>
                </div>
            </div>
        </div>
        
        <div class="row mb-4">
            <div class="col-lg-6">
                <canvas id="financialChart" height="250"></canvas>
            </div>
            <div class="col-lg-6">
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Fund Source</th>
                                <th>Allocated</th>
                                <th>Utilized</th>
                                <th>Remaining</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportData.fundSources.map(f => `
                                <tr>
                                    <td>${f.name}</td>
                                    <td>₹${formatNumber(f.allocated)}</td>
                                    <td>₹${formatNumber(f.utilized)}</td>
                                    <td>₹${formatNumber(f.allocated - f.utilized)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <div class="table-container mt-3">
            <h6>Taluka-wise Financial Summary</h6>
            <table class="table">
                <thead>
                    <tr>
                        <th>Taluka</th>
                        <th>Allocated</th>
                        <th>Utilized</th>
                        <th>Utilization %</th>
                        <th>Works Completed</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.talukaSummary.map(t => `
                        <tr>
                            <td><strong>${t.name}</strong></td>
                            <td>₹${formatNumber(t.allocated)}</td>
                            <td>₹${formatNumber(t.utilized)}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height: 6px;">
                                        <div class="progress-bar" style="width: ${t.utilizationRate}%"></div>
                                    </div>
                                    <span class="small">${t.utilizationRate}%</span>
                                </div>
                            </td>
                            <td>${t.completedWorks}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    const financialCtx = document.getElementById('financialChart')?.getContext('2d');
    if (financialCtx && financialChart) financialChart.destroy();
    if (financialCtx) {
        financialChart = new Chart(financialCtx, {
            type: 'bar',
            data: {
                labels: reportData.talukaSummary.map(t => t.name),
                datasets: [
                    { label: 'Allocated', data: reportData.talukaSummary.map(t => t.allocated), backgroundColor: '#667eea' },
                    { label: 'Utilized', data: reportData.talukaSummary.map(t => t.utilized), backgroundColor: '#48bb78' }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: { ticks: { callback: v => '₹' + formatNumber(v) } }
                }
            }
        });
    }
}

function getMockFinancialReportData(year, quarter, taluka) {
    return {
        totalAllocated: 12500000,
        totalUtilized: 8750000,
        utilizationRate: 70,
        fundSources: [
            { name: 'Government Grant', allocated: 8500000, utilized: 6250000 },
            { name: 'School Fund', allocated: 2500000, utilized: 1800000 },
            { name: 'Donations', allocated: 1500000, utilized: 700000 }
        ],
        talukaSummary: [
            { name: 'Pune Taluka', allocated: 3500000, utilized: 2450000, utilizationRate: 70, completedWorks: 28 },
            { name: 'Mumbai Taluka', allocated: 3200000, utilized: 2300000, utilizationRate: 72, completedWorks: 24 },
            { name: 'Nagpur Taluka', allocated: 2800000, utilized: 1900000, utilizationRate: 68, completedWorks: 22 },
            { name: 'Nashik Taluka', allocated: 3000000, utilized: 2100000, utilizationRate: 70, completedWorks: 24 }
        ]
    };
}

async function generatePerformanceReport() {
    const period = document.getElementById('performancePeriod').value;
    const taluka = document.getElementById('performanceTaluka').value;
    const sortBy = document.getElementById('performanceSort').value;
    
    const reportData = getMockPerformanceReportData(period, taluka);
    
    // Sort data based on sortBy
    if (sortBy === 'completion') {
        reportData.schools.sort((a, b) => b.completionRate - a.completionRate);
    } else if (sortBy === 'updates') {
        reportData.schools.sort((a, b) => b.updateCompliance - a.updateCompliance);
    } else if (sortBy === 'quality') {
        reportData.schools.sort((a, b) => b.qualityScore - a.qualityScore);
    }
    
    const container = document.getElementById('performanceReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>School Performance Ranking</h5>
            <p class="text-muted">Period: ${period} | Taluka: ${taluka === 'all' ? 'All' : getTalukaName(taluka)} | Sorted by: ${sortBy === 'completion' ? 'Completion Rate' : sortBy === 'updates' ? 'Update Compliance' : 'Quality Score'}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.averageCompletionRate}%</div>
                    <div class="kpi-label">Avg. Completion Rate</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.averageUpdateCompliance}%</div>
                    <div class="kpi-label">Avg. Update Compliance</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.averageQualityScore}/10</div>
                    <div class="kpi-label">Avg. Quality Score</div>
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <table class="table ranking-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>School</th>
                        <th>Taluka</th>
                        <th>Completion Rate</th>
                        <th>Update Compliance</th>
                        <th>Quality Score</th>
                        <th>Works Completed</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.schools.map((school, index) => `
                        <tr class="${index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : ''}">
                            <td>
                                ${index === 0 ? '<i class="fas fa-trophy medal medal-gold"></i>' : 
                                  index === 1 ? '<i class="fas fa-trophy medal medal-silver"></i>' : 
                                  index === 2 ? '<i class="fas fa-trophy medal medal-bronze"></i>' : 
                                  `${index + 1}`}
                            </td>
                            <td><strong>${school.name}</strong></td>
                            <td>${school.taluka}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height: 6px;">
                                        <div class="progress-bar" style="width: ${school.completionRate}%"></div>
                                    </div>
                                    <span class="small">${school.completionRate}%</span>
                                </div>
                            </td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height: 6px;">
                                        <div class="progress-bar" style="width: ${school.updateCompliance}%"></div>
                                    </div>
                                    <span class="small">${school.updateCompliance}%</span>
                                </div>
                            </td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height: 6px;">
                                        <div class="progress-bar" style="width: ${school.qualityScore * 10}%"></div>
                                    </div>
                                    <span class="small">${school.qualityScore}/10</span>
                                </div>
                            </td>
                            <td>${school.completedWorks}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <div class="mt-4">
            <h6>Performance Insights</h6>
            <div class="alert alert-info">
                <i class="fas fa-chart-line me-2"></i>
                <strong>Top Performer:</strong> ${reportData.schools[0].name} with ${reportData.schools[0].completionRate}% completion rate<br>
                <strong>Area of Improvement:</strong> ${reportData.schools[reportData.schools.length - 1].name} needs attention with ${reportData.schools[reportData.schools.length - 1].completionRate}% completion rate
            </div>
        </div>
    `;
}

function getMockPerformanceReportData(period, taluka) {
    return {
        averageCompletionRate: 72,
        averageUpdateCompliance: 78,
        averageQualityScore: 7.2,
        schools: [
            { name: 'ZP School Pune', taluka: 'Pune Taluka', completionRate: 92, updateCompliance: 95, qualityScore: 8.5, completedWorks: 12 },
            { name: 'Municipal School Mumbai', taluka: 'Mumbai Taluka', completionRate: 88, updateCompliance: 90, qualityScore: 8.2, completedWorks: 10 },
            { name: 'Girls High School Nagpur', taluka: 'Nagpur Taluka', completionRate: 78, updateCompliance: 82, qualityScore: 7.5, completedWorks: 8 },
            { name: 'Primary School Nashik', taluka: 'Nashik Taluka', completionRate: 65, updateCompliance: 70, qualityScore: 6.8, completedWorks: 6 },
            { name: 'Rural School Pune', taluka: 'Pune Taluka', completionRate: 58, updateCompliance: 62, qualityScore: 6.2, completedWorks: 4 },
            { name: 'Tribal School Nagpur', taluka: 'Nagpur Taluka', completionRate: 45, updateCompliance: 50, qualityScore: 5.5, completedWorks: 3 }
        ]
    };
}

async function generateBlockerReport() {
    const dateRange = document.getElementById('blockerDateRange').value;
    const type = document.getElementById('blockerType').value;
    const priority = document.getElementById('blockerPriority').value;
    const taluka = document.getElementById('blockerTaluka').value;
    
    const reportData = getMockBlockerReportData(dateRange, type, priority, taluka);
    
    const container = document.getElementById('blockerReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Blocker Analytics Report</h5>
            <p class="text-muted">Period: ${dateRange} | Type: ${type === 'all' ? 'All' : type} | Priority: ${priority === 'all' ? 'All' : priority}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.totalBlockers}</div>
                    <div class="kpi-label">Total Blockers</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.resolvedBlockers}</div>
                    <div class="kpi-label">Resolved</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.resolutionRate}%</div>
                    <div class="kpi-label">Resolution Rate</div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="kpi-card">
                    <div class="kpi-value">${reportData.avgResolutionTime} days</div>
                    <div class="kpi-label">Avg. Resolution Time</div>
                </div>
            </div>
        </div>
        
        <div class="row mb-4">
            <div class="col-lg-6">
                <canvas id="blockerTypeChart" height="250"></canvas>
            </div>
            <div class="col-lg-6">
                <div class="blocker-stats">
                    ${reportData.typeBreakdown.map(t => `
                        <div class="blocker-stat-item">
                            <div class="blocker-stat-value">${t.count}</div>
                            <div class="blocker-stat-label">${t.type}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <h6>Blocker Details</h6>
            <table class="table">
                <thead>
                    <tr>
                        <th>Blocker ID</th>
                        <th>Title</th>
                        <th>Work</th>
                        <th>School</th>
                        <th>Type</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Days Open</th>
                    </tr>
                </thead>
                <tbody>
                    ${reportData.blockers.map(b => `
                        <tr>
                            <td>${b.id}</td>
                            <td>${b.title}</td>
                            <td>${b.workCode}</td>
                            <td>${b.school}</td>
                            <td>${b.type}</td>
                            <td><span class="priority-badge priority-${b.priority}">${b.priority}</span></td>
                            <td><span class="status-badge status-${b.status}">${b.status}</span></td>
                            <td>${b.daysOpen}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    const blockerCtx = document.getElementById('blockerTypeChart')?.getContext('2d');
    if (blockerCtx && blockerChart) blockerChart.destroy();
    if (blockerCtx) {
        blockerChart = new Chart(blockerCtx, {
            type: 'pie',
            data: {
                labels: reportData.typeBreakdown.map(t => t.type),
                datasets: [{
                    data: reportData.typeBreakdown.map(t => t.count),
                    backgroundColor: ['#f56565', '#ed8936', '#667eea', '#48bb78', '#9f7aea']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
}

function getMockBlockerReportData(dateRange, type, priority, taluka) {
    return {
        totalBlockers: 23,
        resolvedBlockers: 16,
        resolutionRate: 70,
        avgResolutionTime: 8,
        typeBreakdown: [
            { type: 'Material Shortage', count: 8 },
            { type: 'Labor Availability', count: 6 },
            { type: 'Fund Issues', count: 4 },
            { type: 'Administrative Delay', count: 3 },
            { type: 'Technical Issue', count: 2 }
        ],
        blockers: [
            { id: 'B001', title: 'Material Shortage', workCode: 'SAM-2024-001', school: 'ZP School Pune', type: 'Material Shortage', priority: 'high', status: 'in_progress', daysOpen: 8 },
            { id: 'B002', title: 'Labor Unavailability', workCode: 'SAM-2024-002', school: 'Municipal School Mumbai', type: 'Labor Availability', priority: 'medium', status: 'in_progress', daysOpen: 5 },
            { id: 'B003', title: 'Budget Delay', workCode: 'SAM-2024-003', school: 'Girls High School Nagpur', type: 'Fund Issues', priority: 'high', status: 'escalated', daysOpen: 12 },
            { id: 'B004', title: 'Design Issue', workCode: 'SAM-2024-004', school: 'Primary School Nashik', type: 'Technical Issue', priority: 'medium', status: 'new', daysOpen: 3 }
        ]
    };
}

async function generateExecutiveSummary() {
    const container = document.getElementById('summaryReportContent');
    
    container.innerHTML = `
        <div class="summary-section">
            <div class="summary-title">District Performance Overview</div>
            <div class="row mb-4">
                <div class="col-md-3">
                    <div class="summary-highlight">
                        <div class="highlight-number">156</div>
                        <div>Total Works</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="summary-highlight">
                        <div class="highlight-number">98</div>
                        <div>Completed</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="summary-highlight">
                        <div class="highlight-number">₹1.25Cr</div>
                        <div>Funds Allocated</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="summary-highlight">
                        <div class="highlight-number">70%</div>
                        <div>Utilization Rate</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Key Achievements</div>
            <ul class="list-group mb-3">
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Highest Completion Rate
                    <span class="badge bg-success rounded-pill">Pune Taluka - 67%</span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Most Efficient School
                    <span class="badge bg-success rounded-pill">ZP School Pune</span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Fastest Blocker Resolution
                    <span class="badge bg-success rounded-pill">4.2 days avg.</span>
                </li>
            </ul>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Areas for Improvement</div>
            <ul class="list-group mb-3">
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Update Compliance
                    <span class="badge bg-warning rounded-pill">78%</span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Blocker Resolution Rate
                    <span class="badge bg-warning rounded-pill">70%</span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Underperforming Taluka
                    <span class="badge bg-danger rounded-pill">Nashik Taluka - 59%</span>
                </li>
            </ul>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Recommendations</div>
            <div class="alert alert-success">
                <i class="fas fa-lightbulb me-2"></i>
                <strong>Action Items:</strong><br>
                1. Conduct review meeting with Nashik Taluka Sachiv<br>
                2. Implement automated reminder system for progress updates<br>
                3. Fast-track resolution of pending blockers<br>
                4. Organize training for Clerks on inventory management
            </div>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Next Month Projections</div>
            <div class="row">
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3>+15</h3>
                            <p class="text-muted">New Works Expected</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3>₹25L</h3>
                            <p class="text-muted">Additional Funds</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-body text-center">
                            <h3>85%</h3>
                            <p class="text-muted">Target Completion Rate</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function generateReport() {
    const activeTab = document.querySelector('#reportTabs .nav-link.active').id;
    showToast('Generating report...', 'info');
    setTimeout(() => {
        showToast('Report generated successfully', 'success');
    }, 1500);
}

function exportReport(reportType, format) {
    showToast(`Exporting ${reportType} report as ${format.toUpperCase()}...`, 'info');
    setTimeout(() => {
        showToast(`Report exported successfully`, 'success');
    }, 1500);
}

function printReport(reportType) {
    window.print();
}

function openScheduleModal() {
    const modal = new bootstrap.Modal(document.getElementById('scheduleModal'));
    modal.show();
}

function scheduleReport() {
    const reportType = document.getElementById('scheduleReportType').value;
    const frequency = document.getElementById('scheduleFrequency').value;
    const recipients = document.getElementById('scheduleRecipients').value;
    const format = document.getElementById('scheduleFormat').value;
    
    if (!recipients) {
        showToast('Please enter at least one recipient email', 'error');
        return;
    }
    
    showToast(`Report scheduled successfully. ${reportType} will be sent ${frequency} to ${recipients}`, 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('scheduleModal'));
    modal.hide();
}

function getDateRange(range) {
    const today = new Date();
    let from = new Date();
    
    switch(range) {
        case 'month':
            from.setDate(today.getDate() - 30);
            break;
        case 'quarter':
            from.setMonth(today.getMonth() - 3);
            break;
        case 'year':
            from.setFullYear(today.getFullYear() - 1);
            break;
    }
    
    return {
        from: from.toISOString().split('T')[0],
        to: today.toISOString().split('T')[0]
    };
}

function getTalukaName(id) {
    const talukas = { 1: 'Pune Taluka', 2: 'Mumbai Taluka', 3: 'Nagpur Taluka', 4: 'Nashik Taluka' };
    return talukas[id] || 'Unknown';
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function formatNumber(num) {
    if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function getTalukaList() {
    return [
        { id: 1, name: 'Pune Taluka' },
        { id: 2, name: 'Mumbai Taluka' },
        { id: 3, name: 'Nagpur Taluka' },
        { id: 4, name: 'Nashik Taluka' }
    ];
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