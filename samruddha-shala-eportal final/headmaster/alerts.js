// Head Master Alerts JavaScript
let allAlerts = [], filteredAlerts = [];
let currentPage = 1, currentSort = 'date';
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    await loadComponents();
    await loadAlerts();
    await loadWorkFilter();
    applyFilters();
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

async function loadAlerts() {
    allAlerts = getMockAlerts();
    updateStats();
}

function getMockAlerts() {
    return [
        { id: 'ALT001', type: 'warning', category: 'update', title: 'Update Reminder', message: 'Work SAM-2024-001 (Classroom Repair) needs progress update. Last update was 15 days ago.', workId: 1, workCode: 'SAM-2024-001', status: 'active', read: false, createdAt: '2024-01-28T10:30:00', actionLink: 'work-execution.html?id=1', actionText: 'Update Now' },
        { id: 'ALT002', type: 'info', category: 'blocker', title: 'Blocker Update', message: 'Your reported blocker "Material Shortage" for work SAM-2024-001 is being addressed by Sachiv.', workId: 1, workCode: 'SAM-2024-001', status: 'active', read: false, createdAt: '2024-01-27T14:15:00', actionLink: 'blocker-management.html', actionText: 'View Blocker' },
        { id: 'ALT003', type: 'critical', category: 'update', title: 'Overdue Update Alert', message: 'Work SAM-2024-003 (Toilet Renovation) has not been updated for 18 days. Immediate action required.', workId: 3, workCode: 'SAM-2024-003', status: 'active', read: true, createdAt: '2024-01-26T09:45:00', actionLink: 'work-execution.html?id=3', actionText: 'Update Now' },
        { id: 'ALT004', type: 'info', category: 'verification', title: 'Work Verification', message: 'Work SAM-2024-004 (Electrical Upgrade) has been verified by Sachiv. Handover certificate ready.', workId: 4, workCode: 'SAM-2024-004', status: 'active', read: true, createdAt: '2024-01-25T11:20:00', actionLink: 'work-completion.html', actionText: 'View Certificate' },
        { id: 'ALT005', type: 'success', category: 'completion', title: 'Work Completed', message: 'Work SAM-2024-002 (Library Construction) has been marked as complete and submitted for verification.', workId: 2, workCode: 'SAM-2024-002', status: 'resolved', read: true, createdAt: '2024-01-24T16:30:00', resolvedAt: '2024-01-24T16:30:00' },
        { id: 'ALT006', type: 'warning', category: 'inventory', title: 'Low Stock Alert', message: 'Cement stock is low (45 bags). Minimum required is 50 bags. Please coordinate with Clerk.', status: 'active', read: false, createdAt: '2024-01-23T10:00:00', actionLink: '../clerk/inventory.html', actionText: 'View Inventory' }
    ];
}

function updateStats() {
    document.getElementById('totalAlerts').textContent = allAlerts.length;
    document.getElementById('criticalAlerts').textContent = allAlerts.filter(a => a.type === 'critical').length;
    document.getElementById('warningAlerts').textContent = allAlerts.filter(a => a.type === 'warning').length;
    document.getElementById('infoAlerts').textContent = allAlerts.filter(a => a.type === 'info' || a.type === 'success').length;
}

async function loadWorkFilter() {
    const works = [{ id: 1, code: 'SAM-2024-001' }, { id: 2, code: 'SAM-2024-002' }, { id: 3, code: 'SAM-2024-003' }, { id: 4, code: 'SAM-2024-004' }];
    const select = document.getElementById('filterWork');
    select.innerHTML = '<option value="all">All Works</option>' + works.map(w => `<option value="${w.id}">${w.code}</option>`).join('');
}

