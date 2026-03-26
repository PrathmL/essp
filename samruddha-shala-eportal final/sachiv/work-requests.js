// Sachiv Work Requests JavaScript
let allRequests = [];
let filteredRequests = [];
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadRequests();
    await loadSchoolFilter();
    applyFilters();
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

async function loadRequests() {
    // Mock work requests data for Sachiv's taluka
    allRequests = getMockRequests();
    updateStats();
}

function getMockRequests() {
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
            hmName: 'Suresh Patil',
            clerkName: 'Ramesh Joshi',
            requestDate: '2024-01-10',
            status: 'pending_at_clerk',
            daysPending: 75,
            photos: ['classroom1.jpg', 'classroom2.jpg'],
            quotation: null,
            timeline: {
                created: '2024-01-10 09:30:00',
                clerkReviewed: null,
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
            schoolId: 2,
            schoolName: 'Municipal School Pune',
            hmName: 'Anita Desai',
            clerkName: 'Rajesh More',
            requestDate: '2024-01-05',
            status: 'pending_at_admin',
            daysPending: 80,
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
                adminAction: null
            }
        },
        {
            id: 'WR003',
            requestId: 'REQ-2024-003',
            title: 'Toilet Renovation',
            description: 'Urgent renovation of girls toilet. Current condition is poor with broken fixtures and drainage issues.',
            type: 'Renovation',
            category: 'Sanitation',
            priority: 'Urgent',
            schoolId: 3,
            schoolName: 'Girls High School Pune',
            hmName: 'Priya Sharma',
            clerkName: 'Vikas Thakur',
            requestDate: '2024-01-08',
            status: 'approved',
            daysPending: 0,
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
                adminAction: '2024-01-12 11:30:00'
            },
            adminRemarks: 'Approved. Proceed with renovation.'
        },
        {
            id: 'WR004',
            requestId: 'REQ-2024-004',
            title: 'Playground Equipment',
            description: 'Need new playground equipment including swings, slides, and see-saw for primary section.',
            type: 'New Equipment',
            category: 'Furniture',
            priority: 'Low',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            hmName: 'Sanjay Patil',
            clerkName: 'Nitin Kale',
            requestDate: '2024-01-12',
            status: 'rejected',
            daysPending: 0,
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
            adminRemarks: 'Rejected due to budget constraints.',
            rejectionReason: 'Budget constraints - limited funds for this quarter'
        },
        {
            id: 'WR005',
            requestId: 'REQ-2024-005',
            title: 'Electrical Wiring Upgrade',
            description: 'Upgrade old electrical wiring in main building. Current wiring is outdated and causing frequent short circuits.',
            type: 'Repair',
            category: 'Electrical',
            priority: 'High',
            schoolId: 5,
            schoolName: 'Rural School Pune',
            hmName: 'Ramesh Gaikwad',
            clerkName: 'Mahesh Shinde',
            requestDate: '2024-01-15',
            status: 'pending_at_clerk',
            daysPending: 70,
            photos: ['wiring1.jpg', 'wiring2.jpg'],
            quotation: null,
            timeline: {
                created: '2024-01-15 09:00:00',
                clerkReviewed: null,
                adminAction: null
            }
        }
    ];
}

function updateStats() {
    const total = allRequests.length;
    const pendingAtClerk = allRequests.filter(r => r.status === 'pending_at_clerk').length;
    const pendingAtAdmin = allRequests.filter(r => r.status === 'pending_at_admin').length;
    const approved = allRequests.filter(r => r.status === 'approved').length;
    const rejected = allRequests.filter(r => r.status === 'rejected').length;
    
    document.getElementById('totalRequests').textContent = total;
    document.getElementById('pendingRequests').textContent = pendingAtClerk;
    document.getElementById('approvedRequests').textContent = approved;
    document.getElementById('rejectedRequests').textContent = rejected;
}

