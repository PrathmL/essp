// Work Requests Management JavaScript
let currentRequests = [];
let selectedRequests = [];
let currentFilter = {
    status: 'all',
    taluka: 'all',
    school: 'all',
    search: '',
    dateRange: null
};
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadFilterOptions();
    await loadRequests();
    setupEventListeners();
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
    const talukaSelect = document.getElementById('filterTaluka');
    talukaSelect.innerHTML = '<option value="all">All Talukas</option>' + 
        talukas.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
}

async function loadRequests() {
    // Mock data - in real app, fetch from API
    currentRequests = getMockWorkRequests();
    
    // Apply filters
    let filteredRequests = applyFiltersToRequests(currentRequests);
    
    // Update stats
    updateStats(filteredRequests);
    
    // Update table
    renderTable(filteredRequests);
}

function getMockWorkRequests() {
    return [
        {
            id: 'WR001',
            requestId: 'REQ-2024-001',
            title: 'Classroom Flooring Repair',
            description: 'Damaged flooring in 3 classrooms needs immediate repair. The flooring has become uneven and poses safety risk for students.',
            type: 'Repair',
            category: 'Building',
            priority: 'High',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            talukaId: 1,
            talukaName: 'Pune Taluka',
            hmName: 'Suresh Patil',
            clerkName: 'Ramesh Joshi',
            requestDate: '2024-01-10',
            status: 'pending_at_admin',
            photos: ['classroom1.jpg', 'classroom2.jpg'],
            quotation: {
                materialCost: 125000,
                laborCost: 45000,
                additionalCost: 5000,
                total: 175000,
                materials: [
                    { name: 'Cement', quantity: 50, unit: 'bags', rate: 350, amount: 17500 },
                    { name: 'Tiles', quantity: 200, unit: 'sq ft', rate: 450, amount: 90000 },
                    { name: 'Sand', quantity: 100, unit: 'cft', rate: 100, amount: 10000 },
                    { name: 'Labor', quantity: 15, unit: 'days', rate: 3000, amount: 45000 }
                ],
                validTill: '2024-02-10'
            },
            timeline: {
                created: '2024-01-10 09:30:00',
                clerkReviewed: '2024-01-12 14:20:00',
                adminAction: null
            }
        },
        {
            id: 'WR002',
            requestId: 'REQ-2024-002',
            title: 'New Library Construction',
            description: 'Construction of new library building with capacity for 100 students. Need to include bookshelves, reading area, and computer section.',
            type: 'New Construction',
            category: 'Building',
            priority: 'Medium',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            talukaId: 1,
            talukaName: 'Pune Taluka',
            hmName: 'Suresh Patil',
            clerkName: 'Ramesh Joshi',
            requestDate: '2024-01-05',
            status: 'approved',
            photos: ['site1.jpg', 'plan.jpg'],
            quotation: {
                materialCost: 750000,
                laborCost: 300000,
                additionalCost: 50000,
                total: 1100000,
                materials: [
                    { name: 'Cement', quantity: 500, unit: 'bags', rate: 350, amount: 175000 },
                    { name: 'Steel', quantity: 2000, unit: 'kg', rate: 60, amount: 120000 },
                    { name: 'Bricks', quantity: 20000, unit: 'pieces', rate: 8, amount: 160000 },
                    { name: 'Wood', quantity: 500, unit: 'cft', rate: 600, amount: 300000 }
                ],
                validTill: '2024-02-05'
            },
            timeline: {
                created: '2024-01-05 11:00:00',
                clerkReviewed: '2024-01-07 10:30:00',
                adminAction: '2024-01-09 15:45:00'
            },
            adminRemarks: 'Approved with recommended budget. Proceed with construction.'
        },
        {
            id: 'WR003',
            requestId: 'REQ-2024-003',
            title: 'Toilet Renovation',
            description: 'Urgent renovation of girls toilet. Current condition is poor with broken fixtures and drainage issues.',
            type: 'Renovation',
            category: 'Sanitation',
            priority: 'Urgent',
            schoolId: 2,
            schoolName: 'Municipal School Mumbai',
            talukaId: 2,
            talukaName: 'Mumbai Taluka',
            hmName: 'Anita Desai',
            clerkName: 'Rajesh More',
            requestDate: '2024-01-08',
            status: 'pending_at_admin',
            photos: ['toilet1.jpg', 'toilet2.jpg', 'toilet3.jpg'],
            quotation: {
                materialCost: 85000,
                laborCost: 35000,
                additionalCost: 5000,
                total: 125000,
                materials: [
                    { name: 'Cement', quantity: 30, unit: 'bags', rate: 350, amount: 10500 },
                    { name: 'Tiles', quantity: 100, unit: 'sq ft', rate: 400, amount: 40000 },
                    { name: 'Sanitary Ware', quantity: 4, unit: 'sets', rate: 8000, amount: 32000 }
                ],
                validTill: '2024-02-08'
            },
            timeline: {
                created: '2024-01-08 14:15:00',
                clerkReviewed: '2024-01-10 09:45:00',
                adminAction: null
            }
        },
        {
            id: 'WR004',
            requestId: 'REQ-2024-004',
            title: 'Playground Equipment',
            description: 'Need new playground equipment including swings, slides, and see-saw for primary section.',
            type: 'New Equipment',
            category: 'Furniture',
            priority: 'Low',
            schoolId: 3,
            schoolName: 'Girls High School Nagpur',
            talukaId: 3,
            talukaName: 'Nagpur Taluka',
            hmName: 'Priya Sharma',
            clerkName: 'Vikas Thakur',
            requestDate: '2024-01-12',
            status: 'rejected',
            photos: ['playground.jpg'],
            quotation: {
                materialCost: 150000,
                laborCost: 20000,
                additionalCost: 5000,
                total: 175000,
                materials: [
                    { name: 'Swings Set', quantity: 2, unit: 'sets', rate: 35000, amount: 70000 },
                    { name: 'Slides', quantity: 2, unit: 'units', rate: 30000, amount: 60000 },
                    { name: 'See-saw', quantity: 2, unit: 'units', rate: 15000, amount: 30000 }
                ],
                validTill: '2024-02-12'
            },
            timeline: {
                created: '2024-01-12 10:00:00',
                clerkReviewed: '2024-01-14 11:30:00',
                adminAction: '2024-01-16 09:15:00'
            },
            adminRemarks: 'Rejected due to budget constraints. Please resubmit with priority items only.',
            rejectionReason: 'Budget constraints - limited funds for this quarter'
        }
    ];
}

