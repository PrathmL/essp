// Sachiv Work Monitoring JavaScript
let allWorks = [];
let filteredWorks = [];
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadWorks();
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

async function loadWorks() {
    // Mock data for works in Sachiv's taluka
    allWorks = getMockWorks();
    updateStats();
}

function getMockWorks() {
    const currentDate = new Date();
    
    return [
        {
            id: 'W001',
            code: 'SAM-2024-001',
            title: 'Classroom Repair - ZP School',
            description: 'Repair of 3 classrooms with damaged walls and flooring',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            status: 'in_progress',
            progress: 45,
            stages: [
                { name: 'Demolition', weightage: 10, completed: true, progress: 100 },
                { name: 'Flooring', weightage: 30, completed: true, progress: 100 },
                { name: 'Wall Repair', weightage: 30, completed: false, progress: 50 },
                { name: 'Painting', weightage: 20, completed: false, progress: 0 },
                { name: 'Finishing', weightage: 10, completed: false, progress: 0 }
            ],
            fundAllocated: 500000,
            fundUtilized: 225000,
            startDate: '2024-01-15',
            expectedCompletionDate: '2024-03-15',
            lastUpdateDate: '2024-01-25',
            daysSinceUpdate: 60,
            updates: [
                { date: '2024-01-25', progress: 45, stage: 'Wall Repair', remarks: 'Wall repair in progress', photos: ['wall1.jpg'], expenditure: 75000 },
                { date: '2024-01-20', progress: 30, stage: 'Flooring', remarks: 'Flooring completed', photos: ['floor1.jpg'], expenditure: 100000 }
            ],
            blockers: [{ id: 'B001', title: 'Material Shortage', status: 'in_progress' }]
        },
        {
            id: 'W002',
            code: 'SAM-2024-002',
            title: 'Library Construction - Municipal School',
            description: 'Construction of new library building',
            schoolId: 2,
            schoolName: 'Municipal School Pune',
            status: 'active',
            progress: 25,
            stages: [
                { name: 'Foundation', weightage: 20, completed: true, progress: 100 },
                { name: 'Structure', weightage: 40, completed: false, progress: 30 },
                { name: 'Roofing', weightage: 20, completed: false, progress: 0 },
                { name: 'Finishing', weightage: 20, completed: false, progress: 0 }
            ],
            fundAllocated: 1100000,
            fundUtilized: 275000,
            startDate: '2024-01-10',
            expectedCompletionDate: '2024-04-10',
            lastUpdateDate: '2024-01-28',
            daysSinceUpdate: 57,
            updates: [{ date: '2024-01-28', progress: 25, stage: 'Structure', remarks: 'Structure work in progress', photos: ['structure1.jpg'], expenditure: 125000 }],
            blockers: []
        },
        {
            id: 'W003',
            code: 'SAM-2024-003',
            title: 'Toilet Renovation - Girls School',
            description: 'Urgent renovation of girls toilet',
            schoolId: 3,
            schoolName: 'Girls High School Pune',
            status: 'on_hold',
            progress: 15,
            stages: [
                { name: 'Demolition', weightage: 20, completed: true, progress: 100 },
                { name: 'Plumbing', weightage: 40, completed: false, progress: 20 },
                { name: 'Tiling', weightage: 25, completed: false, progress: 0 },
                { name: 'Fixtures', weightage: 15, completed: false, progress: 0 }
            ],
            fundAllocated: 125000,
            fundUtilized: 18750,
            startDate: '2024-01-18',
            expectedCompletionDate: '2024-02-28',
            lastUpdateDate: '2024-01-22',
            daysSinceUpdate: 63,
            updates: [{ date: '2024-01-22', progress: 15, stage: 'Plumbing', remarks: 'Plumbing work started', photos: ['plumbing1.jpg'], expenditure: 18750 }],
            blockers: [{ id: 'B002', title: 'Material Delay', status: 'new' }]
        },
        {
            id: 'W004',
            code: 'SAM-2024-004',
            title: 'Electrical Upgrade - Primary School',
            description: 'Upgrade old electrical wiring',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            status: 'completed',
            progress: 100,
            stages: [
                { name: 'Planning', weightage: 10, completed: true, progress: 100 },
                { name: 'Wiring', weightage: 50, completed: true, progress: 100 },
                { name: 'Fixtures', weightage: 30, completed: true, progress: 100 },
                { name: 'Testing', weightage: 10, completed: true, progress: 100 }
            ],
            fundAllocated: 350000,
            fundUtilized: 342000,
            startDate: '2024-01-05',
            expectedCompletionDate: '2024-02-05',
            completionDate: '2024-02-01',
            lastUpdateDate: '2024-02-01',
            daysSinceUpdate: 33,
            updates: [{ date: '2024-02-01', progress: 100, stage: 'Testing', remarks: 'All work completed', photos: ['final1.jpg'], expenditure: 42000 }],
            blockers: []
        }
    ];
}