function applyFilters() {
    const type = document.getElementById('filterType').value;
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    const work = document.getElementById('filterWork').value;
    const search = document.getElementById('searchInput').value.toLowerCase();
    
    filteredAlerts = [...allAlerts];
    if (type !== 'all') filteredAlerts = filteredAlerts.filter(a => a.type === type);
    if (category !== 'all') filteredAlerts = filteredAlerts.filter(a => a.category === category);
    if (status !== 'all') {
        if (status === 'active') filteredAlerts = filteredAlerts.filter(a => a.status === 'active');
        else if (status === 'read') filteredAlerts = filteredAlerts.filter(a => a.read === true);
        else filteredAlerts = filteredAlerts.filter(a => a.status === 'resolved');
    }
    if (work !== 'all') filteredAlerts = filteredAlerts.filter(a => a.workId == work);
    if (search) filteredAlerts = filteredAlerts.filter(a => a.title.toLowerCase().includes(search) || a.message.toLowerCase().includes(search) || (a.workCode && a.workCode.toLowerCase().includes(search)));
    
    sortAlertsData(currentSort);
    currentPage = 1;
    renderAlerts();
}

function sortAlerts(sortBy) { currentSort = sortBy; sortAlertsData(sortBy); renderAlerts(); }
function sortAlertsData(sortBy) {
    if (sortBy === 'date') filteredAlerts.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    else { const order = { critical: 1, warning: 2, info: 3, success: 4 }; filteredAlerts.sort((a,b) => order[a.type] - order[b.type]); }
}

function renderAlerts() {
    const start = (currentPage-1)*itemsPerPage, end = start+itemsPerPage, page = filteredAlerts.slice(start,end);
    const container = document.getElementById('alertsList');
    if (page.length === 0) { container.innerHTML = '<div class="text-center py-5"><i class="fas fa-bell-slash fa-4x text-muted mb-3"></i><h5 class="text-muted">No alerts found</h5></div>'; renderPagination(0); return; }
    container.innerHTML = page.map(a => `
        <div class="alert-item ${a.type} ${!a.read ? 'unread' : ''}" onclick="viewAlertDetails('${a.id}')">
            <div class="alert-icon ${a.type}"><i class="${a.type === 'critical' ? 'fas fa-exclamation-circle' : a.type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle'}"></i></div>
            <div class="alert-content"><div class="alert-title"><strong>${escapeHtml(a.title)}</strong><span class="category-badge category-${a.category}">${getCategoryName(a.category)}</span></div>
            <div class="alert-message">${escapeHtml(a.message)}</div>
            <div class="alert-meta"><span><i class="far fa-clock"></i> ${formatTimeAgo(a.createdAt)}</span>${a.workCode ? `<span><i class="fas fa-tasks"></i> ${a.workCode}</span>` : ''}</div></div>
            <div class="alert-actions" onclick="event.stopPropagation()">${!a.read ? `<button class="btn btn-sm btn-outline-secondary" onclick="markAsRead('${a.id}')"><i class="fas fa-check"></i></button>` : ''}
            ${a.status === 'active' ? `<button class="btn btn-sm btn-outline-primary" onclick="takeAction('${a.id}')"><i class="fas fa-arrow-right"></i></button>` : ''}
            <button class="btn btn-sm btn-outline-primary" onclick="viewAlertDetails('${a.id}')"><i class="fas fa-eye"></i></button></div></div>`).join('');
    renderPagination(filteredAlerts.length);
}

function renderPagination(total) {
    const pages = Math.ceil(total/itemsPerPage);
    const pagination = document.getElementById('pagination').querySelector('.pagination');
    if (pages <= 1) { pagination.innerHTML = ''; return; }
    let html = `<li class="page-item ${currentPage===1?'disabled':''}"><a class="page-link" href="#" onclick="changePage(${currentPage-1})">Previous</a></li>`;
    for (let i=1; i<=pages; i++) {
        if (i===1 || i===pages || (i>=currentPage-1 && i<=currentPage+1))
            html += `<li class="page-item ${currentPage===i?'active':''}"><a class="page-link" href="#" onclick="changePage(${i})">${i}</a></li>`;
        else if (i===currentPage-2 || i===currentPage+2) html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
    }
    html += `<li class="page-item ${currentPage===pages?'disabled':''}"><a class="page-link" href="#" onclick="changePage(${currentPage+1})">Next</a></li>`;
    pagination.innerHTML = html;
}

