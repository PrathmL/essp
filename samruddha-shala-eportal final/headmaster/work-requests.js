// Head Master Work Requests JavaScript
let pendingRequests = [];
let adminRequests = [];
let approvedRequests = [];
let rejectedRequests = [];
let uploadedPhotos = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadRequests();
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

async function loadRequests() {
    // Mock data
    pendingRequests = getMockPendingRequests();
    adminRequests = getMockAdminRequests();
    approvedRequests = getMockApprovedRequests();
    rejectedRequests = getMockRejectedRequests();
    
    updateStats();
    renderPendingTable();
    renderAdminTable();
    renderApprovedTable();
    renderRejectedTable();
}

function getMockPendingRequests() {
    return [
        {
            id: 'REQ001',
            requestId: 'REQ-2024-001',
            title: 'Classroom Flooring Repair',
            priority: 'High',
            requestDate: '2024-01-20',
            daysPending: 5,
            photos: ['floor1.jpg', 'floor2.jpg'],
            status: 'pending_clerk'
        },
        {
            id: 'REQ002',
            requestId: 'REQ-2024-002',
            title: 'Electrical Wiring Upgrade',
            priority: 'Medium',
            requestDate: '2024-01-25',
            daysPending: 0,
            photos: ['wiring1.jpg'],
            status: 'pending_clerk'
        }
    ];
}

function getMockAdminRequests() {
    return [
        {
            id: 'REQ003',
            requestId: 'REQ-2024-003',
            title: 'Toilet Renovation',
            priority: 'Urgent',
            requestDate: '2024-01-15',
            submittedDate: '2024-01-18',
            quotation: { total: 125000 },
            status: 'pending_admin'
        }
    ];
}

function getMockApprovedRequests() {
    return [
        {
            id: 'REQ004',
            requestId: 'REQ-2024-004',
            title: 'Library Construction',
            priority: 'Medium',
            requestDate: '2024-01-05',
            quotation: { total: 1100000 },
            approvedDate: '2024-01-12',
            workCreated: true,
            workCode: 'SAM-2024-002'
        }
    ];
}

function getMockRejectedRequests() {
    return [
        {
            id: 'REQ005',
            requestId: 'REQ-2024-005',
            title: 'Playground Equipment',
            priority: 'Low',
            requestDate: '2024-01-10',
            rejectionReason: 'Budget constraints - limited funds for this quarter',
            rejectedDate: '2024-01-15'
        }
    ];
}

function updateStats() {
    document.getElementById('pendingRequests').textContent = pendingRequests.length;
    document.getElementById('adminPending').textContent = adminRequests.length;
    document.getElementById('approvedRequests').textContent = approvedRequests.length;
    document.getElementById('rejectedRequests').textContent = rejectedRequests.length;
    document.getElementById('pendingBadge').textContent = pendingRequests.length;
}

function renderPendingTable() {
    const tbody = document.getElementById('pendingTableBody');
    
    if (pendingRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="7" class="text-center">No pending requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = pendingRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td><span class="priority-badge priority-${req.priority}">${req.priority}</span></td>
            <td>${formatDate(req.requestDate)}</td>
            <td class="${req.daysPending > 7 ? 'text-danger' : ''}">${req.daysPending} days</td>
            <td>
                <div class="photo-gallery">
                    ${req.photos.map(() => `<i class="fas fa-image text-muted"></i>`).join(' ')}
                </div>
            </td>
            <td><span class="status-badge status-pending_clerk">Pending at Clerk</span></td>
        </tr>
    `).join('');
}

function renderAdminTable() {
    const tbody = document.getElementById('adminTableBody');
    
    if (adminRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No requests with Admin</td></tr>';
        return;
    }
    
    tbody.innerHTML = adminRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td><span class="priority-badge priority-${req.priority}">${req.priority}</span></td>
            <td>${formatDate(req.submittedDate)}</td>
            <td>₹${formatNumber(req.quotation.total)}</td>
            <td><span class="status-badge status-pending_admin">Pending Admin</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewRequest('${req.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function renderApprovedTable() {
    const tbody = document.getElementById('approvedTableBody');
    
    if (approvedRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No approved requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = approvedRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td>₹${formatNumber(req.quotation.total)}</td>
            <td>${formatDate(req.approvedDate)}</td>
            <td>
                ${req.workCreated ? 
                    `<span class="badge bg-success">Work Created: ${req.workCode}</span>` : 
                    '<span class="badge bg-info">Pending Work Creation</span>'}
            </td>
            <td>
                ${req.workCreated ? 
                    `<button class="btn btn-sm btn-outline-primary" onclick="viewWork('${req.workCode}')">
                        <i class="fas fa-tasks"></i>
                    </button>` : 
                    `<button class="btn btn-sm btn-outline-secondary" disabled>
                        <i class="fas fa-hourglass"></i>
                    </button>`}
            </td>
        </tr>
    `).join('');
}

function renderRejectedTable() {
    const tbody = document.getElementById('rejectedTableBody');
    
    if (rejectedRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No rejected requests</td></tr>';
        return;
    }
    
    tbody.innerHTML = rejectedRequests.map(req => `
        <tr>
            <td><strong>${req.requestId}</strong></td>
            <td>${escapeHtml(req.title)}</td>
            <td>${escapeHtml(req.rejectionReason)}</td>
            <td>${formatDate(req.rejectedDate)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewRejectionDetails('${req.id}')">
                    <i class="fas fa-info-circle"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning" onclick="resubmitRequest('${req.id}')">
                    <i class="fas fa-redo"></i> Resubmit
                </button>
            </td>
        </tr>
    `).join('');
}

