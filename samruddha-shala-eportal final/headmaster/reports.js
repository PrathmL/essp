// Head Master Reports JavaScript
let worksData = [], financialData = [], performanceData = {};

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    await loadComponents();
    await loadData();
    setupDateListeners();
    await generateWorkReport();
    await generateFinancialReport();
    await generatePerformanceReport();
    await generateSchoolSummary();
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

async function loadData() {
    worksData = getMockWorksData();
    financialData = getMockFinancialData();
    performanceData = getMockPerformanceData();
}

function getMockWorksData() {
    return [
        { code: 'SAM-2024-001', title: 'Classroom Repair', type: 'Repair', status: 'completed', startDate: '2024-01-15', completionDate: '2024-02-10', progress: 100, fundAllocated: 500000, fundUtilized: 475000 },
        { code: 'SAM-2024-002', title: 'Library Construction', type: 'New Construction', status: 'in_progress', startDate: '2024-01-10', expectedCompletion: '2024-04-10', progress: 25, fundAllocated: 1100000, fundUtilized: 275000 },
        { code: 'SAM-2024-003', title: 'Toilet Renovation', type: 'Renovation', status: 'in_progress', startDate: '2024-01-18', expectedCompletion: '2024-02-28', progress: 15, fundAllocated: 125000, fundUtilized: 18750 },
        { code: 'SAM-2024-004', title: 'Electrical Upgrade', type: 'Upgrade', status: 'completed', startDate: '2024-01-05', completionDate: '2024-02-01', progress: 100, fundAllocated: 350000, fundUtilized: 342000 }
    ];
}

function getMockFinancialData() {
    return { totalAllocated: 2075000, totalUtilized: 1110750, utilizationRate: 53.5, works: worksData };
}

function getMockPerformanceData() {
    return {
        monthlyProgress: [15, 22, 30, 38, 45, 52],
        updateCompliance: [80, 85, 82, 88, 90, 85],
        qualityScores: { 'Classroom Repair': 8.5, 'Library Construction': 7.8, 'Toilet Renovation': 7.2, 'Electrical Upgrade': 9.0 }
    };
}

function setupDateListeners() {
    const range = document.getElementById('workDateRange');
    range.onchange = function() {
        const isCustom = this.value === 'custom';
        document.getElementById('fromDateDiv').style.display = isCustom ? 'block' : 'none';
        document.getElementById('toDateDiv').style.display = isCustom ? 'block' : 'none';
        if (!isCustom) generateWorkReport();
    };
    document.getElementById('fromDate').onchange = generateWorkReport;
    document.getElementById('toDate').onchange = generateWorkReport;
    const today = new Date(), monthAgo = new Date(); monthAgo.setDate(today.getDate()-30);
    document.getElementById('fromDate').value = monthAgo.toISOString().slice(0,10);
    document.getElementById('toDate').value = today.toISOString().slice(0,10);
}

async function generateWorkReport() {
    const range = document.getElementById('workDateRange').value;
    const status = document.getElementById('workStatus').value;
    let from, to;
    if (range === 'custom') { from = document.getElementById('fromDate').value; to = document.getElementById('toDate').value; }
    else { const dates = getDateRange(range); from = dates.from; to = dates.to; }
    
    let filtered = worksData.filter(w => (!from || w.startDate >= from) && (!to || w.startDate <= to));
    if (status !== 'all') filtered = filtered.filter(w => w.status === status);
    
    const completed = filtered.filter(w => w.status === 'completed').length;
    const inProgress = filtered.filter(w => w.status === 'in_progress').length;
    const total = filtered.length;
    const avgProgress = total ? Math.round(filtered.reduce((s,w)=>s+w.progress,0)/total) : 0;
    
    const container = document.getElementById('workReportContent');
    container.innerHTML = `
        <div class="row mb-4"><div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${total}</div><div class="kpi-label">Total Works</div></div></div>
        <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${completed}</div><div class="kpi-label">Completed</div></div></div>
        <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${inProgress}</div><div class="kpi-label">In Progress</div></div></div>
        <div class="col-md-3"><div class="kpi-card"><div class="kpi-value">${avgProgress}%</div><div class="kpi-label">Avg Progress</div></div></div></div>
        <div class="table-container"><table class="table"><thead><tr><th>Work Code</th><th>Title</th><th>Type</th><th>Status</th><th>Start Date</th><th>Progress</th></tr></thead>
        <tbody>${filtered.map(w => `<tr><td><strong>${w.code}</strong></td><td>${escapeHtml(w.title)}</td><td>${w.type}</td>
        <td><span class="badge ${w.status==='completed'?'bg-success':'bg-primary'}">${w.status==='completed'?'Completed':'In Progress'}</span></td>
        <td>${formatDate(w.startDate)}</td><td><div class="progress"><div class="progress-bar" style="width:${w.progress}%"></div></div>${w.progress}%</td></tr>`).join('')}</tbody></table></div>`;
}