function changePage(page) { currentPage = page; renderAlerts(); }
function markAsRead(id) { const a = allAlerts.find(a=>a.id===id); if(a && !a.read) { a.read=true; renderAlerts(); updateStats(); showToast('Alert marked as read','success'); } }
function markAllAsRead() { allAlerts.forEach(a=>{ if(!a.read && a.status==='active') a.read=true; }); renderAlerts(); updateStats(); showToast('All alerts marked as read','success'); }
function takeAction(id) { const a = allAlerts.find(a=>a.id===id); if(a && a.actionLink) window.location.href = a.actionLink; else showToast('Action not available','info'); }

function viewAlertDetails(id) {
    const alert = allAlerts.find(a=>a.id===id);
    if(!alert) return;
    if(!alert.read) markAsRead(id);
    const modalContent = document.getElementById('alertDetailsContent'), modalFooter = document.getElementById('alertModalFooter');
    modalContent.innerHTML = `
        <div class="details-section"><h6>Alert Information</h6><div class="row"><div class="col-md-6"><div class="info-row"><div class="info-label">Alert ID:</div><div class="info-value"><strong>${alert.id}</strong></div></div>
        <div class="info-row"><div class="info-label">Type:</div><div class="info-value"><span class="badge bg-${alert.type==='critical'?'danger':alert.type==='warning'?'warning':'info'}">${alert.type.toUpperCase()}</span></div></div>
        <div class="info-row"><div class="info-label">Category:</div><div class="info-value"><span class="category-badge category-${alert.category}">${getCategoryName(alert.category)}</span></div></div></div>
        <div class="col-md-6"><div class="info-row"><div class="info-label">Created:</div><div class="info-value">${formatDateTime(alert.createdAt)}</div></div>
        <div class="info-row"><div class="info-label">Status:</div><div class="info-value">${alert.status==='resolved'?'<span class="badge bg-success">Resolved</span>':'<span class="badge bg-warning">Active</span>'}</div></div></div></div></div>
        <div class="details-section"><h6>Alert Details</h6><div class="info-row"><div class="info-label">Title:</div><div class="info-value"><strong>${escapeHtml(alert.title)}</strong></div></div>
        <div class="info-row"><div class="info-label">Message:</div><div class="info-value">${escapeHtml(alert.message)}</div></div></div>
        ${alert.workCode ? `<div class="details-section"><h6>Related Work</h6><div class="info-row"><div class="info-label">Work Code:</div><div class="info-value">${alert.workCode}</div></div></div>` : ''}`;
    modalFooter.innerHTML = `<button class="btn btn-secondary" data-bs-dismiss="modal">Close</button>${alert.actionLink ? `<button class="btn btn-primary" onclick="window.location.href='${alert.actionLink}'"><i class="fas fa-arrow-right me-2"></i>${alert.actionText}</button>` : ''}`;
    new bootstrap.Modal(document.getElementById('alertDetailsModal')).show();
}

function resetFilters() {
    document.getElementById('filterType').value='all'; document.getElementById('filterCategory').value='all';
    document.getElementById('filterStatus').value='all'; document.getElementById('filterWork').value='all';
    document.getElementById('searchInput').value=''; applyFilters();
}
function refreshData() { showToast('Refreshing...','info'); setTimeout(()=>{ loadAlerts(); applyFilters(); showToast('Data refreshed','success'); },500); }
function getCategoryName(c) { const map={update:'Update Reminder',blocker:'Blocker',verification:'Verification',completion:'Completion',inventory:'Low Stock'}; return map[c]||c; }
function formatTimeAgo(d) { const date=new Date(d), now=new Date(), diff=Math.floor((now-date)/1000); if(diff<60) return 'Just now'; if(diff<3600) return Math.floor(diff/60)+' minutes ago'; if(diff<86400) return Math.floor(diff/3600)+' hours ago'; if(diff<604800) return Math.floor(diff/86400)+' days ago'; return date.toLocaleDateString('en-IN'); }
function formatDateTime(d) { return new Date(d).toLocaleString('en-IN'); }
function escapeHtml(t) { if(!t) return ''; const div=document.createElement('div'); div.textContent=t; return div.innerHTML; }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;}