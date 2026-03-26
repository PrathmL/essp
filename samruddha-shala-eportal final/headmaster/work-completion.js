// Head Master Work Completion JavaScript
let readyWorks = [];
let pendingVerification = [];
let punchItems = [];
let completedWorks = [];
let completionPhotos = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    await loadComponents();
    await loadData();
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
    readyWorks = getMockReadyWorks();
    pendingVerification = getMockPendingVerification();
    punchItems = getMockPunchItems();
    completedWorks = getMockCompletedWorks();
    updateStats();
    renderReadyTable();
    renderVerificationTable();
    renderPunchList();
    renderCompletedTable();
}

function getMockReadyWorks() {
    return [
        { id: 1, code: 'SAM-2024-001', title: 'Classroom Repair', progress: 95, fundAllocated: 500000, fundUtilized: 475000, lastUpdate: '2024-02-10' },
        { id: 2, code: 'SAM-2024-002', title: 'Library Construction', progress: 92, fundAllocated: 1100000, fundUtilized: 1020000, lastUpdate: '2024-02-08' }
    ];
}

function getMockPendingVerification() {
    return [
        { id: 3, code: 'SAM-2024-003', title: 'Toilet Renovation', completionDate: '2024-02-05', daysPending: 20, status: 'pending_verification' }
    ];
}

function getMockPunchItems() {
    return [
        { id: 1, workId: 3, workCode: 'SAM-2024-003', workTitle: 'Toilet Renovation', description: 'Door alignment needs adjustment', location: 'Main toilet block', severity: 'minor', status: 'open', dueDate: '2024-02-20' },
        { id: 2, workId: 3, workCode: 'SAM-2024-003', workTitle: 'Toilet Renovation', description: 'Paint touch-up required on exterior wall', location: 'Exterior wall', severity: 'minor', status: 'open', dueDate: '2024-02-22' }
    ];
}

function getMockCompletedWorks() {
    return [
        { id: 4, code: 'SAM-2024-004', title: 'Electrical Upgrade', completionDate: '2024-02-01', handoverDate: '2024-02-05', certificateUrl: '#' }
    ];
}

function updateStats() {
    document.getElementById('readyForCompletion').textContent = readyWorks.length;
    document.getElementById('pendingVerification').textContent = pendingVerification.length;
    document.getElementById('punchItems').textContent = punchItems.filter(i => i.status === 'open').length;
    document.getElementById('completedWorks').textContent = completedWorks.length;
}

function renderReadyTable() {
    const tbody = document.getElementById('readyTableBody');
    if (readyWorks.length === 0) { tbody.innerHTML = '发展<td colspan="6" class="text-center">No works ready for completion发展发展'; return; }
    tbody.innerHTML = readyWorks.map(w => `
        <tr><td><strong>${w.code}</strong></td><td>${escapeHtml(w.title)}</td>
        <td><div class="progress" style="height: 6px;"><div class="progress-bar" style="width: ${w.progress}%"></div></div>${w.progress}%</td>
        <td>₹${formatNumber(w.fundUtilized)} / ₹${formatNumber(w.fundAllocated)}</td>
        <td>${formatDate(w.lastUpdate)}</td>
        <td><button class="btn btn-sm btn-success" onclick="openMarkComplete(${w.id})"><i class="fas fa-check-circle me-1"></i>Mark Complete</button></td></tr>
    `).join('');
}

function renderVerificationTable() {
    const tbody = document.getElementById('verificationTableBody');
    if (pendingVerification.length === 0) { tbody.innerHTML = '发展<td colspan="6" class="text-center">No works pending verification发展发展'; return; }
    tbody.innerHTML = pendingVerification.map(w => `
        <tr><td><strong>${w.code}</strong></td><td>${escapeHtml(w.title)}</td>
        <td>${formatDate(w.completionDate)}</td><td>${w.daysPending} days</td>
        <td><span class="badge bg-warning">Pending Verification</span></td>
        <td><button class="btn btn-sm btn-outline-primary" onclick="viewStatus(${w.id})"><i class="fas fa-eye"></i></button></td></tr>
    `).join('');
}