async function generateFinancialReport() {
    const year = document.getElementById('financialYear').value;
    const type = document.getElementById('financialType').value;
    let filtered = worksData;
    if (type !== 'all') filtered = filtered.filter(w => w.status === type);
    const totalAllocated = filtered.reduce((s,w)=>s+w.fundAllocated,0);
    const totalUtilized = filtered.reduce((s,w)=>s+w.fundUtilized,0);
    const utilization = totalAllocated ? ((totalUtilized/totalAllocated)*100).toFixed(1) : 0;
    
    const container = document.getElementById('financialReportContent');
    container.innerHTML = `
        <div class="row mb-4"><div class="col-md-4"><div class="kpi-card"><div class="kpi-value">₹${formatNumber(totalAllocated)}</div><div class="kpi-label">Total Allocated</div></div></div>
        <div class="col-md-4"><div class="kpi-card"><div class="kpi-value">₹${formatNumber(totalUtilized)}</div><div class="kpi-label">Total Utilized</div></div></div>
        <div class="col-md-4"><div class="kpi-card"><div class="kpi-value">${utilization}%</div><div class="kpi-label">Utilization Rate</div></div></div></div>
        <div class="table-container"><table class="table"><thead><tr><th>Work Code</th><th>Title</th><th>Allocated (₹)</th><th>Utilized (₹)</th><th>Remaining (₹)</th><th>Utilization</th></tr></thead>
        <tbody>${filtered.map(w => `<tr><td><strong>${w.code}</strong></td><td>${escapeHtml(w.title)}</td>
        <td>₹${formatNumber(w.fundAllocated)}</td><td>₹${formatNumber(w.fundUtilized)}</td>
        <td>₹${formatNumber(w.fundAllocated-w.fundUtilized)}</td>
        <td><div class="progress"><div class="progress-bar" style="width:${(w.fundUtilized/w.fundAllocated*100)}%"></div></div>${Math.round(w.fundUtilized/w.fundAllocated*100)}%</td></tr>`).join('')}</tbody></table></div>`;
}

async function generatePerformanceReport() {
    const period = document.getElementById('performancePeriod').value;
    const metric = document.getElementById('performanceMetric').value;
    const months = ['Jan','Feb','Mar','Apr','May','Jun'];
    const data = metric === 'progress' ? performanceData.monthlyProgress : performanceData.updateCompliance;
    
    const container = document.getElementById('performanceReportContent');
    container.innerHTML = `
        <div class="row mb-4"><div class="col-md-12"><canvas id="performanceChart" height="300"></canvas></div></div>
        <div class="row"><div class="col-md-6"><div class="card"><div class="card-header">Quality Scores</div><div class="card-body">
        ${Object.entries(performanceData.qualityScores).map(([work,score]) => `<div class="mb-2"><strong>${work}:</strong> ${score}/10 <div class="progress"><div class="progress-bar bg-warning" style="width:${score*10}%"></div></div></div>`).join('')}</div></div></div>
        <div class="col-md-6"><div class="card"><div class="card-header">Recommendations</div><div class="card-body"><ul><li>Continue regular updates to maintain compliance</li><li>Address quality issues in ongoing works</li><li>Schedule timely inspections for completed works</li></ul></div></div></div></div>`;
    
    const ctx = document.getElementById('performanceChart')?.getContext('2d');
    if (ctx) new Chart(ctx, { type: 'line', data: { labels: months, datasets: [{ label: metric === 'progress' ? 'Progress Rate (%)' : 'Update Compliance (%)', data: data, borderColor: '#667eea', fill: true }] }, options: { responsive: true } });
}

