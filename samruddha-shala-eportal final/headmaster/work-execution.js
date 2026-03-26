// Head Master Work Execution JavaScript
let allWorks = [];
let filteredWorks = [];
let currentPage = 1;
let itemsPerPage = 10;
let currentWork = null;
let updatePhotos = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadWorks();
    setupSearch();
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

async function loadWorks() {
    allWorks = getMockWorks();
    filteredWorks = [...allWorks];
    updateStats();
    renderTable();
}

function getMockWorks() {
    return [
        {
            id: 1,
            code: 'SAM-2024-001',
            title: 'Classroom Repair',
            description: 'Repair of 3 classrooms with damaged walls and flooring',
            progress: 45,
            currentStage: 'Wall Repair',
            stages: [
                { name: 'Demolition', weightage: 10, completed: true, progress: 100 },
                { name: 'Flooring', weightage: 30, completed: true, progress: 100 },
                { name: 'Wall Repair', weightage: 30, completed: false, progress: 50 },
                { name: 'Painting', weightage: 20, completed: false, progress: 0 },
                { name: 'Finishing', weightage: 10, completed: false, progress: 0 }
            ],
            lastUpdateDate: '2024-01-25',
            daysSinceUpdate: 60,
            fundAllocated: 500000,
            fundUtilized: 225000,
            status: 'active'
        },
        {
            id: 2,
            code: 'SAM-2024-002',
            title: 'Library Construction',
            description: 'Construction of new library building',
            progress: 25,
            currentStage: 'Structure',
            stages: [
                { name: 'Foundation', weightage: 20, completed: true, progress: 100 },
                { name: 'Structure', weightage: 40, completed: false, progress: 30 },
                { name: 'Roofing', weightage: 20, completed: false, progress: 0 },
                { name: 'Finishing', weightage: 20, completed: false, progress: 0 }
            ],
            lastUpdateDate: '2024-01-28',
            daysSinceUpdate: 57,
            fundAllocated: 1100000,
            fundUtilized: 275000,
            status: 'active'
        },
        {
            id: 3,
            code: 'SAM-2024-003',
            title: 'Toilet Renovation',
            description: 'Urgent renovation of girls toilet',
            progress: 15,
            currentStage: 'Plumbing',
            stages: [
                { name: 'Demolition', weightage: 20, completed: true, progress: 100 },
                { name: 'Plumbing', weightage: 40, completed: false, progress: 20 },
                { name: 'Tiling', weightage: 25, completed: false, progress: 0 },
                { name: 'Fixtures', weightage: 15, completed: false, progress: 0 }
            ],
            lastUpdateDate: '2024-01-22',
            daysSinceUpdate: 63,
            fundAllocated: 125000,
            fundUtilized: 18750,
            status: 'on_hold'
        },
        {
            id: 4,
            code: 'SAM-2024-004',
            title: 'Electrical Upgrade',
            description: 'Upgrade old electrical wiring',
            progress: 100,
            currentStage: 'Completed',
            stages: [
                { name: 'Planning', weightage: 10, completed: true, progress: 100 },
                { name: 'Wiring', weightage: 50, completed: true, progress: 100 },
                { name: 'Fixtures', weightage: 30, completed: true, progress: 100 },
                { name: 'Testing', weightage: 10, completed: true, progress: 100 }
            ],
            lastUpdateDate: '2024-02-01',
            daysSinceUpdate: 33,
            fundAllocated: 350000,
            fundUtilized: 342000,
            status: 'completed'
        }
    ];
}

function updateStats() {
    const total = allWorks.length;
    const active = allWorks.filter(w => w.status === 'active' || w.status === 'in_progress').length;
    const completed = allWorks.filter(w => w.status === 'completed').length;
    const overdue = allWorks.filter(w => w.daysSinceUpdate > 15 && w.status !== 'completed').length;
    
    document.getElementById('totalWorks').textContent = total;
    document.getElementById('activeWorks').textContent = active;
    document.getElementById('completedWorks').textContent = completed;
    document.getElementById('overdueUpdates').textContent = overdue;
}