function applyFiltersToRequests(requests) {
    let filtered = [...requests];
    
    // Status filter
    if (currentFilter.status !== 'all') {
        filtered = filtered.filter(r => r.status === currentFilter.status);
    }
    
    // Taluka filter
    if (currentFilter.taluka !== 'all') {
        filtered = filtered.filter(r => r.talukaId == currentFilter.taluka);
    }
    
    // School filter
    if (currentFilter.school !== 'all') {
        filtered = filtered.filter(r => r.schoolId == currentFilter.school);
    }
    
    // Search filter
    if (currentFilter.search) {
        const searchTerm = currentFilter.search.toLowerCase();
        filtered = filtered.filter(r => 
            r.title.toLowerCase().includes(searchTerm) ||
            r.requestId.toLowerCase().includes(searchTerm) ||
            r.schoolName.toLowerCase().includes(searchTerm)
        );
    }
    
    return filtered;
}

function updateStats(requests) {
    const pending = requests.filter(r => r.status === 'pending_at_admin').length;
    const approved = requests.filter(r => r.status === 'approved').length;
    const rejected = requests.filter(r => r.status === 'rejected').length;
    const total = requests.length;
    
    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('approvedCount').textContent = approved;
    document.getElementById('rejectedCount').textContent = rejected;
    document.getElementById('totalCount').textContent = total;
}