async function generateSchoolSummary() {
    const totalWorks = worksData.length;
    const completed = worksData.filter(w=>w.status==='completed').length;
    const inProgress = worksData.filter(w=>w.status==='in_progress').length;
    const totalAllocated = worksData.reduce((s,w)=>s+w.fundAllocated,0);
    const totalUtilized = worksData.reduce((s,w)=>s+w.fundUtilized,0);
    const avgProgress = Math.round(worksData.reduce((s,w)=>s+w.progress,0)/totalWorks);
    
    const container = document.getElementById('summaryReportContent');
    container.innerHTML = `
        <div class="summary-section"><div class="summary-title">ZP School Pune - Executive Summary</div>
        <div class="row mb-4"><div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">${totalWorks}</div><div>Total Works</div></div></div>
        <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">${completed}</div><div>Completed</div></div></div>
        <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">₹${formatNumber(totalAllocated)}</div><div>Funds Allocated</div></div></div>
        <div class="col-md-3"><div class="summary-highlight"><div class="highlight-number">${avgProgress}%</div><div>Avg Progress</div></div></div></div></div>
        <div class="summary-section"><div class="summary-title">Key Achievements</div><ul class="list-group"><li class="list-group-item">✓ Electrical Upgrade completed ahead of schedule</li><li class="list-group-item">✓ 100% update compliance maintained for last 3 months</li><li class="list-group-item">✓ Quality score average: 8.1/10</li></ul></div>
        <div class="summary-section"><div class="summary-title">Areas for Improvement</div><ul class="list-group"><li class="list-group-item">⚠ Toilet Renovation - progress delayed (15%)</li><li class="list-group-item">⚠ Library Construction - update frequency needs improvement</li></ul></div>
        <div class="summary-section"><div class="summary-title">Next Steps</div><div class="alert alert-success"><i class="fas fa-lightbulb me-2"></i><strong>Action Items:</strong><br>1. Complete pending work updates for ongoing works<br>2. Coordinate with Clerk for material availability<br>3. Schedule inspection for completed works</div></div>`;
}

function generateReport() { showToast('Generating report...','info'); setTimeout(()=>showToast('Report generated','success'),1500); }
function exportReport(type,format) { showToast(`Exporting ${type} as ${format.toUpperCase()}...`,'info'); setTimeout(()=>showToast('Export completed','success'),1500); }
function printReport() { window.print(); }
function scheduleReport() { new bootstrap.Modal(document.getElementById('scheduleModal')).show(); }
function confirmSchedule() { const emails = document.getElementById('scheduleEmails').value; if(!emails) { showToast('Enter recipient emails','error'); return; } showToast('Report scheduled','success'); bootstrap.Modal.getInstance(document.getElementById('scheduleModal')).hide(); }
function getDateRange(r) { const t=new Date(), f=new Date(); if(r==='month') f.setDate(t.getDate()-30); else if(r==='quarter') f.setMonth(t.getMonth()-3); else f.setFullYear(t.getFullYear()-1); return { from: f.toISOString().slice(0,10), to: t.toISOString().slice(0,10) }; }
function toggleCustomDate() { const isCustom = document.getElementById('workDateRange').value === 'custom'; document.getElementById('fromDateDiv').style.display = isCustom ? 'block' : 'none'; document.getElementById('toDateDiv').style.display = isCustom ? 'block' : 'none'; if(!isCustom) generateWorkReport(); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A'; }
function formatNumber(n) { if(n>=100000) return (n/100000).toFixed(1)+'L'; if(n>=1000) return (n/1000).toFixed(1)+'K'; return n.toString(); }
function escapeHtml(t) { if(!t) return ''; const div=document.createElement('div'); div.textContent=t; return div.innerHTML; }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;}