function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageWorks = filteredWorks.slice(startIndex, endIndex);
    const tbody = document.getElementById('worksTableBody');
    
    if (pageWorks.length === 0) {
        tbody.innerHTML = '发展<td colspan="8" class="text-center">No works found发展</td>';
        renderPagination(0);
        return;
    }
    
    tbody.innerHTML = pageWorks.map(work => `
        <tr>
            <td><strong>${work.code}</strong></td>
            <td>${escapeHtml(work.title)}</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1" style="height: 6px;">
                        <div class="progress-bar" style="width: ${work.progress}%"></div>
                    </div>
                    <span class="small">${work.progress}%</span>
                </div>
            </td>
            <td>${work.currentStage}</td>
            <td>${formatDate(work.lastUpdateDate)}</td>
            <td class="${work.daysSinceUpdate > 15 ? 'update-overdue' : 'update-on-time'}">
                ${work.daysSinceUpdate} days
                ${work.daysSinceUpdate > 15 ? '<i class="fas fa-exclamation-triangle ms-1"></i>' : ''}
            </td>
            <td><span class="badge ${work.status === 'completed' ? 'bg-success' : work.status === 'on_hold' ? 'bg-warning' : 'bg-primary'}">${work.status === 'completed' ? 'Completed' : work.status === 'on_hold' ? 'On Hold' : 'Active'}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewDetails(${work.id})"><i class="fas fa-eye"></i></button>
                ${work.status !== 'completed' ? `<button class="btn btn-sm btn-primary ms-1" onclick="openUpdateModal(${work.id})"><i class="fas fa-upload"></i></button>` : ''}
            </td>
        </tr>
    `).join('');
    
    renderPagination(filteredWorks.length);
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination').querySelector('.pagination');
    if (totalPages <= 1) { pagination.innerHTML = ''; return; }
    
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" href="#" onclick="changePage(${currentPage - 1})">Previous</a></li>`;
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<li class="page-item ${currentPage === i ? 'active' : ''}"><a class="page-link" href="#" onclick="changePage(${i})">${i}</a></li>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" href="#" onclick="changePage(${currentPage + 1})">Next</a></li>`;
    pagination.innerHTML = html;
}

function changePage(page) { currentPage = page; renderTable(); }

function setupSearch() {
    document.getElementById('searchWork').addEventListener('keyup', function() {
        const term = this.value.toLowerCase();
        filteredWorks = allWorks.filter(w => w.code.toLowerCase().includes(term) || w.title.toLowerCase().includes(term));
        currentPage = 1;
        renderTable();
    });
}

function viewDetails(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('detailsContent');
    modalContent.innerHTML = `
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Work Information</h6>
            <div class="row">
                <div class="col-md-6"><div class="info-row"><div class="info-label">Work Code:</div><div class="info-value"><strong>${work.code}</strong></div></div>
                <div class="info-row"><div class="info-label">Title:</div><div class="info-value">${escapeHtml(work.title)}</div></div>
                <div class="info-row"><div class="info-label">Description:</div><div class="info-value">${escapeHtml(work.description)}</div></div></div>
                <div class="col-md-6"><div class="info-row"><div class="info-label">Status:</div><div class="info-value"><span class="badge ${work.status === 'completed' ? 'bg-success' : 'bg-primary'}">${work.status}</span></div></div>
                <div class="info-row"><div class="info-label">Progress:</div><div class="info-value">${work.progress}%</div></div>
                <div class="info-row"><div class="info-label">Last Update:</div><div class="info-value">${formatDate(work.lastUpdateDate)} (${work.daysSinceUpdate} days ago)</div></div></div>
            </div>
        </div>
        <div class="details-section"><h6><i class="fas fa-layer-group me-2"></i>Stage-wise Progress</h6>
            ${work.stages.map(stage => `
                <div class="stage-item"><div class="stage-name">${stage.name} <span class="text-muted small">(${stage.weightage}%)</span></div>
                <div class="stage-progress-bar"><div class="stage-progress-fill" style="width: ${stage.progress}%"></div></div>
                <div class="small">${stage.progress}% completed</div></div>
            `).join('')}
        </div>
        <div class="details-section"><h6><i class="fas fa-rupee-sign me-2"></i>Fund Tracking</h6>
            <div class="fund-summary"><div class="fund-row"><span class="fund-label">Allocated:</span><span class="fund-value">₹${formatNumber(work.fundAllocated)}</span></div>
            <div class="fund-row"><span class="fund-label">Utilized:</span><span class="fund-value">₹${formatNumber(work.fundUtilized)}</span></div>
            <div class="fund-row"><span class="fund-label">Remaining:</span><span class="fund-value">₹${formatNumber(work.fundAllocated - work.fundUtilized)}</span></div>
            <div class="progress mt-2" style="height: 6px;"><div class="progress-bar" style="width: ${(work.fundUtilized / work.fundAllocated * 100)}%"></div></div></div>
        </div>`;
    
    window.currentWorkId = workId;
    const modal = new bootstrap.Modal(document.getElementById('detailsModal'));
    modal.show();
}

