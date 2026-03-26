// Head Master Blocker Management JavaScript
let activeBlockers = [];
let resolvedBlockers = [];
let works = [];
let blockerPhotos = [];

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
    works = getMockWorks();
    activeBlockers = getMockActiveBlockers();
    resolvedBlockers = getMockResolvedBlockers();
    updateStats();
    renderActiveTable();
    renderResolvedTable();
    loadWorkDropdown();
}

function getMockWorks() {
    return [
        { id: 1, code: 'SAM-2024-001', title: 'Classroom Repair', stages: ['Demolition', 'Flooring', 'Wall Repair', 'Painting'] },
        { id: 2, code: 'SAM-2024-002', title: 'Library Construction', stages: ['Foundation', 'Structure', 'Roofing', 'Finishing'] },
        { id: 3, code: 'SAM-2024-003', title: 'Toilet Renovation', stages: ['Demolition', 'Plumbing', 'Tiling', 'Fixtures'] }
    ];
}

function getMockActiveBlockers() {
    return [
        { id: 'B001', blockerId: 'BLK-2024-001', workId: 1, workCode: 'SAM-2024-001', workTitle: 'Classroom Repair', title: 'Material Shortage - Cement', type: 'Material Shortage', priority: 'high', description: 'Cement supply delayed by 2 weeks', status: 'new', reportedDate: '2024-01-20', daysOpen: 5, impact: { workStoppage: true, estimatedDelay: 15, affectedStages: ['Wall Repair'] }, comments: [] },
        { id: 'B002', blockerId: 'BLK-2024-002', workId: 2, workCode: 'SAM-2024-002', workTitle: 'Library Construction', title: 'Labor Unavailability', type: 'Labor Availability', priority: 'medium', description: 'Skilled laborers not available', status: 'in_progress', reportedDate: '2024-01-23', daysOpen: 2, impact: { workStoppage: false, estimatedDelay: 10, affectedStages: ['Structure'] }, comments: [{ author: 'Sachiv', text: 'Arranging laborers from neighboring areas', date: '2024-01-25' }] }
    ];
}

function getMockResolvedBlockers() {
    return [
        { id: 'B003', blockerId: 'BLK-2024-003', workId: 1, workCode: 'SAM-2024-001', workTitle: 'Classroom Repair', title: 'Weather Delay', type: 'Weather', priority: 'low', resolution: { resolvedBy: 'Sachiv', resolvedDate: '2024-01-22', notes: 'Weather improved, work resumed' }, resolvedDate: '2024-01-22' }
    ];
}

function updateStats() {
    document.getElementById('activeBlockers').textContent = activeBlockers.length;
    document.getElementById('inProgressBlockers').textContent = activeBlockers.filter(b => b.status === 'in_progress').length;
    document.getElementById('resolvedBlockers').textContent = resolvedBlockers.length;
    const avgDays = resolvedBlockers.length ? Math.round(resolvedBlockers.reduce((sum, b) => {
        const reported = new Date(b.reportedDate);
        const resolved = new Date(b.resolvedDate);
        return sum + Math.ceil((resolved - reported) / (1000*60*60*24));
    }, 0) / resolvedBlockers.length) : 0;
    document.getElementById('avgResolutionTime').textContent = avgDays;
}

function renderActiveTable() {
    const tbody = document.getElementById('activeBlockersTable');
    if (activeBlockers.length === 0) { tbody.innerHTML = '<tr><td colspan="9" class="text-center">No active blockers</td></tr>'; return; }
    tbody.innerHTML = activeBlockers.map(b => `
        <tr><td><strong>${b.blockerId}</strong></td><td>${b.workCode}</td><td>${escapeHtml(b.title)}</td><td>${b.type}</td>
        <td><span class="priority-badge priority-${b.priority}">${b.priority.toUpperCase()}</span></td>
        <td>${formatDate(b.reportedDate)}</td><td>${b.daysOpen} days</td>
        <td><span class="status-badge status-${b.status}">${b.status === 'new' ? 'New' : 'In Progress'}</span></td>
        <td><button class="btn btn-sm btn-outline-primary" onclick="viewBlocker('${b.id}')"><i class="fas fa-eye"></i></button></td></tr>
    `).join('');
}