function renderTable(requests) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageRequests = requests.slice(startIndex, endIndex);
    const tbody = document.getElementById('requestsTableBody');
    
    if (pageRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No work requests found</td></tr>';
        document.getElementById('tableInfo').textContent = 'Showing 0 of 0 entries';
        renderPagination(requests.length);
        return;
    }
    
    tbody.innerHTML = pageRequests.map(request => `
        <tr>
            <td>
                <input type="checkbox" class="request-checkbox" value="${request.id}" 
                       onclick="toggleSelectRequest('${request.id}')">
            </td>
            <td><strong>${request.requestId}</strong></td>
            <td>${request.title}</td>
            <td>${request.schoolName}</td>
            <td>${request.talukaName}</td>
            <td>${formatDate(request.requestDate)}</td>
            <td>₹${formatNumber(request.quotation.total)}</td>
            <td>${getStatusBadge(request.status)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="viewRequest('${request.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                ${request.status === 'pending_at_admin' ? `
                    <button class="btn btn-sm btn-success me-1" onclick="approveRequest('${request.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="showRejectModal('${request.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');
    
    document.getElementById('tableInfo').textContent = `Showing ${startIndex + 1} to ${Math.min(endIndex, requests.length)} of ${requests.length} entries`;
    renderPagination(requests.length);
    
    // Update bulk approve button visibility
    const hasPending = requests.some(r => r.status === 'pending_at_admin');
    document.getElementById('bulkApproveBtn').style.display = hasPending ? 'inline-block' : 'none';
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1})">Previous</a>
        </li>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `
                <li class="page-item ${currentPage === i ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    html += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1})">Next</a>
        </li>
    `;
    
    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    const filtered = applyFiltersToRequests(currentRequests);
    renderTable(filtered);
}

function applyFilters() {
    currentFilter.status = document.getElementById('filterStatus').value;
    currentFilter.taluka = document.getElementById('filterTaluka').value;
    currentFilter.school = document.getElementById('filterSchool').value;
    currentFilter.search = document.getElementById('searchInput').value;
    
    currentPage = 1;
    const filtered = applyFiltersToRequests(currentRequests);
    renderTable(filtered);
}

function resetFilters() {
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterTaluka').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('searchInput').value = '';
    
    currentFilter = {
        status: 'all',
        taluka: 'all',
        school: 'all',
        search: '',
        dateRange: null
    };
    currentPage = 1;
    
    const filtered = applyFiltersToRequests(currentRequests);
    renderTable(filtered);
}

function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.request-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
        const requestId = checkbox.value;
        if (selectAll.checked) {
            if (!selectedRequests.includes(requestId)) {
                selectedRequests.push(requestId);
            }
        } else {
            selectedRequests = selectedRequests.filter(id => id !== requestId);
        }
    });
}

function toggleSelectRequest(requestId) {
    const index = selectedRequests.indexOf(requestId);
    if (index === -1) {
        selectedRequests.push(requestId);
    } else {
        selectedRequests.splice(index, 1);
    }
    
    // Update select all checkbox
    const checkboxes = document.querySelectorAll('.request-checkbox');
    const selectAll = document.getElementById('selectAll');
    selectAll.checked = checkboxes.length === selectedRequests.length;
}