function updateFromDetails() {
    bootstrap.Modal.getInstance(document.getElementById('detailsModal')).hide();
    setTimeout(() => openUpdateModal(window.currentWorkId), 300);
}

function openUpdateModal(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    currentWork = work;
    updatePhotos = [];
    
    const modalContent = document.getElementById('updateContent');
    modalContent.innerHTML = `
        <div class="work-info mb-3 p-3 bg-light rounded">
            <h6>${work.code} - ${escapeHtml(work.title)}</h6>
            <div>Current Progress: ${work.progress}% | Current Stage: ${work.currentStage}</div>
        </div>
        
        <div class="row"><div class="col-md-6">
            <h6><i class="fas fa-layer-group me-2"></i>Stage Progress Update</h6>
            <select class="form-select mb-3" id="stageSelect" onchange="updateStageInfo()">
                <option value="">Select stage to update</option>
                ${work.stages.filter(s => !s.completed).map(s => `<option value="${s.name}" data-weight="${s.weightage}" data-current="${s.progress}">${s.name} (${s.progress}% complete, ${s.weightage}% weightage)</option>`).join('')}
            </select>
            <div id="stageInfo" style="display:none;"><div class="mb-3"><label>Progress in this stage (%)</label><input type="number" class="form-control" id="stageProgress" min="0" max="100" step="1"></div></div>
        </div>
        <div class="col-md-6">
            <h6><i class="fas fa-rupee-sign me-2"></i>Financial Data</h6>
            <div class="financial-input"><div class="mb-2"><label>Amount spent since last update (₹)</label><input type="number" class="form-control" id="expenditure" value="0"></div>
            <div class="row"><div class="col-6"><label>Material Cost</label><input type="number" class="form-control" id="materialCost" value="0"></div>
            <div class="col-6"><label>Labor Cost</label><input type="number" class="form-control" id="laborCost" value="0"></div></div></div>
        </div></div>
        
        <div class="mt-3"><h6><i class="fas fa-cubes me-2"></i>Material Consumption</h6>
            <div id="materialsContainer"></div>
            <div class="add-material-row mt-2"><div class="row g-2"><div class="col-md-4"><input type="text" class="form-control" id="newMaterialName" placeholder="Material Name"></div>
            <div class="col-md-2"><input type="number" class="form-control" id="newMaterialQty" placeholder="Quantity"></div>
            <div class="col-md-2"><input type="text" class="form-control" id="newMaterialUnit" placeholder="Unit"></div>
            <div class="col-md-2"><button class="btn btn-sm btn-primary w-100" onclick="addMaterial()">+ Add</button></div></div></div>
        </div>
        
        <div class="mt-3"><h6><i class="fas fa-images me-2"></i>Progress Photos (Min 2 required)</h6>
            <div id="photoPreview" class="row g-2 mb-2"></div>
            <div class="photo-upload-area" onclick="document.getElementById('photoUpload').click()"><i class="fas fa-camera fa-2x mb-2"></i><p>Click to upload photos</p>
            <input type="file" id="photoUpload" multiple accept="image/*" style="display:none;" onchange="handlePhotoUpload(this)"></div>
            <small class="text-muted">Upload at least 2 photos showing the work progress</small>
        </div>
        
        <div class="mt-3"><label>Remarks / Work Completed</label><textarea class="form-control" id="updateRemarks" rows="3" placeholder="Describe what work was completed, challenges faced, etc."></textarea></div>`;
    
    window.currentWork = work;
    const modal = new bootstrap.Modal(document.getElementById('updateModal'));
    modal.show();
}

function updateStageInfo() {
    const select = document.getElementById('stageSelect');
    const selected = select.value;
    const stageInfo = document.getElementById('stageInfo');
    if (selected) {
        const option = select.options[select.selectedIndex];
        const currentProgress = parseInt(option.dataset.current) || 0;
        stageInfo.style.display = 'block';
        document.getElementById('stageProgress').value = currentProgress;
        document.getElementById('stageProgress').max = 100;
    } else {
        stageInfo.style.display = 'none';
    }
}