function renderResolvedTable() {
    const tbody = document.getElementById('resolvedBlockersTable');
    if (resolvedBlockers.length === 0) { tbody.innerHTML = '<tr><td colspan="7" class="text-center">No resolved blockers</td></tr>'; return; }
    tbody.innerHTML = resolvedBlockers.map(b => `
        <tr><td><strong>${b.blockerId}</strong></td><td>${b.workCode}</td><td>${escapeHtml(b.title)}</td><td>${b.type}</td>
        <td>${formatDate(b.resolvedDate)}</td><td>${b.resolution?.notes?.substring(0, 50) || 'Resolved'}${b.resolution?.notes?.length > 50 ? '...' : ''}</td>
        <td><button class="btn btn-sm btn-outline-primary" onclick="viewBlocker('${b.id}')"><i class="fas fa-eye"></i></button></td></tr>
    `).join('');
}

function loadWorkDropdown() {
    const select = document.getElementById('blockerWork');
    select.innerHTML = '<option value="">Select work</option>' + works.map(w => `<option value="${w.id}" data-stages='${JSON.stringify(w.stages)}'>${w.code} - ${w.title}</option>`).join('');
    select.onchange = function() {
        const stages = JSON.parse(this.options[this.selectedIndex]?.dataset.stages || '[]');
        const container = document.getElementById('affectedStagesCheckbox');
        container.innerHTML = stages.map(s => `<div class="form-check form-check-inline"><input class="form-check-input" type="checkbox" value="${s}" id="stage_${s}"><label class="form-check-label" for="stage_${s}">${s}</label></div>`).join('');
    };
}

function handlePhotoUpload(input) {
    const files = input.files;
    const preview = document.getElementById('photoPreview');
    for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = function(e) {
            blockerPhotos.push(e.target.result);
            preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${e.target.result}"><button class="remove-photo" onclick="removePhoto(${blockerPhotos.length - 1})"><i class="fas fa-times"></i></button></div></div>`;
        };
        reader.readAsDataURL(files[i]);
    }
}