function updateStats() {
    const total = allWorks.length;
    const active = allWorks.filter(w => w.status === 'active' || w.status === 'in_progress').length;
    const completed = allWorks.filter(w => w.status === 'completed').length;
    const overdue = allWorks.filter(w => {
        if (w.status === 'completed') return false;
        const expectedDate = new Date(w.expectedCompletionDate);
        return expectedDate < new Date();
    }).length;
    
    document.getElementById('totalWorks').textContent = total;
    document.getElementById('activeWorks').textContent = active;
    document.getElementById('completedWorks').textContent = completed;
    document.getElementById('overdueWorks').textContent = overdue;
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
    const progressRange = document.getElementById('filterProgress').value;
    const updateStatus = document.getElementById('filterUpdate').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredWorks = [...allWorks];
    
    // Status filter
    if (status !== 'all') {
        filteredWorks = filteredWorks.filter(w => w.status === status);
    }
    
    // School filter
    if (school !== 'all') {
        filteredWorks = filteredWorks.filter(w => w.schoolId == school);
    }
    
    // Progress range filter
    if (progressRange !== 'all') {
        const [min, max] = progressRange.split('-').map(Number);
        filteredWorks = filteredWorks.filter(w => w.progress >= min && w.progress <= max);
    }
    
    // Update status filter
    if (updateStatus === 'overdue') {
        filteredWorks = filteredWorks.filter(w => w.daysSinceUpdate > 15);
    } else if (updateStatus === 'on_time') {
        filteredWorks = filteredWorks.filter(w => w.daysSinceUpdate <= 15);
    }
    
    // Search filter
    if (searchTerm) {
        filteredWorks = filteredWorks.filter(w => 
            w.code.toLowerCase().includes(searchTerm) ||
            w.title.toLowerCase().includes(searchTerm) ||
            w.schoolName.toLowerCase().includes(searchTerm)
        );
    }
    
    document.getElementById('worksCount').textContent = `Showing ${filteredWorks.length} works`;
    currentPage = 1;
    renderTable();
}