function addMaterial() {
    const name = document.getElementById('newMaterialName').value;
    const qty = parseFloat(document.getElementById('newMaterialQty').value);
    const unit = document.getElementById('newMaterialUnit').value;
    if (!name || !qty || !unit) { showToast('Please fill all fields', 'error'); return; }
    
    const container = document.getElementById('materialsContainer');
    const idx = container.children.length;
    const div = document.createElement('div');
    div.className = 'material-row';
    div.innerHTML = `<div class="row g-2"><div class="col-4"><strong>${escapeHtml(name)}</strong></div><div class="col-3">${qty} ${unit}</div>
        <div class="col-3"><button class="btn btn-sm btn-outline-danger" onclick="this.closest('.material-row').remove()">Remove</button></div></div>
        <input type="hidden" name="materialName" value="${escapeHtml(name)}"><input type="hidden" name="materialQty" value="${qty}"><input type="hidden" name="materialUnit" value="${escapeHtml(unit)}">`;
    container.appendChild(div);
    
    document.getElementById('newMaterialName').value = '';
    document.getElementById('newMaterialQty').value = '';
    document.getElementById('newMaterialUnit').value = '';
}

function handlePhotoUpload(input) {
    const files = input.files;
    const preview = document.getElementById('photoPreview');
    for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = function(e) {
            updatePhotos.push(e.target.result);
            preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${e.target.result}"><button class="remove-photo" onclick="removePhoto(${updatePhotos.length - 1})"><i class="fas fa-times"></i></button></div></div>`;
        };
        reader.readAsDataURL(files[i]);
    }
}

function removePhoto(index) { updatePhotos.splice(index, 1); renderPhotoPreview(); }
function renderPhotoPreview() {
    const preview = document.getElementById('photoPreview');
    preview.innerHTML = '';
    updatePhotos.forEach((photo, idx) => { preview.innerHTML += `<div class="col-3"><div class="photo-preview"><img src="${photo}"><button class="remove-photo" onclick="removePhoto(${idx})"><i class="fas fa-times"></i></button></div></div>`; });
}

function submitUpdate() {
    const stageSelect = document.getElementById('stageSelect');
    const stageName = stageSelect.value;
    const stageProgress = parseInt(document.getElementById('stageProgress')?.value) || 0;
    const expenditure = parseFloat(document.getElementById('expenditure').value) || 0;
    const materialCost = parseFloat(document.getElementById('materialCost').value) || 0;
    const laborCost = parseFloat(document.getElementById('laborCost').value) || 0;
    const remarks = document.getElementById('updateRemarks').value;
    
    if (!stageName) { showToast('Please select a stage to update', 'error'); return; }
    if (updatePhotos.length < 2) { showToast('Please upload at least 2 photos', 'error'); return; }
    
    const work = currentWork;
    const stage = work.stages.find(s => s.name === stageName);
    if (stage) {
        stage.progress = stageProgress;
        if (stageProgress >= 100) stage.completed = true;
        work.progress = work.stages.reduce((sum, s) => sum + (s.progress / 100 * s.weightage), 0);
        work.fundUtilized += expenditure;
        work.lastUpdateDate = new Date().toISOString().slice(0, 10);
        work.daysSinceUpdate = 0;
        
        // Get materials
        const materials = [];
        document.querySelectorAll('.material-row').forEach(row => {
            const name = row.querySelector('input[name="materialName"]')?.value;
            const qty = row.querySelector('input[name="materialQty"]')?.value;
            const unit = row.querySelector('input[name="materialUnit"]')?.value;
            if (name && qty) materials.push({ name, quantity: qty, unit });
        });
        
        showToast(`Progress updated successfully for ${work.code}`, 'success');
        updateStats();
        renderTable();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('updateModal'));
        modal.hide();
    }
}

function exportData() { showToast('Exporting data...', 'info'); setTimeout(() => showToast('Export completed', 'success'), 1000); }
function refreshData() { showToast('Refreshing...', 'info'); setTimeout(() => { loadWorks(); showToast('Data refreshed', 'success'); }, 500); }
function formatDate(d) { return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A'; }
function formatNumber(n) { if(n>=100000) return (n/100000).toFixed(1)+'L'; if(n>=1000) return (n/1000).toFixed(1)+'K'; return n.toString(); }
function escapeHtml(t) { if(!t) return ''; const div=document.createElement('div'); div.textContent=t; return div.innerHTML; }
function showToast(m,t){const c=document.getElementById('toast-container')||createToastContainer();const toast=document.createElement('div');toast.className=`toast align-items-center text-white bg-${t==='error'?'danger':t==='success'?'success':'info'} border-0 show`;toast.innerHTML=`<div class="d-flex"><div class="toast-body"><i class="fas ${t==='error'?'fa-exclamation-circle':'fa-check-circle'} me-2"></i>${m}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;c.appendChild(toast);setTimeout(()=>toast.remove(),3000);}
function createToastContainer(){const c=document.createElement('div');c.id='toast-container';c.className='toast-container';document.body.appendChild(c);return c;}