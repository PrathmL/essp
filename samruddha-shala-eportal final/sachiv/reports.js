// Sachiv Reports JavaScript
let workChart, financialChart, performanceChart, blockerChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadSchoolFilters();
    await generateWorkReport();
    await generateFinancialReport();
    await generatePerformanceReport();
    await generateBlockerReport();
    await generateTalukaSummary();
    setupDateRangeListeners();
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

async function loadSchoolFilters() {
    const schools = getSchoolsInTaluka();
    
    document.getElementById('workSchool').innerHTML = '<option value="all">All Schools</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    document.getElementById('financialSchool').innerHTML = '<option value="all">All Schools</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    document.getElementById('performanceSchool').innerHTML = '<option value="all">All Schools</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
    document.getElementById('blockerSchool').innerHTML = '<option value="all">All Schools</option>' + 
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

function setupDateRangeListeners() {
    document.getElementById('workDateRange').addEventListener('change', function() {
        const isCustom = this.value === 'custom';
        document.getElementById('workFromDateDiv').style.display = isCustom ? 'block' : 'none';
        document.getElementById('workToDateDiv').style.display = isCustom ? 'block' : 'none';
        if (!isCustom) generateWorkReport();
    });
    
    document.getElementById('workFromDate').addEventListener('change', generateWorkReport);
    document.getElementById('workToDate').addEventListener('change', generateWorkReport);
    
    // Set default dates
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setDate(today.getDate() - 30);
    document.getElementById('workFromDate').value = monthAgo.toISOString().split('T')[0];
    document.getElementById('workToDate').value = today.toISOString().split('T')[0];
}

function toggleCustomDate(reportType) {
    // Handled in setupDateRangeListeners
}

async function generateWorkReport() {
    const dateRange = document.getElementById('workDateRange').value;
    const school = document.getElementById('workSchool').value;
    const includeStages = document.getElementById('includeStages').checked;
    
    let fromDate, toDate;
    if (dateRange === 'custom') {
        fromDate = document.getElementById('workFromDate').value;
        toDate = document.getElementById('workToDate').value;
    } else {
        const dates = getDateRange(dateRange);
        fromDate = dates.from;
        toDate = dates.to;
    }
    
    const reportData = getMockWorkReportData(school, fromDate, toDate);
    const container = document.getElementById('workReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Work Completion Report - Pune Taluka</h5>
            <p class="text-muted">Period: ${formatDate(fromDate)} to ${formatDate(toDate)} | School: ${school === 'all' ? 'All Schools' : getSchoolName(school)}</p>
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
                        <th>School</th>
                        <th>Total Works</th>
                        <th>Completed</th>
                        <th>In Progress</th>
                        <th>Completion Rate</th>
                        <th>Avg. Duration</th>
                    </thead>
                <tbody>
                    ${reportData.schoolBreakdown.map(s => `
                        <tr>
                            <td><strong>${s.name}</strong></td>
                            <td>${s.total}</td>
                            <td>${s.completed}</td>
                            <td>${s.inProgress}</td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1 progress-sm">
                                        <div class="progress-bar" style="width: ${s.completionRate}%"></div>
                                    </div>
                                    <span class="small">${s.completionRate}%</span>
                                </div>
                            </td>
                            <td>${s.avgDuration} days</td>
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
                            </thead>
                            <tbody>
                                ${reportData.stageAnalysis.map(s => `
                                    <tr>
                                        <td>${s.name}</td>
                                        <td>${s.worksCount}</td>
                                        <td>${s.avgTime} days</td>
                                        <td>
                                            <div class="progress progress-sm">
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
    const statusCtx = document.getElementById('workStatusChart')?.getContext('2d');
    if (statusCtx) {
        new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'In Progress', 'Not Started', 'On Hold'],
                datasets: [{ data: [reportData.completedWorks, 12, 8, 4], backgroundColor: ['#48bb78', '#667eea', '#ed8936', '#f56565'] }]
            },
            options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'bottom' } } }
        });
    }
    
    const trendCtx = document.getElementById('workTrendChart')?.getContext('2d');
    if (trendCtx) {
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{ label: 'Works Completed', data: [5, 8, 12, 15, 18, 22], borderColor: '#667eea', fill: true }]
            },
            options: { responsive: true, maintainAspectRatio: true }
        });
    }
}