function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageWorks = filteredWorks.slice(startIndex, endIndex);
    const tbody = document.getElementById('worksTableBody');
    
    if (pageWorks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No works found</td></tr>';
        renderPagination(0);
        return;
    }
    
    tbody.innerHTML = pageWorks.map(work => `
        <tr class="work-row">
            <td><strong>${work.code}</strong></td>
            <td>${escapeHtml(work.title)}</td>
            <td>${work.schoolName}</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1" style="height: 6px;">
                        <div class="progress-bar" style="width: ${work.progress}%"></div>
                    </div>
                    <span class="small">${work.progress}%</span>
                </div>
            </td>
            <td><span class="status-badge status-${work.status}">${formatStatus(work.status)}</span></td>
            <td>${formatDate(work.lastUpdateDate)}</td>
            <td class="${work.daysSinceUpdate > 15 ? 'update-overdue' : 'update-on-time'}">
                ${work.daysSinceUpdate} days
                ${work.daysSinceUpdate > 15 ? '<i class="fas fa-exclamation-triangle ms-1"></i>' : ''}
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewWorkDetails('${work.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-warning ms-1" onclick="sendReminderToSchool('${work.id}')">
                    <i class="fas fa-bell"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    renderPagination(filteredWorks.length);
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

function viewWorkDetails(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('workDetailsContent');
    
    // Calculate days remaining
    const expectedDate = new Date(work.expectedCompletionDate);
    const today = new Date();
    const daysRemaining = Math.ceil((expectedDate - today) / (1000 * 60 * 60 * 24));
    
    modalContent.innerHTML = `
        <!-- Work Overview -->
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Work Overview</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Work Code:</div>
                        <div class="info-value"><strong>${work.code}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Title:</div>
                        <div class="info-value">${escapeHtml(work.title)}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">School:</div>
                        <div class="info-value">${work.schoolName}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Status:</div>
                        <div class="info-value"><span class="status-badge status-${work.status}">${formatStatus(work.status)}</span></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Progress:</div>
                        <div class="info-value">${work.progress}%</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Last Update:</div>
                        <div class="info-value">${formatDate(work.lastUpdateDate)} (${work.daysSinceUpdate} days ago)</div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Stage-wise Progress -->
        <div class="details-section">
            <h6><i class="fas fa-layer-group me-2"></i>Stage-wise Progress</h6>
            ${work.stages.map(stage => `
                <div class="stage-item">
                    <div class="stage-name">${stage.name} <span class="text-muted small">(${stage.weightage}%)</span></div>
                    <div class="stage-progress">
                        <div class="progress" style="height: 8px;">
                            <div class="progress-bar ${stage.completed ? 'bg-success' : ''}" style="width: ${stage.progress}%"></div>
                        </div>
                        <span class="small">${stage.progress}%</span>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <!-- Fund Tracking -->
        <div class="details-section">
            <h6><i class="fas fa-rupee-sign me-2"></i>Fund Tracking</h6>
            <div class="fund-summary">
                <div class="fund-row">
                    <span class="fund-label">Allocated Amount:</span>
                    <span class="fund-value">₹${formatNumber(work.fundAllocated)}</span>
                </div>
                <div class="fund-row">
                    <span class="fund-label">Utilized Amount:</span>
                    <span class="fund-value">₹${formatNumber(work.fundUtilized)}</span>
                </div>
                <div class="fund-row">
                    <span class="fund-label">Remaining Amount:</span>
                    <span class="fund-value">₹${formatNumber(work.fundAllocated - work.fundUtilized)}</span>
                </div>
                <div class="progress mt-2" style="height: 8px;">
                    <div class="progress-bar" style="width: ${(work.fundUtilized / work.fundAllocated * 100)}%"></div>
                </div>
            </div>
        </div>
        
        <!-- Timeline -->
        <div class="details-section">
            <h6><i class="fas fa-history me-2"></i>Update Timeline</h6>
            <div class="timeline">
                ${work.updates.map(update => `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(update.date)}</div>
                        <div class="timeline-title">Progress: ${update.progress}% - ${update.stage}</div>
                        <div class="timeline-desc">${escapeHtml(update.remarks)}</div>
                        <div class="timeline-desc text-muted small mt-1">
                            <i class="fas fa-rupee-sign me-1"></i>Expenditure: ₹${formatNumber(update.expenditure)} |
                            <i class="fas fa-image me-1"></i>${update.photos.length} photos
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <!-- Blockers -->
        ${work.blockers.length > 0 ? `
            <div class="details-section">
                <h6><i class="fas fa-exclamation-triangle me-2 text-warning"></i>Active Blockers</h6>
                ${work.blockers.map(blocker => `
                    <div class="alert alert-warning mb-2">
                        <div class="d-flex justify-content-between">
                            <strong>${escapeHtml(blocker.title)}</strong>
                            <span class="badge bg-warning">${blocker.status}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <!-- Schedule Info -->
        <div class="details-section">
            <h6><i class="fas fa-calendar me-2"></i>Schedule</h6>
            <div class="info-row">
                <div class="info-label">Start Date:</div>
                <div class="info-value">${formatDate(work.startDate)}</div>
            </div>
            <div class="info-row">
                <div class="info-label">Expected Completion:</div>
                <div class="info-value">${formatDate(work.expectedCompletionDate)}</div>
            </div>
            <div class="info-row">
                <div class="info-label">Days Remaining:</div>
                <div class="info-value ${daysRemaining < 0 ? 'text-danger' : ''}">${daysRemaining} days</div>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('workDetailsModal'));
    modal.show();
}

function sendReminder() {
    showToast('Reminder sent to Head Master', 'success');
}

function sendReminderToSchool(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (work) {
        showToast(`Reminder sent to ${work.schoolName} for work ${work.code}`, 'success');
    }
}

function resetFilters() {
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('filterProgress').value = 'all';
    document.getElementById('filterUpdate').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadWorks();
        applyFilters();
        showToast('Data refreshed', 'success');
    }, 500);
}

function exportWorks() {
    const csv = convertToCSV(filteredWorks);
    downloadCSV(csv, 'works-export.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(works) {
    const headers = ['Work Code', 'Title', 'School', 'Progress', 'Status', 'Last Update', 'Days Since Update'];
    const rows = works.map(w => [
        w.code,
        w.title,
        w.schoolName,
        w.progress + '%',
        w.status,
        w.lastUpdateDate,
        w.daysSinceUpdate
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
    const map = { 'active': 'Active', 'in_progress': 'In Progress', 'on_hold': 'On Hold', 'completed': 'Completed' };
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