function viewRequest(requestId) {
    const request = currentRequests.find(r => r.id === requestId);
    if (!request) return;
    
    const modalContent = document.getElementById('requestDetailsContent');
    const modalFooter = document.getElementById('requestModalFooter');
    
    modalContent.innerHTML = `
        <div class="request-info-section">
            <h6><i class="fas fa-info-circle me-2"></i>Request Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Request ID:</div>
                        <div class="info-value"><strong>${request.requestId}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Title:</div>
                        <div class="info-value">${request.title}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Type:</div>
                        <div class="info-value">${request.type} / ${request.category}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Priority:</div>
                        <div class="info-value"><span class="badge ${getPriorityClass(request.priority)}">${request.priority}</span></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">School:</div>
                        <div class="info-value">${request.schoolName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Taluka:</div>
                        <div class="info-value">${request.talukaName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Head Master:</div>
                        <div class="info-value">${request.hmName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Clerk:</div>
                        <div class="info-value">${request.clerkName}</div>
                    </div>
                </div>
            </div>
            <div class="mt-3">
                <div class="info-row">
                    <div class="info-label">Description:</div>
                    <div class="info-value">${request.description}</div>
                </div>
            </div>
        </div>
        
        <div class="request-info-section">
            <h6><i class="fas fa-images me-2"></i>Photos</h6>
            <div class="photo-gallery">
                ${request.photos.map(photo => `
                    <div class="gallery-item" onclick="viewImage('${photo}')">
                        <img src="../common/assets/images/placeholder.jpg" alt="Work Photo">
                        <div class="gallery-caption">Work Site Photo</div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="request-info-section">
            <h6><i class="fas fa-chart-line me-2"></i>Clerk's Quotation</h6>
            <div class="quotation-table">
                <table class="table table-sm">
                    <thead>
                        <tr>
                            <th>Material/Item</th>
                            <th>Quantity</th>
                            <th>Unit</th>
                            <th>Rate (₹)</th>
                            <th>Amount (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${request.quotation.materials.map(m => `
                            <tr>
                                <td>${m.name}</td>
                                <td>${m.quantity}</td>
                                <td>${m.unit}</td>
                                <td>${formatNumber(m.rate)}</td>
                                <td>${formatNumber(m.amount)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="total-amount mt-3">
                <h4>Total Estimated Cost: ₹${formatNumber(request.quotation.total)}</h4>
                <small>Valid till: ${formatDate(request.quotation.validTill)}</small>
            </div>
        </div>
        
        <div class="request-info-section">
            <h6><i class="fas fa-clock me-2"></i>Timeline</h6>
            <div class="timeline">
                <div class="timeline-item">
                    <div class="timeline-date">${formatDateTime(request.timeline.created)}</div>
                    <div class="timeline-title">Request Created by Head Master</div>
                </div>
                <div class="timeline-item">
                    <div class="timeline-date">${formatDateTime(request.timeline.clerkReviewed)}</div>
                    <div class="timeline-title">Quotation Prepared by Clerk</div>
                </div>
                ${request.timeline.adminAction ? `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(request.timeline.adminAction)}</div>
                        <div class="timeline-title">Admin ${request.status === 'approved' ? 'Approved' : 'Rejected'}</div>
                        ${request.adminRemarks ? `<div class="timeline-desc">Remarks: ${request.adminRemarks}</div>` : ''}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    // Update footer based on status
    if (request.status === 'pending_at_admin') {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button type="button" class="btn btn-success" onclick="approveRequestFromModal('${request.id}')">
                <i class="fas fa-check me-2"></i>Approve Request
            </button>
            <button type="button" class="btn btn-danger" onclick="showRejectModalFromModal('${request.id}')">
                <i class="fas fa-times me-2"></i>Reject Request
            </button>
        `;
    } else {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            ${request.status === 'approved' ? 
                `<button type="button" class="btn btn-primary" onclick="createWorkFromRequest('${request.id}')">
                    <i class="fas fa-plus-circle me-2"></i>Create Work
                </button>` : ''}
        `;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('viewRequestModal'));
    modal.show();
}

function showRejectModal(requestId) {
    document.getElementById('rejectRequestId').value = requestId;
    document.getElementById('rejectReason').value = '';
    document.getElementById('rejectNotes').value = '';
    const modal = new bootstrap.Modal(document.getElementById('rejectModal'));
    modal.show();
}

function showRejectModalFromModal(requestId) {
    // Close view modal first
    bootstrap.Modal.getInstance(document.getElementById('viewRequestModal')).hide();
    // Then show reject modal
    setTimeout(() => {
        showRejectModal(requestId);
    }, 300);
}

function confirmReject() {
    const requestId = document.getElementById('rejectRequestId').value;
    const reason = document.getElementById('rejectReason').value;
    const notes = document.getElementById('rejectNotes').value;
    
    if (!reason) {
        showToast('Please provide a rejection reason', 'error');
        return;
    }
    
    // Update request status
    const request = currentRequests.find(r => r.id === requestId);
    if (request) {
        request.status = 'rejected';
        request.rejectionReason = reason;
        request.adminRemarks = notes;
        request.timeline.adminAction = new Date().toISOString().slice(0, 19).replace('T', ' ');
        
        showToast(`Request ${request.requestId} rejected successfully`, 'success');
        
        // Reload data
        const filtered = applyFiltersToRequests(currentRequests);
        renderTable(filtered);
        updateStats(filtered);
    }
    
    // Close modal
    bootstrap.Modal.getInstance(document.getElementById('rejectModal')).hide();
}

function approveRequest(requestId) {
    if (confirm('Are you sure you want to approve this work request?')) {
        const request = currentRequests.find(r => r.id === requestId);
        if (request) {
            request.status = 'approved';
            request.timeline.adminAction = new Date().toISOString().slice(0, 19).replace('T', ' ');
            
            showToast(`Request ${request.requestId} approved successfully`, 'success');
            
            const filtered = applyFiltersToRequests(currentRequests);
            renderTable(filtered);
            updateStats(filtered);
        }
    }
}

function approveRequestFromModal(requestId) {
    // Close view modal
    bootstrap.Modal.getInstance(document.getElementById('viewRequestModal')).hide();
    // Then approve
    setTimeout(() => {
        approveRequest(requestId);
    }, 300);
}

function bulkApprove() {
    if (selectedRequests.length === 0) {
        showToast('Please select at least one request to approve', 'warning');
        return;
    }
    
    if (confirm(`Are you sure you want to approve ${selectedRequests.length} request(s)?`)) {
        selectedRequests.forEach(requestId => {
            const request = currentRequests.find(r => r.id === requestId);
            if (request && request.status === 'pending_at_admin') {
                request.status = 'approved';
                request.timeline.adminAction = new Date().toISOString().slice(0, 19).replace('T', ' ');
            }
        });
        
        showToast(`${selectedRequests.length} request(s) approved successfully`, 'success');
        
        selectedRequests = [];
        const filtered = applyFiltersToRequests(currentRequests);
        renderTable(filtered);
        updateStats(filtered);
    }
}

function createWorkFromRequest(requestId) {
    const request = currentRequests.find(r => r.id === requestId);
    if (request) {
        showToast(`Redirecting to create work from ${request.requestId}`, 'info');
        // Store request data in sessionStorage for work creation page
        sessionStorage.setItem('workFromRequest', JSON.stringify(request));
        // Redirect to work creation page
        setTimeout(() => {
            window.location.href = 'work-creation.html';
        }, 500);
    }
}

function exportRequests() {
    const filtered = applyFiltersToRequests(currentRequests);
    const csv = convertToCSV(filtered);
    downloadCSV(csv, 'work-requests-export.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(requests) {
    const headers = ['Request ID', 'Title', 'School', 'Taluka', 'Request Date', 'Est. Cost', 'Status'];
    const rows = requests.map(r => [
        r.requestId,
        r.title,
        r.schoolName,
        r.talukaName,
        r.requestDate,
        r.quotation.total,
        r.status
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

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-IN');
}

function formatNumber(num) {
    if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function getStatusBadge(status) {
    switch(status) {
        case 'pending_at_admin':
            return '<span class="badge badge-warning">Pending at Admin</span>';
        case 'approved':
            return '<span class="badge badge-success">Approved</span>';
        case 'rejected':
            return '<span class="badge badge-danger">Rejected</span>';
        default:
            return '<span class="badge badge-info">' + status + '</span>';
    }
}

function getPriorityClass(priority) {
    switch(priority) {
        case 'Urgent':
            return 'badge-danger';
        case 'High':
            return 'badge-warning';
        case 'Medium':
            return 'badge-info';
        default:
            return 'badge-secondary';
    }
}

function viewImage(imagePath) {
    // In real app, open image modal
    showToast('Image viewer coming soon', 'info');
}

function setupEventListeners() {
    // Add event listeners for filter changes
    document.getElementById('filterStatus').addEventListener('change', applyFilters);
    document.getElementById('filterTaluka').addEventListener('change', function() {
        // Load schools based on selected taluka
        const talukaId = this.value;
        if (talukaId !== 'all') {
            const schools = getSchoolsByTalukaId(parseInt(talukaId));
            const schoolSelect = document.getElementById('filterSchool');
            schoolSelect.innerHTML = '<option value="all">All Schools</option>' + 
                schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
        } else {
            document.getElementById('filterSchool').innerHTML = '<option value="all">All Schools</option>';
        }
        applyFilters();
    });
    document.getElementById('filterSchool').addEventListener('change', applyFilters);
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') applyFilters();
    });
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