function renderPunchList() {
    const container = document.getElementById('punchListContent');
    const openItems = punchItems.filter(i => i.status === 'open');
    if (openItems.length === 0) { container.innerHTML = '<div class="text-center py-5"><i class="fas fa-check-circle fa-3x text-success mb-3"></i><p>No open punch list items</p></div>'; return; }
    container.innerHTML = openItems.map(item => `
        <div class="punch-item ${item.severity}">
            <div class="punch-header"><div class="punch-title"><strong>${item.workCode}</strong> - ${escapeHtml(item.description)}</div>
            <span class="badge ${item.severity === 'critical' ? 'bg-danger' : 'bg-warning'}">${item.severity === 'critical' ? 'Critical' : 'Minor'}</span></div>
            <div class="punch-meta">📍 ${item.location || 'Not specified'} | Due: ${formatDate(item.dueDate)}</div>
            <div class="punch-actions"><button class="btn btn-sm btn-primary" onclick="openResolvePunch(${item.id})"><i class="fas fa-check me-1"></i>Mark Resolved</button></div>
        </div>
    `).join('');
}

function renderCompletedTable() {
    const tbody = document.getElementById('completedTableBody');
    if (completedWorks.length === 0) { tbody.innerHTML = '发展<td colspan="6" class="text-center">No completed works发展发展'; return; }
    tbody.innerHTML = completedWorks.map(w => `
        <tr><td><strong>${w.code}</strong></td><td>${escapeHtml(w.title)}</td>
        <td>${formatDate(w.completionDate)}</td><td>${formatDate(w.handoverDate)}</td>
        <td><button class="btn btn-sm btn-outline-success" onclick="viewCertificate(${w.id})"><i class="fas fa-certificate me-1"></i>View</button></td>
        <td><button class="btn btn-sm btn-outline-primary" onclick="viewWorkDetails(${w.id})"><i class="fas fa-eye"></i></button></td></tr>
    `).join('');
}

function openMarkComplete(workId) {
    const work = readyWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('markCompleteContent');
    modalContent.innerHTML = `
        <div class="completion-form"><h6>Work: ${work.code} - ${work.title}</h6>
        <div class="info-row"><div class="info-label">Progress:</div><div class="info-value">${work.progress}%</div></div>
        <div class="info-row"><div class="info-label">Funds Utilized:</div><div class="info-value">₹${formatNumber(work.fundUtilized)} / ₹${formatNumber(work.fundAllocated)}</div></div></div>
        
        <div class="completion-form"><h6>Quality Self-Assessment</h6>
        <select class="form-select mb-3" id="qualityScore"><option value="">Select Rating</option>
            <option value="5">Excellent - Work exceeds expectations</option><option value="4">Good - Work meets all requirements</option>
            <option value="3">Satisfactory - Work meets basic requirements</option><option value="2">Needs Improvement - Some issues found</option></select>
        <textarea class="form-control" id="completionRemarks" rows="2" placeholder="Any remarks about the completed work..."></textarea></div>
        
        <div class="completion-form"><h6>Final Photos (Minimum 3 photos)</h6>
        <div id="completionPhotoPreview" class="row g-2 mb-2"></div>
        <div class="photo-upload-area" onclick="document.getElementById('completionPhotoUpload').click()"><i class="fas fa-camera fa-2x mb-2"></i><p>Click to upload final photos</p>
        <input type="file" id="completionPhotoUpload" multiple accept="image/*" style="display:none;" onchange="handleCompletionPhotoUpload(this)"></div>
        <small class="text-muted">Upload at least 3 photos showing the completed work from different angles</small></div>
        
        <div class="completion-form"><h6>Unresolved Issues (If any)</h6>
        <textarea class="form-control" id="unresolvedIssues" rows="2" placeholder="Note any issues that could not be resolved..."></textarea></div>`;
    
    window.currentCompleteWork = work;
    completionPhotos = [];
    const modal = new bootstrap.Modal(document.getElementById('markCompleteModal'));
    modal.show();
}

function handleCompletionPhotoUpload(input) {
    const files = input.files;
    const preview = document.getElementById('completionPhotoPreview');
    for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = function(e) {
            completionPhotos.push(e.target.result);
            preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${e.target.result}"><button class="remove-photo" onclick="removeCompletionPhoto(${completionPhotos.length - 1})"><i class="fas fa-times"></i></button></div></div>`;
        };
        reader.readAsDataURL(files[i]);
    }
}