function handlePhotoUpload(input) {
    const files = input.files;
    const previewContainer = document.getElementById('photoPreview');
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            uploadedPhotos.push(e.target.result);
            previewContainer.innerHTML += `
                <div class="col-3">
                    <div class="photo-preview">
                        <img src="${e.target.result}" alt="Photo">
                        <button class="remove-photo" onclick="removePhoto(${uploadedPhotos.length - 1})">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    }
}

function removePhoto(index) {
    uploadedPhotos.splice(index, 1);
    renderPhotoPreview();
}

function renderPhotoPreview() {
    const previewContainer = document.getElementById('photoPreview');
    previewContainer.innerHTML = '';
    uploadedPhotos.forEach((photo, idx) => {
        previewContainer.innerHTML += `
            <div class="col-3">
                <div class="photo-preview">
                    <img src="${photo}" alt="Photo">
                    <button class="remove-photo" onclick="removePhoto(${idx})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
    });
}

function submitRequest() {
    const title = document.getElementById('requestTitle').value;
    const description = document.getElementById('requestDescription').value;
    const type = document.getElementById('requestType').value;
    const category = document.getElementById('requestCategory').value;
    const priority = document.getElementById('requestPriority').value;
    const timeline = document.getElementById('requestTimeline').value;
    const reference = document.getElementById('requestReference').value;
    
    if (!title || !description || !type || !category || !priority) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    if (uploadedPhotos.length === 0) {
        showToast('Please upload at least one photo', 'error');
        return;
    }
    
    const newRequest = {
        id: 'REQ' + Date.now(),
        requestId: 'REQ-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4),
        title: title,
        description: description,
        type: type,
        category: category,
        priority: priority,
        timeline: timeline,
        reference: reference,
        photos: uploadedPhotos,
        requestDate: new Date().toISOString().slice(0, 10),
        daysPending: 0,
        status: 'pending_clerk'
    };
    
    pendingRequests.unshift(newRequest);
    
    updateStats();
    renderPendingTable();
    
    showToast('Work request submitted successfully!', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('newRequestModal'));
    modal.hide();
    
    // Reset form
    document.getElementById('newRequestForm').reset();
    uploadedPhotos = [];
    document.getElementById('photoPreview').innerHTML = '';
}

function viewRequest(requestId) {
    const request = adminRequests.find(r => r.id === requestId);
    if (!request) return;
    
    const modalContent = document.getElementById('requestDetailsContent');
    
    modalContent.innerHTML = `
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Request Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row"><div class="info-label">Request ID:</div><div class="info-value"><strong>${request.requestId}</strong></div></div>
                    <div class="info-row"><div class="info-label">Title:</div><div class="info-value">${escapeHtml(request.title)}</div></div>
                    <div class="info-row"><div class="info-label">Priority:</div><div class="info-value"><span class="priority-badge priority-${request.priority}">${request.priority}</span></div></div>
                </div>
                <div class="col-md-6">
                    <div class="info-row"><div class="info-label">Request Date:</div><div class="info-value">${formatDate(request.requestDate)}</div></div>
                    <div class="info-row"><div class="info-label">Submitted to Admin:</div><div class="info-value">${formatDate(request.submittedDate)}</div></div>
                </div>
            </div>
        </div>
        
        <div class="details-section">
            <h6><i class="fas fa-file-invoice me-2"></i>Clerk's Quotation</h6>
            <div class="quotation-table">
                <table class="table table-sm">
                    <thead><tr><th>Material/Item</th><th>Quantity</th><th>Unit</th><th>Rate (₹)</th><th>Amount (₹)</th></tr></thead>
                    <tbody>
                        ${request.quotation.materials ? request.quotation.materials.map(m => `
                            <tr><td>${m.name}</td><td>${m.quantity}</td><td>${m.unit}</td><td>${formatNumber(m.rate)}</td><td>${formatNumber(m.amount)}</td></tr>
                        `).join('') : '<tr><td colspan="5" class="text-center">No materials listed</td></tr>'}
                    </tbody>
                </table>
            </div>
            <div class="total-amount">
                <h5>Total Estimated Cost: ₹${formatNumber(request.quotation.total)}</h5>
                <small>Valid till: ${formatDate(request.quotation.validTill)}</small>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('viewRequestModal'));
    modal.show();
}

function viewWork(workCode) {
    window.location.href = `work-execution.html?code=${workCode}`;
}

function viewRejectionDetails(requestId) {
    const request = rejectedRequests.find(r => r.id === requestId);
    if (request) {
        showToast(`Rejection Reason: ${request.rejectionReason}`, 'info');
    }
}

function resubmitRequest(requestId) {
    const request = rejectedRequests.find(r => r.id === requestId);
    if (request) {
        showToast(`Opening resubmission form for ${request.requestId}`, 'info');
        // In real app, would open modal with pre-filled data
    }
}

function sendReminder() {
    showToast('Reminder sent to Clerk', 'success');
    bootstrap.Modal.getInstance(document.getElementById('viewRequestModal')).hide();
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
    toast.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} me-2"></i>${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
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