function getMockWorkReportData(school, fromDate, toDate) {
    return {
        totalWorks: 42,
        completedWorks: 28,
        completionRate: 67,
        averageDuration: 42,
        schoolBreakdown: [
            { name: 'ZP School Pune', total: 12, completed: 11, inProgress: 1, completionRate: 92, avgDuration: 35 },
            { name: 'Municipal School Pune', total: 10, completed: 8, inProgress: 2, completionRate: 80, avgDuration: 40 },
            { name: 'Girls High School Pune', total: 8, completed: 6, inProgress: 2, completionRate: 75, avgDuration: 45 },
            { name: 'Primary School Pune', total: 6, completed: 4, inProgress: 2, completionRate: 67, avgDuration: 48 },
            { name: 'Rural School Pune', total: 6, completed: 2, inProgress: 4, completionRate: 33, avgDuration: 52 }
        ],
        stageAnalysis: [
            { name: 'Foundation', worksCount: 15, avgTime: 12, completionRate: 85 },
            { name: 'Structure', worksCount: 12, avgTime: 18, completionRate: 70 },
            { name: 'Finishing', worksCount: 8, avgTime: 15, completionRate: 55 }
        ]
    };
}

async function generateFinancialReport() {
    const year = document.getElementById('financialYear').value;
    const quarter = document.getElementById('financialQuarter').value;
    const school = document.getElementById('financialSchool').value;
    
    const reportData = getMockFinancialReportData(year, quarter, school);
    const container = document.getElementById('financialReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Financial Report - Pune Taluka</h5>
            <p class="text-muted">Year: ${year} | Quarter: ${quarter === 'all' ? 'Full Year' : quarter} | School: ${school === 'all' ? 'All Schools' : getSchoolName(school)}</p>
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
                            <tr><th>Fund Source</th><th>Allocated</th><th>Utilized</th><th>Remaining</th></tr>
                        </thead>
                        <tbody>
                            ${reportData.fundSources.map(f => `
                                <tr><td>${f.name}</td><td>₹${formatNumber(f.allocated)}</td><td>₹${formatNumber(f.utilized)}</td><td>₹${formatNumber(f.allocated - f.utilized)}</td></tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <h6>School-wise Financial Summary</h6>
            <table class="table">
                <thead><tr><th>School</th><th>Allocated</th><th>Utilized</th><th>Utilization %</th><th>Works Completed</th></tr></thead>
                <tbody>
                    ${reportData.schoolSummary.map(s => `
                        <tr><td><strong>${s.name}</strong></td><td>₹${formatNumber(s.allocated)}</td><td>₹${formatNumber(s.utilized)}</td>
                        <td><div class="progress progress-sm"><div class="progress-bar" style="width: ${s.utilizationRate}%"></div></div>${s.utilizationRate}%</td>
                        <td>${s.completedWorks}</td></tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    const ctx = document.getElementById('financialChart')?.getContext('2d');
    if (ctx) {
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: reportData.schoolSummary.map(s => s.name),
                datasets: [
                    { label: 'Allocated', data: reportData.schoolSummary.map(s => s.allocated), backgroundColor: '#667eea' },
                    { label: 'Utilized', data: reportData.schoolSummary.map(s => s.utilized), backgroundColor: '#48bb78' }
                ]
            },
            options: { responsive: true, scales: { y: { ticks: { callback: v => '₹' + formatNumber(v) } } } }
        });
    }
}