function removeCompletionPhoto(idx) { completionPhotos.splice(idx, 1); renderCompletionPhotos(); }
function renderCompletionPhotos() {
    const preview = document.getElementById('completionPhotoPreview');
    preview.innerHTML = '';
    completionPhotos.forEach((p, i) => { preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${p}"><button class="remove-photo" onclick="removeCompletionPhoto(${i})"><i class="fas fa-times"></i></button></div></div>`; });
}

function submitCompletion() {
    const qualityScore = document.getElementById('qualityScore').value;
    const remarks = document.getElementById('completionRemarks').value;
    const unresolved = document.getElementById('unresolvedIssues').value;
    
    if (!qualityScore) { showToast('Please select quality rating', 'error'); return; }
    if (completionPhotos.length < 3) { showToast('Please upload at least 3 final photos', 'error'); return; }
    
    const work = window.currentCompleteWork;
    readyWorks = readyWorks.filter(w => w.id !== work.id);
    pendingVerification.push({
        id: work.id, code: work.code, title: work.title, completionDate: new Date().toISOString().slice(0, 10),
        daysPending: 0, status: 'pending_verification', qualityScore: qualityScore, remarks: remarks, unresolved: unresolved, photos: completionPhotos
    });
    
    updateStats();
    renderReadyTable();
    renderVerificationTable();
    showToast(`Work ${work.code} submitted for verification`, 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('markCompleteModal'));
    modal.hide();
}

function openResolvePunch(itemId) {
    const item = punchItems.find(i => i.id === itemId);
    if (!item) return;
    document.getElementById('resolvePunchId').value = itemId;
    document.getElementById('resolveNotes').value = '';
    const modal = new bootstrap.Modal(document.getElementById('resolvePunchModal'));
    modal.show();
}

function confirmResolve() {
    const itemId = parseInt(document.getElementById('resolvePunchId').value);
    const notes = document.getElementById('resolveNotes').value;
    if (!notes) { showToast('Please enter resolution notes', 'error'); return; }
    
    const item = punchItems.find(i => i.id === itemId);
    if (item) { item.status = 'resolved'; item.resolutionNotes = notes; item.resolvedDate = new Date().toISOString().slice(0, 10); }
    
    renderPunchList();
    showToast('Punch item marked as resolved', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('resolvePunchModal'));
    modal.hide();
}

function viewCertificate(workId) {
    const work = completedWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('certificateContent');
    modalContent.innerHTML = `
        <div class="certificate"><div class="certificate-header"><i class="fas fa-school fa-3x text-primary mb-2"></i>
        <div class="certificate-title">HANDOVER CERTIFICATE</div><div class="certificate-subtitle">Samruddha Shala E-Portal</div></div>
        <div class="certificate-body"><p>This is to certify that the work described below has been completed to satisfaction.</p>
        <div class="row mt-4"><div class="col-md-6"><strong>Work Code:</strong> ${work.code}<br><strong>Work Title:</strong> ${escapeHtml(work.title)}<br><strong>School:</strong> ZP School Pune</div>
        <div class="col-md-6"><strong>Completion Date:</strong> ${formatDate(work.completionDate)}<br><strong>Handover Date:</strong> ${formatDate(work.handoverDate)}<br><strong>Certificate No:</strong> SAM-CERT-${work.code}</div></div>
        <div class="signature-area mt-5"><div class="signature"><div class="signature-line"></div><div>Head Master</div><div class="small text-muted">Suresh Patil</div></div>
        <div class="signature"><div class="signature-line"></div><div>Sachiv</div><div class="small text-muted">Amit Sharma</div></div></div>
        <div class="text-center mt-4"><small class="text-muted">Digitally generated certificate</small></div></div></div>`;
    
    const modal = new bootstrap.Modal(document.getElementById('certificateModal'));
    modal.show();
}

function signCertificate() { showToast('Certificate signed successfully', 'success'); bootstrap.Modal.getInstance(document.getElementById('certificateModal')).hide(); }
function downloadCertificate() { showToast('Downloading certificate...', 'info'); setTimeout(() => showToast('Certificate downloaded', 'success'), 1000); }
function viewStatus(id) { showToast('Status details coming soon', 'info'); }
function viewWorkDetails(id) { showToast('Work details coming soon', 'info'); }
function exportData() { showToast('Exporting...', 'info'); setTimeout(() => showToast('Export completed', 'success'), 1000); }
function refreshData() { showToast('Refreshing...', 'info'); setTimeout(() => { loadData(); showToast('Data refreshed', 'success'); }, 500); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A'; }
function formatNumber(n) { if(n>=100000) return (n/100000).toFixed(1)+'L'; if(n>=1000) return (n/1000).toFixed(1)+'K'; return n.toString(); }
function escapeHtml(t) { if(!t) return ''; const div=document.createElement('div'); div.textContent=t; return div.innerHTML; }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;} 