function removePhoto(idx) { blockerPhotos.splice(idx, 1); renderPhotoPreview(); }
function renderPhotoPreview() {
    const preview = document.getElementById('photoPreview');
    preview.innerHTML = '';
    blockerPhotos.forEach((p, i) => { preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${p}"><button class="remove-photo" onclick="removePhoto(${i})"><i class="fas fa-times"></i></button></div></div>`; });
}

function submitBlocker() {
    const workId = document.getElementById('blockerWork').value;
    const title = document.getElementById('blockerTitle').value;
    const type = document.getElementById('blockerType').value;
    const priority = document.getElementById('blockerPriority').value;
    const description = document.getElementById('blockerDescription').value;
    const workStoppage = document.getElementById('workStoppage').value;
    const estimatedDelay = parseInt(document.getElementById('estimatedDelay').value);
    const affectedStages = Array.from(document.querySelectorAll('#affectedStagesCheckbox input:checked')).map(cb => cb.value);
    const suggestedResolution = document.getElementById('suggestedResolution').value;
    
    if (!workId || !title || !type || !priority || !description) { showToast('Please fill all required fields', 'error'); return; }
    
    const work = works.find(w => w.id == workId);
    const newBlocker = {
        id: 'B' + Date.now(),
        blockerId: 'BLK-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4),
        workId: parseInt(workId),
        workCode: work.code,
        workTitle: work.title,
        title: title,
        type: type,
        priority: priority,
        description: description,
        status: 'new',
        reportedDate: new Date().toISOString().slice(0, 10),
        daysOpen: 0,
        impact: { workStoppage: workStoppage === 'yes', estimatedDelay: estimatedDelay, affectedStages: affectedStages },
        suggestedResolution: suggestedResolution,
        photos: blockerPhotos,
        comments: []
    };
    
    activeBlockers.unshift(newBlocker);
    updateStats();
    renderActiveTable();
    showToast('Blocker reported successfully', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('reportBlockerModal'));
    modal.hide();
    document.getElementById('reportBlockerForm').reset();
    blockerPhotos = [];
    document.getElementById('photoPreview').innerHTML = '';
}

function viewBlocker(blockerId) {
    const blocker = [...activeBlockers, ...resolvedBlockers].find(b => b.id === blockerId);
    if (!blocker) return;
    
    const modalContent = document.getElementById('viewBlockerContent');
    const isResolved = blocker.status === 'resolved' || resolvedBlockers.some(b => b.id === blockerId);
    
    modalContent.innerHTML = `
        <div class="work-context mb-3 p-3 bg-light rounded"><h6>Work: ${blocker.workCode} - ${blocker.workTitle}</h6></div>
        <div class="details-section"><h6>Blocker Information</h6>
            <div class="row"><div class="col-md-6"><div class="info-row"><div class="info-label">Blocker ID:</div><div class="info-value"><strong>${blocker.blockerId}</strong></div></div>
            <div class="info-row"><div class="info-label">Title:</div><div class="info-value">${escapeHtml(blocker.title)}</div></div>
            <div class="info-row"><div class="info-label">Type:</div><div class="info-value">${blocker.type}</div></div></div>
            <div class="col-md-6"><div class="info-row"><div class="info-label">Priority:</div><div class="info-value"><span class="priority-badge priority-${blocker.priority}">${blocker.priority.toUpperCase()}</span></div></div>
            <div class="info-row"><div class="info-label">Reported:</div><div class="info-value">${formatDate(blocker.reportedDate)}</div></div>
            <div class="info-row"><div class="info-label">Status:</div><div class="info-value"><span class="status-badge status-${blocker.status}">${blocker.status === 'new' ? 'New' : blocker.status === 'in_progress' ? 'In Progress' : 'Resolved'}</span></div></div></div></div>
            <div class="mt-2"><div class="info-row"><div class="info-label">Description:</div><div class="info-value">${escapeHtml(blocker.description)}</div></div></div>
        </div>
        <div class="details-section"><h6>Impact Analysis</h6><div class="row"><div class="col-md-4"><div class="impact-card"><div class="impact-value">${blocker.impact.workStoppage ? 'Yes' : 'No'}</div><div class="impact-label">Work Stoppage</div></div></div>
        <div class="col-md-4"><div class="impact-card"><div class="impact-value">${blocker.impact.estimatedDelay} days</div><div class="impact-label">Estimated Delay</div></div></div>
        <div class="col-md-4"><div class="impact-card"><div class="impact-value">${blocker.impact.affectedStages.join(', ') || 'None'}</div><div class="impact-label">Affected Stages</div></div></div></div></div>
        ${blocker.comments.length ? `<div class="details-section"><h6>Comments & Updates</h6>${blocker.comments.map(c => `<div class="comment-item"><div class="comment-header"><span class="comment-author">${c.author}</span><span class="comment-date">${formatDate(c.date)}</span></div><div class="comment-text">${escapeHtml(c.text)}</div></div>`).join('')}</div>` : ''}
        ${isResolved && blocker.resolution ? `<div class="details-section"><h6>Resolution Details</h6><div class="bg-light p-3 rounded"><div class="info-row"><div class="info-label">Resolved By:</div><div class="info-value">${blocker.resolution.resolvedBy}</div></div>
        <div class="info-row"><div class="info-label">Resolved Date:</div><div class="info-value">${formatDate(blocker.resolution.resolvedDate)}</div></div>
        <div class="info-row"><div class="info-label">Notes:</div><div class="info-value">${escapeHtml(blocker.resolution.notes)}</div></div></div></div>` : ''}
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('viewBlockerModal'));
    modal.show();
}

function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A'; }
function escapeHtml(t) { if(!t) return ''; const div=document.createElement('div'); div.textContent=t; return div.innerHTML; }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;}