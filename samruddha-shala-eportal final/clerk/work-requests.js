// Clerk Work Requests JavaScript
let pendingRequests = [];
let submittedRequests = [];
let approvedRequests = [];
let rejectedRequests = [];
let currentQuotation = {
    materials: [],
    labor: [],
    additionalCosts: 0,
    notes: ''
};

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadRequests();
});

async function loadComponents() {
    const currentUser = getCurrentUser();
    const role = currentUser ? currentUser.role : 'clerk';
    
    const sidebarHTML = generateSidebarHTML(role);
    document.getElementById('sidebar-container').innerHTML = sidebarHTML;
    
    await loadComponent('navbar', 'navbar-container');
    await loadComponent('footer', 'footer-container');
    
    updateNavbarUserInfo();
    updateSidebarUserProfile();
}

async function loadRequests() {
    // Mock data
    pendingRequests = getMockPendingRequests();
    submittedRequests = getMockSubmittedRequests();
    approvedRequests = getMockApprovedRequests();
    rejectedRequests = getMockRejectedRequests();
    
    updateStats();
    renderPendingTable();
    renderSubmittedTable();
    renderApprovedTable();
    renderRejectedTable();
}

function getMockPendingRequests() {
    return [
        {
            id: 'REQ001',
            requestId: 'REQ-2024-001',
            title: 'Classroom Flooring Repair',
            description: 'Damaged flooring in 3 classrooms needs immediate repair. The flooring has become uneven and poses safety risk for students.',
            priority: 'High',
            requestDate: '2024-01-20',
            daysPending: 5,
            photos: ['floor1.jpg', 'floor2.jpg', 'floor3.jpg'],
            hmName: 'Suresh Patil'
        },
        {
            id: 'REQ002',
            requestId: 'REQ-2024-002',
            title: 'Toilet Renovation',
            description: 'Urgent renovation of girls toilet. Current condition is poor with broken fixtures and drainage issues.',
            priority: 'Urgent',
            requestDate: '2024-01-22',
            daysPending: 3,
            photos: ['toilet1.jpg', 'toilet2.jpg'],
            hmName: 'Suresh Patil'
        },
        {
            id: 'REQ003',
            requestId: 'REQ-2024-003',
            title: 'Electrical Wiring Upgrade',
            description: 'Upgrade old electrical wiring in main building. Current wiring is outdated and causing frequent short circuits.',
            priority: 'Medium',
            requestDate: '2024-01-25',
            daysPending: 0,
            photos: ['wiring1.jpg'],
            hmName: 'Suresh Patil'
        }
    ];
}

function getMockSubmittedRequests() {
    return [
        {
            id: 'REQ004',
            requestId: 'REQ-2024-004',
            title: 'Playground Equipment',
            priority: 'Low',
            requestDate: '2024-01-15',
            quotation: {
                total: 175000,
                submittedDate: '2024-01-18'
            },
            status: 'pending_at_admin'
        }
    ];
}

function getMockApprovedRequests() {
    return [
        {
            id: 'REQ005',
            requestId: 'REQ-2024-005',
            title: 'Library Construction',
            priority: 'Medium',
            requestDate: '2024-01-05',
            quotation: {
                total: 1100000,
                approvedDate: '2024-01-12'
            },
            workCreated: true,
            workCode: 'SAM-2024-002'
        }
    ];
}

function getMockRejectedRequests() {
    return [
        {
            id: 'REQ006',
            requestId: 'REQ-2024-006',
            title: 'New Furniture',
            priority: 'Low',
            requestDate: '2024-01-10',
            quotation: {
                total: 250000,
                submittedDate: '2024-01-12'
            },
            rejectionReason: 'Budget constraints - limited funds for this quarter',
            rejectedDate: '2024-01-15'
        }
    ];
}

function updateStats() {
    document.getElementById('pendingRequests').textContent = pendingRequests.length;
    document.getElementById('submittedRequests').textContent = submittedRequests.length;
    document.getElementById('approvedRequests').textContent = approvedRequests.length;
    document.getElementById('rejectedRequests').textContent = rejectedRequests.length;
    document.getElementById('pendingBadge').textContent = pendingRequests.length;
}