function getMockFinancialReportData(year, quarter, school) {
    return {
        totalAllocated: 3500000,
        totalUtilized: 2450000,
        utilizationRate: 70,
        fundSources: [
            { name: 'Government Grant', allocated: 2500000, utilized: 1800000 },
            { name: 'School Fund', allocated: 800000, utilized: 550000 },
            { name: 'Donations', allocated: 200000, utilized: 100000 }
        ],
        schoolSummary: [
            { name: 'ZP School Pune', allocated: 800000, utilized: 720000, utilizationRate: 90, completedWorks: 11 },
            { name: 'Municipal School Pune', allocated: 700000, utilized: 560000, utilizationRate: 80, completedWorks: 8 },
            { name: 'Girls High School Pune', allocated: 600000, utilized: 420000, utilizationRate: 70, completedWorks: 6 },
            { name: 'Primary School Pune', allocated: 500000, utilized: 300000, utilizationRate: 60, completedWorks: 4 },
            { name: 'Rural School Pune', allocated: 400000, utilized: 160000, utilizationRate: 40, completedWorks: 2 }
        ]
    };
}

async function generatePerformanceReport() {
    const period = document.getElementById('performancePeriod').value;
    const sortBy = document.getElementById('performanceSort').value;
    const school = document.getElementById('performanceSchool').value;
    
    const reportData = getMockPerformanceReportData();
    let sortedSchools = [...reportData.schools];
    if (sortBy === 'completion') sortedSchools.sort((a,b) => b.completionRate - a.completionRate);
    else if (sortBy === 'updates') sortedSchools.sort((a,b) => b.updateCompliance - a.updateCompliance);
    else sortedSchools.sort((a,b) => b.qualityScore - a.qualityScore);
    
    if (school !== 'all') sortedSchools = sortedSchools.filter(s => s.id == school);
    
    const container = document.getElementById('performanceReportContent');
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>School Performance Ranking - Pune Taluka</h5>
            <p class="text-muted">Period: ${period} | Sorted by: ${sortBy === 'completion' ? 'Completion Rate' : sortBy === 'updates' ? 'Update Compliance' : 'Quality Score'}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-4"><div class="kpi-card"><div class="kpi-value">${reportData.avgCompletionRate}%</div><div class="kpi-label">Avg. Completion Rate</div></div></div>
            <div class="col-md-4"><div class="kpi-card"><div class="kpi-value">${reportData.avgUpdateCompliance}%</div><div class="kpi-label">Avg. Update Compliance</div></div></div>
            <div class="col-md-4"><div class="kpi-card"><div class="kpi-value">${reportData.avgQualityScore}/10</div><div class="kpi-label">Avg. Quality Score</div></div></div>
        </div>
        
        <div class="table-container">
            <table class="table ranking-table">
                <thead><tr><th>Rank</th><th>School</th><th>Completion Rate</th><th>Update Compliance</th><th>Quality Score</th><th>Works Completed</th></tr></thead>
                <tbody>
                    ${sortedSchools.map((s, idx) => `
                        <tr class="${idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : ''}">
                            <td>${idx === 0 ? '<i class="fas fa-trophy medal medal-gold"></i>' : idx === 1 ? '<i class="fas fa-trophy medal medal-silver"></i>' : idx === 2 ? '<i class="fas fa-trophy medal medal-bronze"></i>' : idx+1}</td>
                            <td><strong>${s.name}</strong></td>
                            <td><div class="progress progress-sm"><div class="progress-bar" style="width: ${s.completionRate}%"></div></div>${s.completionRate}%</td>
                            <td><div class="progress progress-sm"><div class="progress-bar" style="width: ${s.updateCompliance}%"></div></div>${s.updateCompliance}%</td>
                            <td><div class="progress progress-sm"><div class="progress-bar bg-warning" style="width: ${s.qualityScore * 10}%"></div></div>${s.qualityScore}/10</td>
                            <td>${s.completedWorks}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function getMockPerformanceReportData() {
    return {
        avgCompletionRate: 69,
        avgUpdateCompliance: 72,
        avgQualityScore: 7.2,
        schools: [
            { id: 1, name: 'ZP School Pune', completionRate: 92, updateCompliance: 95, qualityScore: 8.5, completedWorks: 11 },
            { id: 2, name: 'Municipal School Pune', completionRate: 80, updateCompliance: 85, qualityScore: 7.8, completedWorks: 8 },
            { id: 3, name: 'Girls High School Pune', completionRate: 75, updateCompliance: 70, qualityScore: 7.2, completedWorks: 6 },
            { id: 4, name: 'Primary School Pune', completionRate: 67, updateCompliance: 60, qualityScore: 6.5, completedWorks: 4 },
            { id: 5, name: 'Rural School Pune', completionRate: 33, updateCompliance: 45, qualityScore: 5.5, completedWorks: 2 }
        ]
    };
}

async function generateBlockerReport() {
    const dateRange = document.getElementById('blockerDateRange').value;
    const type = document.getElementById('blockerType').value;
    const school = document.getElementById('blockerSchool').value;
    
    const reportData = getMockBlockerReportData(dateRange, type, school);
    const container = document.getElementById('blockerReportContent');
    
    container.innerHTML = `
        <div class="report-header mb-4">
            <h5>Blocker Analytics Report - Pune Taluka</h5>
            <p class="text-muted">Period: ${dateRange} | Type: ${type === 'all' ? 'All' : type} | School: ${school === 'all' ? 'All Schools' : getSchoolName(school)}</p>
        </div>
        
        <div class="row mb-4">
            <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${reportData.totalBlockers}</div><div class="kpi-label">Total Blockers</div></div></div>
            <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${reportData.resolvedBlockers}</div><div class="kpi-label">Resolved</div></div></div>
            <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${reportData.resolutionRate}%</div><div class="kpi-label">Resolution Rate</div></div></div>
            <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${reportData.avgResolutionTime} days</div><div class="kpi-label">Avg. Resolution Time</div></div></div>
        </div>
        
        <div class="row mb-4">
            <div class="col-lg-6"><canvas id="blockerTypeChart" height="250"></canvas></div>
            <div class="col-lg-6"><div class="blocker-stats">${reportData.typeBreakdown.map(t => `<div class="blocker-stat-item"><div class="blocker-stat-value">${t.count}</div><div class="blocker-stat-label">${t.type}</div></div>`).join('')}</div></div>
        </div>
        
        <div class="table-container">
            <table class="table">
                <thead><tr><th>Blocker ID</th><th>Title</th><th>Work</th><th>School</th><th>Type</th><th>Priority</th><th>Status</th><th>Days Open</th></tr></thead>
                <tbody>${reportData.blockers.map(b => `<tr><td>${b.id}</td><td>${b.title}</td><td>${b.workCode}</td><td>${b.school}</td><td>${b.type}</td><td><span class="badge bg-${b.priority === 'high' ? 'danger' : b.priority === 'medium' ? 'warning' : 'info'}">${b.priority}</span></td><td><span class="badge bg-${b.status === 'resolved' ? 'success' : 'warning'}">${b.status}</span></td><td>${b.daysOpen}</td></tr>`).join('')}</tbody>
            </table>
        </div>
    `;
    
    const ctx = document.getElementById('blockerTypeChart')?.getContext('2d');
    if (ctx) {
        new Chart(ctx, {
            type: 'pie',
            data: { labels: reportData.typeBreakdown.map(t => t.type), datasets: [{ data: reportData.typeBreakdown.map(t => t.count), backgroundColor: ['#f56565', '#ed8936', '#667eea', '#48bb78'] }] },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
    }
}

function getMockBlockerReportData(dateRange, type, school) {
    return {
        totalBlockers: 12,
        resolvedBlockers: 8,
        resolutionRate: 67,
        avgResolutionTime: 7,
        typeBreakdown: [
            { type: 'Material Shortage', count: 5 },
            { type: 'Labor Availability', count: 3 },
            { type: 'Fund Issues', count: 2 },
            { type: 'Administrative Delay', count: 2 }
        ],
        blockers: [
            { id: 'B001', title: 'Material Shortage', workCode: 'SAM-2024-001', school: 'ZP School Pune', type: 'Material Shortage', priority: 'high', status: 'in_progress', daysOpen: 8 },
            { id: 'B002', title: 'Labor Unavailability', workCode: 'SAM-2024-002', school: 'Municipal School Pune', type: 'Labor Availability', priority: 'medium', status: 'in_progress', daysOpen: 5 },
            { id: 'B003', title: 'Budget Delay', workCode: 'SAM-2024-003', school: 'Girls High School Pune', type: 'Fund Issues', priority: 'high', status: 'escalated', daysOpen: 12 }
        ]
    };
}

async function generateTalukaSummary() {
    const container = document.getElementById('summaryReportContent');
    container.innerHTML = `
        <div class="summary-section">
            <div class="summary-title">Pune Taluka - Executive Summary</div>
            <div class="row mb-4">
                <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">42</div><div>Total Works</div></div></div>
                <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">28</div><div>Completed</div></div></div>
                <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">₹35L</div><div>Funds Allocated</div></div></div>
                <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">70%</div><div>Utilization Rate</div></div></div>
            </div>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Key Achievements</div>
            <ul class="list-group mb-3">
                <li class="list-group-item d-flex justify-content-between"><span>Highest Completion Rate</span><span class="badge bg-success">ZP School Pune - 92%</span></li>
                <li class="list-group-item d-flex justify-content-between"><span>Most Improved School</span><span class="badge bg-success">Municipal School Pune (+15%)</span></li>
                <li class="list-group-item d-flex justify-content-between"><span>Fastest Blocker Resolution</span><span class="badge bg-success">5.2 days avg.</span></li>
            </ul>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Areas for Improvement</div>
            <ul class="list-group mb-3">
                <li class="list-group-item d-flex justify-content-between"><span>Update Compliance</span><span class="badge bg-warning">72%</span></li>
                <li class="list-group-item d-flex justify-content-between"><span>Blocker Resolution Rate</span><span class="badge bg-warning">67%</span></li>
                <li class="list-group-item d-flex justify-content-between"><span>Underperforming School</span><span class="badge bg-danger">Rural School Pune - 33%</span></li>
            </ul>
        </div>
        
        <div class="summary-section">
            <div class="summary-title">Recommendations</div>
            <div class="alert alert-success">
                <i class="fas fa-lightbulb me-2"></i>
                <strong>Action Items:</strong><br>
                1. Conduct review meeting with Rural School Pune<br>
                2. Implement automated reminder system for progress updates<br>
                3. Fast-track resolution of pending blockers<br>
                4. Organize training for Clerks on inventory management
            </div>
        </div>
    `;
}

function generateReport() {
    showToast('Generating report...', 'info');
    setTimeout(() => showToast('Report generated successfully', 'success'), 1500);
}

function exportReport(reportType, format) {
    showToast(`Exporting ${reportType} report as ${format.toUpperCase()}...`, 'info');
    setTimeout(() => showToast(`Report exported successfully`, 'success'), 1500);
}

function printReport(reportType) {
    window.print();
}

function scheduleReport() {
    const modal = new bootstrap.Modal(document.getElementById('scheduleModal'));
    modal.show();
}

function confirmSchedule() {
    const reportType = document.getElementById('scheduleReportType').value;
    const frequency = document.getElementById('scheduleFrequency').value;
    const recipients = document.getElementById('scheduleRecipients').value;
    if (!recipients) { showToast('Please enter recipient emails', 'error'); return; }
    showToast(`Report scheduled successfully. ${reportType} will be sent ${frequency}`, 'success');
    bootstrap.Modal.getInstance(document.getElementById('scheduleModal')).hide();
}

function getDateRange(range) {
    const today = new Date();
    let from = new Date();
    if (range === 'month') from.setDate(today.getDate() - 30);
    else if (range === 'quarter') from.setMonth(today.getMonth() - 3);
    else if (range === 'year') from.setFullYear(today.getFullYear() - 1);
    return { from: from.toISOString().split('T')[0], to: today.toISOString().split('T')[0] };
}

function getSchoolName(id) { const schools = {1:'ZP School Pune',2:'Municipal School Pune',3:'Girls High School Pune',4:'Primary School Pune',5:'Rural School Pune'}; return schools[id] || 'Unknown'; }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A'; }
function formatNumber(n) { if(n>=10000000) return (n/10000000).toFixed(1)+'Cr'; if(n>=100000) return (n/100000).toFixed(1)+'L'; if(n>=1000) return (n/1000).toFixed(1)+'K'; return n.toString(); }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;}