async function loadSchoolFilter() {
    const schools = getSchoolsInTaluka();
    const schoolSelect = document.getElementById('filterSchool');
    schoolSelect.innerHTML = '<option value="all">All Schools</option>' + 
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

function applyFilters() {
    const status = document.getElementById('filterStatus').value;
    const school = document.getElementById('filterSchool').value;
    const priority = document.getElementById('filterPriority').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredRequests = [...allRequests];
    
    // Status filter
    if (status !== 'all') {
        filteredRequests = filteredRequests.filter(r => r.status === status);
    }
    
    // School filter
    if (school !== 'all') {
        filteredRequests = filteredRequests.filter(r => r.schoolId == school);
    }
    
    // Priority filter
    if (priority !== 'all') {
        filteredRequests = filteredRequests.filter(r => r.priority === priority);
    }
    
    // Search filter
    if (searchTerm) {
        filteredRequests = filteredRequests.filter(r => 
            r.requestId.toLowerCase().includes(searchTerm) ||
            r.title.toLowerCase().includes(searchTerm) ||
            r.schoolName.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    renderTable();
}

function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageRequests = filteredRequests.slice(startIndex, endIndex);
    const tbody = document.getElementById('requestsTableBody');
    
    if (pageRequests.length === 0) {
        tbody.innerHTML = '发展<td colspan="9" class="text-center">No work requests found</td>发展';
        renderPagination(0);
        return;
    }
    
    tbody.innerHTML = pageRequests.map(request => `
        <tr class="request-row">
            <td><strong>${request.requestId}</strong></td>
            <td>${escapeHtml(request.title)}</td>
            <td>${request.schoolName}</td>
            <td>${formatDate(request.requestDate)}</td>
            <td><span class="priority-badge priority-${request.priority}">${request.priority}</span></td>
            <td>${request.quotation ? '₹' + formatNumber(request.quotation.total) : 'Pending'}</td>
            <td><span class="status-badge status-${request.status}">${formatStatus(request.status)}</span></td>
            <td class="${request.daysPending > 30 ? 'text-danger' : ''}">
                ${request.status === 'pending_at_clerk' || request.status === 'pending_at_admin' ? request.daysPending + ' days' : '-'}
                ${request.daysPending > 30 && request.status !== 'approved' && request.status !== 'rejected' ? '<i class="fas fa-exclamation-triangle ms-1"></i>' : ''}
            </td>
            <tr>
                <button class="btn btn-sm btn-outline-primary" onclick="viewRequest('${request.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning ms-1" onclick="sendReminderToSchool('${request.id}')">
                    <i class="fas fa-bell"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    renderPagination(filteredRequests.length);
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination').querySelector('.pagination');
    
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
    renderTable();
}

function viewRequest(requestId) {
    const request = allRequests.find(r => r.id === requestId);
    if (!request) return;
    
    const modalContent = document.getElementById('requestDetailsContent');
    
    modalContent.innerHTML = `
        <!-- Request Information -->
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Request Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Request ID:</div>
                        <div class="info-value"><strong>${request.requestId}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Title:</div>
                        <div class="info-value">${escapeHtml(request.title)}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Type:</div>
                        <div class="info-value">${request.type} / ${request.category}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Priority:</div>
                        <div class="info-value"><span class="priority-badge priority-${request.priority}">${request.priority}</span></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">School:</div>
                        <div class="info-value">${request.schoolName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Head Master:</div>
                        <div class="info-value">${request.hmName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Clerk:</div>
                        <div class="info-value">${request.clerkName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Request Date:</div>
                        <div class="info-value">${formatDateTime(request.requestDate)}</div>
                    </div>
                </div>
            </div>
            <div class="mt-3">
                <div class="info-row">
                    <div class="info-label">Description:</div>
                    <div class="info-value">${escapeHtml(request.description)}</div>
                </div>
            </div>
        </div>
        
        <!-- Photos -->
        <div class="details-section">
            <h6><i class="fas fa-images me-2"></i>Photos</h6>
            <div class="photo-gallery">
                ${request.photos.map(photo => `
                    <div class="gallery-item" onclick="viewImage('${photo}')">
                        <img src="../common/assets/images/placeholder.jpg" alt="Work Photo">
                    </div>
                `).join('')}
            </div>
        </div>
        
        ${request.quotation ? `
            <!-- Quotation Details -->
            <div class="details-section">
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
                <div class="total-amount">
                    <h5>Total Estimated Cost: ₹${formatNumber(request.quotation.total)}</h5>
                    <small>Valid till: ${formatDate(request.quotation.validTill)}</small>
                </div>
            </div>
        ` : '<div class="alert alert-info">Quotation not yet prepared by Clerk</div>'}
        
        <!-- Timeline -->
        <div class="details-section">
            <h6><i class="fas fa-clock me-2"></i>Timeline</h6>
            <div class="timeline">
                <div class="timeline-item">
                    <div class="timeline-date">${formatDateTime(request.timeline.created)}</div>
                    <div class="timeline-title">Request Created by Head Master</div>
                </div>
                ${request.timeline.clerkReviewed ? `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(request.timeline.clerkReviewed)}</div>
                        <div class="timeline-title">Quotation Prepared by Clerk</div>
                    </div>
                ` : '<div class="timeline-item"><div class="timeline-title text-muted">Waiting for Clerk review...</div></div>'}
                ${request.timeline.adminAction ? `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(request.timeline.adminAction)}</div>
                        <div class="timeline-title">Admin ${request.status === 'approved' ? 'Approved' : 'Rejected'}</div>
                        ${request.adminRemarks ? `<div class="timeline-desc">Remarks: ${escapeHtml(request.adminRemarks)}</div>` : ''}
                    </div>
                ` : request.status === 'pending_at_admin' ? `
                    <div class="timeline-item">
                        <div class="timeline-title text-warning">Pending Admin Approval</div>
                    </div>
                ` : ''}
            </div>
        </div>
        
        ${request.rejectionReason ? `
            <div class="details-section">
                <h6><i class="fas fa-ban me-2 text-danger"></i>Rejection Reason</h6>
                <div class="alert alert-danger">
                    ${escapeHtml(request.rejectionReason)}
                </div>
            </div>
        ` : ''}
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('viewRequestModal'));
    modal.show();
}

function sendReminder() {
    showToast('Reminder sent to concerned parties', 'success');
    bootstrap.Modal.getInstance(document.getElementById('viewRequestModal')).hide();
}

function sendReminderToSchool(requestId) {
    const request = allRequests.find(r => r.id === requestId);
    if (request) {
        let recipient = '';
        if (request.status === 'pending_at_clerk') {
            recipient = `Clerk at ${request.schoolName}`;
        } else if (request.status === 'pending_at_admin') {
            recipient = 'Admin';
        } else {
            recipient = request.schoolName;
        }
        showToast(`Reminder sent to ${recipient} for request ${request.requestId}`, 'success');
    }
}

function resetFilters() {
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('filterPriority').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadRequests();
        applyFilters();
        showToast('Data refreshed', 'success');
    }, 500);
}

function exportRequests() {
    const csv = convertToCSV(filteredRequests);
    downloadCSV(csv, 'work-requests-export.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(requests) {
    const headers = ['Request ID', 'Title', 'School', 'Request Date', 'Priority', 'Est. Cost', 'Status', 'Days Pending'];
    const rows = requests.map(r => [
        r.requestId,
        r.title,
        r.schoolName,
        r.requestDate,
        r.priority,
        r.quotation ? r.quotation.total : 'Pending',
        r.status,
        r.status === 'pending_at_clerk' || r.status === 'pending_at_admin' ? r.daysPending : '-'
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

function formatStatus(status) {
    const map = {
        'pending_at_clerk': 'Pending at Clerk',
        'pending_at_admin': 'Pending at Admin',
        'approved': 'Approved',
        'rejected': 'Rejected'
    };
    return map[status] || status;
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

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function viewImage(imagePath) {
    showToast('Image viewer coming soon', 'info');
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