function renderPendingTable() {
    const tbody = document.getElementById('pendingRequestsTable');
    
    if (pendingRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="7" class="text-center">No pending requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = pendingRequests.map(req => `
        <tr class="request-row">
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td><span class="priority-badge priority-${req.priority.toLowerCase()}">${req.priority}</span></td>
            <td>${formatDate(req.requestDate)}</td>
            <td class="${req.daysPending > 7 ? 'text-danger' : ''}">${req.daysPending} days</td>
            <td>
                <div class="photo-gallery">
                    ${req.photos.map(photo => `
                        <img src="../common/assets/images/placeholder.jpg" class="photo-thumb" alt="Photo" onclick="viewPhoto('${photo}')">
                    `).join('')}
                </div>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="openQuotationModal('${req.id}')">
                    <i class="fas fa-file-invoice me-1"></i>Prepare Quotation
                </button>
            </td>
        </tr>
    `).join('');
}

function renderSubmittedTable() {
    const tbody = document.getElementById('submittedRequestsTable');
    
    if (submittedRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="6" class="text-center">No submitted requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = submittedRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td>₹${formatNumber(req.quotation.total)}</td>
            <td>${formatDate(req.quotation.submittedDate)}</td>
            <td><span class="badge bg-warning">Pending Admin Approval</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewQuotation('${req.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderApprovedTable() {
    const tbody = document.getElementById('approvedRequestsTable');
    
    if (approvedRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="6" class="text-center">No approved requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = approvedRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td>₹${formatNumber(req.quotation.total)}</td>
            <td>${formatDate(req.quotation.approvedDate)}</td>
            <td>
                ${req.workCreated ? 
                    `<span class="badge bg-success">Work Created: ${req.workCode}</span>` : 
                    '<span class="badge bg-info">Pending Work Creation</span>'}
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewWork('${req.workCode}')">
                    <i class="fas fa-tasks"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderRejectedTable() {
    const tbody = document.getElementById('rejectedRequestsTable');
    
    if (rejectedRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="5" class="text-center">No rejected requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = rejectedRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td>${escapeHtml(req.rejectionReason)}</td>
            <td>${formatDate(req.rejectedDate)}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger" onclick="viewRejectionDetails('${req.id}')">
                    <i class="fas fa-info-circle"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function openQuotationModal(requestId) {
    const request = pendingRequests.find(r => r.id === requestId);
    if (!request) return;
    
    currentQuotation = {
        requestId: request.id,
        materials: [],
        labor: [],
        additionalCosts: 0,
        notes: '',
        validTill: getDefaultValidDate()
    };
    
    const modalContent = document.getElementById('quotationContent');
    
    modalContent.innerHTML = `
        <!-- Request Information -->
        <div class="request-info">
            <h6><i class="fas fa-info-circle me-2"></i>Work Request Details</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row"><span class="info-label">Request ID:</span><span class="info-value"><strong>${request.requestId}</strong></span></div>
                    <div class="info-row"><span class="info-label">Title:</span><span class="info-value">${escapeHtml(request.title)}</span></div>
                    <div class="info-row"><span class="info-label">Priority:</span><span class="info-value"><span class="priority-badge priority-${request.priority.toLowerCase()}">${request.priority}</span></span></div>
                </div>
                <div class="col-md-6">
                    <div class="info-row"><span class="info-label">Head Master:</span><span class="info-value">${request.hmName}</span></div>
                    <div class="info-row"><span class="info-label">Request Date:</span><span class="info-value">${formatDate(request.requestDate)}</span></div>
                    <div class="info-row"><span class="info-label">Description:</span><span class="info-value">${escapeHtml(request.description)}</span></div>
                </div>
            </div>
        </div>
        
        <!-- Material Requirements -->
        <div class="mb-3">
            <h6><i class="fas fa-cubes me-2"></i>Material Requirements</h6>
            <div id="materialsContainer"></div>
            <div class="add-material-row mt-2">
                <div class="row g-2">
                    <div class="col-md-4"><input type="text" class="form-control" id="newMaterialName" placeholder="Material Name"></div>
                    <div class="col-md-2"><input type="number" class="form-control" id="newMaterialQty" placeholder="Quantity"></div>
                    <div class="col-md-2"><input type="text" class="form-control" id="newMaterialUnit" placeholder="Unit"></div>
                    <div class="col-md-2"><input type="number" class="form-control" id="newMaterialRate" placeholder="Rate (₹)"></div>
                    <div class="col-md-2"><button class="btn btn-sm btn-primary w-100" onclick="addMaterial()">+ Add</button></div>
                </div>
            </div>
        </div>
        
        <!-- Labor Cost -->
        <div class="labor-section mb-3">
            <h6><i class="fas fa-users me-2"></i>Labor Cost</h6>
            <div id="laborContainer"></div>
            <div class="row g-2 mt-2">
                <div class="col-md-3"><input type="text" class="form-control" id="newLaborType" placeholder="Labor Type"></div>
                <div class="col-md-2"><input type="number" class="form-control" id="newLaborCount" placeholder="No. of Workers"></div>
                <div class="col-md-2"><input type="number" class="form-control" id="newLaborDays" placeholder="Days"></div>
                <div class="col-md-2"><input type="number" class="form-control" id="newLaborRate" placeholder="Daily Rate (₹)"></div>
                <div class="col-md-3"><button class="btn btn-sm btn-primary w-100" onclick="addLabor()">+ Add Labor</button></div>
            </div>
        </div>
        
        <!-- Additional Costs -->
        <div class="mb-3">
            <h6><i class="fas fa-plus-circle me-2"></i>Additional Costs</h6>
            <div class="input-group">
                <input type="number" class="form-control" id="additionalCosts" placeholder="Transportation, Equipment, Contingency etc." value="0">
                <span class="input-group-text">₹</span>
            </div>
        </div>
        
        <!-- Quotation Notes -->
        <div class="mb-3">
            <h6><i class="fas fa-sticky-note me-2"></i>Notes (Optional)</h6>
            <textarea class="form-control" id="quotationNotes" rows="2" placeholder="Any additional notes or remarks..."></textarea>
        </div>
        
        <!-- Validity -->
        <div class="mb-3">
            <h6><i class="fas fa-calendar-alt me-2"></i>Quotation Valid Till</h6>
            <input type="date" class="form-control" id="validTill" value="${getDefaultValidDate()}">
        </div>
        
        <!-- Summary -->
        <div class="quotation-summary" id="quotationSummary">
            <div class="summary-row"><span>Material Cost:</span><span id="materialTotal">₹0</span></div>
            <div class="summary-row"><span>Labor Cost:</span><span id="laborTotal">₹0</span></div>
            <div class="summary-row"><span>Additional Costs:</span><span id="additionalTotal">₹0</span></div>
            <div class="summary-row summary-total"><span>Total Estimated Cost:</span><span id="grandTotal">₹0</span></div>
        </div>
    `;
    
    // Add event listeners
    document.getElementById('additionalCosts').addEventListener('input', updateSummary);
    
    const modal = new bootstrap.Modal(document.getElementById('quotationModal'));
    modal.show();
}

function addMaterial() {
    const name = document.getElementById('newMaterialName').value;
    const quantity = parseFloat(document.getElementById('newMaterialQty').value);
    const unit = document.getElementById('newMaterialUnit').value;
    const rate = parseFloat(document.getElementById('newMaterialRate').value);
    
    if (!name || !quantity || !unit || !rate) {
        showToast('Please fill all material fields', 'error');
        return;
    }
    
    currentQuotation.materials.push({ name, quantity, unit, rate, amount: quantity * rate });
    renderMaterialsList();
    updateSummary();
    
    // Clear inputs
    document.getElementById('newMaterialName').value = '';
    document.getElementById('newMaterialQty').value = '';
    document.getElementById('newMaterialUnit').value = '';
    document.getElementById('newMaterialRate').value = '';
}

function renderMaterialsList() {
    const container = document.getElementById('materialsContainer');
    
    if (currentQuotation.materials.length === 0) {
        container.innerHTML = '<div class="text-muted text-center py-2">No materials added</div>';
        return;
    }
    
    container.innerHTML = currentQuotation.materials.map((m, idx) => `
        <div class="material-row mb-2">
            <div class="row g-2 align-items-center">
                <div class="col-md-4"><strong>${escapeHtml(m.name)}</strong></div>
                <div class="col-md-2">${m.quantity} ${m.unit}</div>
                <div class="col-md-2">@ ₹${formatNumber(m.rate)}</div>
                <div class="col-md-3">₹${formatNumber(m.amount)}</div>
                <div class="col-md-1"><button class="btn btn-sm btn-outline-danger" onclick="removeMaterial(${idx})"><i class="fas fa-trash"></i></button></div>
            </div>
        </div>
    `).join('');
}

function removeMaterial(index) {
    currentQuotation.materials.splice(index, 1);
    renderMaterialsList();
    updateSummary();
}

function addLabor() {
    const type = document.getElementById('newLaborType').value;
    const count = parseInt(document.getElementById('newLaborCount').value);
    const days = parseInt(document.getElementById('newLaborDays').value);
    const rate = parseFloat(document.getElementById('newLaborRate').value);
    
    if (!type || !count || !days || !rate) {
        showToast('Please fill all labor fields', 'error');
        return;
    }
    
    const amount = count * days * rate;
    currentQuotation.labor.push({ type, count, days, rate, amount });
    renderLaborList();
    updateSummary();
    
    // Clear inputs
    document.getElementById('newLaborType').value = '';
    document.getElementById('newLaborCount').value = '';
    document.getElementById('newLaborDays').value = '';
    document.getElementById('newLaborRate').value = '';
}

function renderLaborList() {
    const container = document.getElementById('laborContainer');
    
    if (currentQuotation.labor.length === 0) {
        container.innerHTML = '<div class="text-muted text-center py-2">No labor costs added</div>';
        return;
    }
    
    container.innerHTML = currentQuotation.labor.map((l, idx) => `
        <div class="labor-row mb-2">
            <div class="row g-2 align-items-center">
                <div class="col-md-3"><strong>${escapeHtml(l.type)}</strong></div>
                <div class="col-md-2">${l.count} workers</div>
                <div class="col-md-2">${l.days} days</div>
                <div class="col-md-2">@ ₹${formatNumber(l.rate)}/day</div>
                <div class="col-md-2">₹${formatNumber(l.amount)}</div>
                <div class="col-md-1"><button class="btn btn-sm btn-outline-danger" onclick="removeLabor(${idx})"><i class="fas fa-trash"></i></button></div>
            </div>
        </div>
    `).join('');
}

function removeLabor(index) {
    currentQuotation.labor.splice(index, 1);
    renderLaborList();
    updateSummary();
}

function updateSummary() {
    const materialTotal = currentQuotation.materials.reduce((sum, m) => sum + m.amount, 0);
    const laborTotal = currentQuotation.labor.reduce((sum, l) => sum + l.amount, 0);
    const additionalTotal = parseFloat(document.getElementById('additionalCosts')?.value) || 0;
    const grandTotal = materialTotal + laborTotal + additionalTotal;
    
    document.getElementById('materialTotal').innerHTML = '₹' + formatNumber(materialTotal);
    document.getElementById('laborTotal').innerHTML = '₹' + formatNumber(laborTotal);
    document.getElementById('additionalTotal').innerHTML = '₹' + formatNumber(additionalTotal);
    document.getElementById('grandTotal').innerHTML = '₹' + formatNumber(grandTotal);
    
    currentQuotation.additionalCosts = additionalTotal;
}

function submitQuotation() {
    const materialTotal = currentQuotation.materials.reduce((sum, m) => sum + m.amount, 0);
    const laborTotal = currentQuotation.labor.reduce((sum, l) => sum + l.amount, 0);
    const additionalTotal = parseFloat(document.getElementById('additionalCosts')?.value) || 0;
    const notes = document.getElementById('quotationNotes')?.value || '';
    const validTill = document.getElementById('validTill')?.value || getDefaultValidDate();
    
    if (currentQuotation.materials.length === 0 && currentQuotation.labor.length === 0) {
        showToast('Please add at least one material or labor item', 'error');
        return;
    }
    
    const quotation = {
        requestId: currentQuotation.requestId,
        materials: currentQuotation.materials,
        labor: currentQuotation.labor,
        additionalCosts: additionalTotal,
        total: materialTotal + laborTotal + additionalTotal,
        notes: notes,
        validTill: validTill,
        submittedDate: new Date().toISOString().slice(0, 10)
    };
    
    // Move request from pending to submitted
    const requestIndex = pendingRequests.findIndex(r => r.id === currentQuotation.requestId);
    if (requestIndex !== -1) {
        const request = pendingRequests[requestIndex];
        submittedRequests.push({
            ...request,
            quotation: quotation,
            status: 'pending_at_admin'
        });
        pendingRequests.splice(requestIndex, 1);
    }
    
    updateStats();
    renderPendingTable();
    renderSubmittedTable();
    
    showToast('Quotation submitted to Admin successfully', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('quotationModal'));
    modal.hide();
}

function viewQuotation(requestId) {
    showToast('Quotation details view coming soon', 'info');
}

function viewWork(workCode) {
    window.location.href = '../headmaster/work-execution.html?code=' + workCode;
}

function viewRejectionDetails(requestId) {
    const request = rejectedRequests.find(r => r.id === requestId);
    if (request) {
        showToast(`Rejection Reason: ${request.rejectionReason}`, 'info');
    }
}

function viewPhoto(photoPath) {
    showToast('Photo viewer coming soon', 'info');
}

function getDefaultValidDate() {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().slice(0, 10);
}

function exportRequests() {
    showToast('Exporting requests...', 'info');
    setTimeout(() => showToast('Export completed', 'success'), 1000);
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadRequests();
        showToast('Data refreshed', 'success');
    }, 500);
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

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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