// Work Monitoring JavaScript
let allWorks = [];
let filteredWorks = [];
let currentView = 'grid';
let currentPage = 1;
const itemsPerPage = 12;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadFilterOptions();
    await loadWorks();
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

async function loadWorks() {
    // Mock data - in real app, fetch from API
    allWorks = getMockWorks();
    applyFilters();
}

function getMockWorks() {
    return [
        {
            id: 'W001',
            code: 'SAM-2024-001',
            title: 'Classroom Repair - ZP School',
            description: 'Repair of 3 classrooms with damaged walls and flooring',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            talukaId: 1,
            talukaName: 'Pune Taluka',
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
            lastUpdateBy: 'Suresh Patil',
            updates: [
                {
                    date: '2024-01-25',
                    progress: 45,
                    stage: 'Wall Repair',
                    remarks: 'Wall repair work in progress. 50% completed.',
                    photos: ['wall1.jpg', 'wall2.jpg'],
                    expenditure: 75000
                },
                {
                    date: '2024-01-20',
                    progress: 30,
                    stage: 'Flooring',
                    remarks: 'Flooring completed for 2 classrooms.',
                    photos: ['floor1.jpg', 'floor2.jpg'],
                    expenditure: 100000
                },
                {
                    date: '2024-01-15',
                    progress: 10,
                    stage: 'Demolition',
                    remarks: 'Demolition work started.',
                    photos: ['demo1.jpg'],
                    expenditure: 50000
                }
            ],
            blockers: [
                { id: 'B001', title: 'Material Shortage', status: 'in_progress', reportedDate: '2024-01-20' }
            ]
        },
        {
            id: 'W002',
            code: 'SAM-2024-002',
            title: 'Library Construction - Municipal School',
            description: 'Construction of new library building',
            schoolId: 2,
            schoolName: 'Municipal School Mumbai',
            talukaId: 2,
            talukaName: 'Mumbai Taluka',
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
            lastUpdateBy: 'Anita Desai',
            updates: [
                {
                    date: '2024-01-28',
                    progress: 25,
                    stage: 'Structure',
                    remarks: 'Structure work in progress. Pillars completed.',
                    photos: ['structure1.jpg'],
                    expenditure: 125000
                }
            ],
            blockers: []
        },
        {
            id: 'W003',
            code: 'SAM-2024-003',
            title: 'Toilet Renovation - Girls School',
            description: 'Urgent renovation of girls toilet',
            schoolId: 3,
            schoolName: 'Girls High School Nagpur',
            talukaId: 3,
            talukaName: 'Nagpur Taluka',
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
            lastUpdateBy: 'Priya Sharma',
            updates: [
                {
                    date: '2024-01-22',
                    progress: 15,
                    stage: 'Plumbing',
                    remarks: 'Plumbing work started but delayed due to material shortage.',
                    photos: ['plumbing1.jpg'],
                    expenditure: 18750
                }
            ],
            blockers: [
                { id: 'B002', title: 'Material Delay', status: 'new', reportedDate: '2024-01-23' }
            ]
        },
        {
            id: 'W004',
            code: 'SAM-2024-004',
            title: 'Electrical Upgrade - Primary School',
            description: 'Upgrade old electrical wiring',
            schoolId: 4,
            schoolName: 'Primary School Nashik',
            talukaId: 4,
            talukaName: 'Nashik Taluka',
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
            lastUpdateBy: 'Sanjay Patil',
            updates: [
                {
                    date: '2024-02-01',
                    progress: 100,
                    stage: 'Testing',
                    remarks: 'All electrical work completed and tested successfully.',
                    photos: ['final1.jpg', 'final2.jpg'],
                    expenditure: 42000
                }
            ],
            blockers: []
        }
    ];
}

function applyFilters() {
    const status = document.getElementById('filterStatus').value;
    const taluka = document.getElementById('filterTaluka').value;
    const school = document.getElementById('filterSchool').value;
    const progressRange = document.getElementById('filterProgress').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredWorks = [...allWorks];
    
    // Status filter
    if (status !== 'all') {
        filteredWorks = filteredWorks.filter(w => w.status === status);
    }
    
    // Taluka filter
    if (taluka !== 'all') {
        filteredWorks = filteredWorks.filter(w => w.talukaId == taluka);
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
    
    // Search filter
    if (searchTerm) {
        filteredWorks = filteredWorks.filter(w => 
            w.code.toLowerCase().includes(searchTerm) ||
            w.title.toLowerCase().includes(searchTerm) ||
            w.schoolName.toLowerCase().includes(searchTerm)
        );
    }
    
    // Update stats
    updateStats();
    
    // Update school dropdown based on taluka filter
    updateSchoolDropdown();
    
    // Render based on current view
    currentPage = 1;
    renderWorks();
}

function updateStats() {
    const total = filteredWorks.length;
    const active = filteredWorks.filter(w => w.status === 'active' || w.status === 'in_progress').length;
    const completed = filteredWorks.filter(w => w.status === 'completed').length;
    const overdue = filteredWorks.filter(w => {
        if (w.status === 'completed') return false;
        const expectedDate = new Date(w.expectedCompletionDate);
        return expectedDate < new Date();
    }).length;
    
    document.getElementById('totalWorks').textContent = total;
    document.getElementById('activeWorks').textContent = active;
    document.getElementById('completedWorks').textContent = completed;
    document.getElementById('overdueWorks').textContent = overdue;
    document.getElementById('worksCount').textContent = `Showing ${filteredWorks.length} works`;
}

function updateSchoolDropdown() {
    const selectedTaluka = document.getElementById('filterTaluka').value;
    const schoolSelect = document.getElementById('filterSchool');
    
    let schools = [];
    if (selectedTaluka === 'all') {
        schools = getAllSchools();
    } else {
        schools = getSchoolsByTalukaId(parseInt(selectedTaluka));
    }
    
    schoolSelect.innerHTML = '<option value="all">All Schools</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function renderWorks() {
    if (currentView === 'grid') {
        renderGridView();
    } else {
        renderListView();
    }
    renderPagination();
}

function renderGridView() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageWorks = filteredWorks.slice(startIndex, endIndex);
    const grid = document.getElementById('worksGrid');
    
    if (pageWorks.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-folder-open fa-4x text-muted mb-3"></i>
                <h5 class="text-muted">No works found</h5>
                <p class="text-muted">Try adjusting your filters</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = pageWorks.map(work => `
        <div class="col-xl-3 col-lg-4 col-md-6">
            <div class="work-card">
                <div class="work-card-header">
                    <div class="work-code">${work.code}</div>
                    <h6 class="work-title">${escapeHtml(work.title)}</h6>
                </div>
                <div class="work-card-body">
                    <div class="work-info">
                        <div class="info-item">
                            <span class="info-label">School:</span>
                            <span class="info-value">${work.schoolName}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Taluka:</span>
                            <span class="info-value">${work.talukaName}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Last Update:</span>
                            <span class="info-value">${formatDate(work.lastUpdateDate)}</span>
                        </div>
                    </div>
                    <div class="progress-section">
                        <div class="progress-label">
                            <span>Progress</span>
                            <span>${work.progress}%</span>
                        </div>
                        <div class="progress-bar-custom">
                            <div class="progress-fill" style="width: ${work.progress}%"></div>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-2">
                        <span class="status-badge status-${work.status}">
                            ${formatStatus(work.status)}
                        </span>
                        <span class="text-muted small">
                            <i class="far fa-calendar-alt me-1"></i>Due: ${formatDate(work.expectedCompletionDate)}
                        </span>
                    </div>
                </div>
                <div class="work-card-footer">
                    <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewWorkDetails('${work.id}')">
                        <i class="fas fa-eye me-1"></i>Details
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="viewTimeline('${work.id}')">
                        <i class="fas fa-history"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    document.getElementById('worksGrid').style.display = 'flex';
    document.getElementById('worksList').style.display = 'none';
}

function renderListView() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageWorks = filteredWorks.slice(startIndex, endIndex);
    const tbody = document.getElementById('worksTableBody');
    
    if (pageWorks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No works found</td></tr>';
        return;
    }
    
    tbody.innerHTML = pageWorks.map(work => `
        <tr>
            <td><strong>${work.code}</strong></td>
            <td>${escapeHtml(work.title)}</td>
            <td>${work.schoolName}</td>
            <td>${work.talukaName}</td>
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
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewWorkDetails('${work.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-secondary ms-1" onclick="viewTimeline('${work.id}')">
                    <i class="fas fa-history"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('worksGrid').style.display = 'none';
    document.getElementById('worksList').style.display = 'block';
}

function renderPagination() {
    const totalPages = Math.ceil(filteredWorks.length / itemsPerPage);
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
    renderWorks();
}

function setView(view) {
    currentView = view;
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');
    
    if (view === 'grid') {
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
    } else {
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
    }
    
    renderWorks();
}

function viewWorkDetails(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('workDetailsContent');
    
    // Calculate stage completion
    const completedStages = work.stages.filter(s => s.completed).length;
    const stageProgress = (completedStages / work.stages.length * 100).toFixed(0);
    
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
                        <div class="info-label">Description:</div>
                        <div class="info-value">${escapeHtml(work.description)}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">School:</div>
                        <div class="info-value">${work.schoolName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Taluka:</div>
                        <div class="info-value">${work.talukaName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Status:</div>
                        <div class="info-value"><span class="status-badge status-${work.status}">${formatStatus(work.status)}</span></div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Progress Overview -->
        <div class="details-section">
            <h6><i class="fas fa-chart-line me-2"></i>Progress Overview</h6>
            <div class="row">
                <div class="col-md-4">
                    <div class="text-center p-3 bg-light rounded">
                        <div class="h2 mb-0">${work.progress}%</div>
                        <div class="text-muted small">Overall Progress</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="text-center p-3 bg-light rounded">
                        <div class="h2 mb-0">${stageProgress}%</div>
                        <div class="text-muted small">Stages Completed</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="text-center p-3 bg-light rounded">
                        <div class="h2 mb-0">${daysRemaining}</div>
                        <div class="text-muted small">Days Remaining</div>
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
                        <div class="progress flex-grow-1" style="height: 8px;">
                            <div class="progress-bar ${stage.completed ? 'bg-success' : ''}" 
                                 style="width: ${stage.progress}%"></div>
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
                    <span class="fund-value text-${work.fundAllocated - work.fundUtilized < 0 ? 'danger' : 'success'}">
                        ₹${formatNumber(Math.abs(work.fundAllocated - work.fundUtilized))}
                        ${work.fundAllocated - work.fundUtilized < 0 ? '(Over Budget)' : ''}
                    </span>
                </div>
                <div class="progress mt-2" style="height: 8px;">
                    <div class="progress-bar ${work.fundUtilized / work.fundAllocated > 1 ? 'bg-danger' : ''}" 
                         style="width: ${Math.min(100, (work.fundUtilized / work.fundAllocated * 100))}%"></div>
                </div>
            </div>
        </div>
        
        <!-- Recent Updates -->
        <div class="details-section">
            <h6><i class="fas fa-clock me-2"></i>Recent Updates</h6>
            <div class="timeline">
                ${work.updates.slice(0, 3).map(update => `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(update.date)}</div>
                        <div class="timeline-title">Progress: ${update.progress}% - ${update.stage}</div>
                        <div class="timeline-desc">${escapeHtml(update.remarks)}</div>
                        <div class="timeline-desc text-muted small mt-1">
                            <i class="fas fa-image me-1"></i>${update.photos.length} photos | 
                            <i class="fas fa-rupee-sign me-1"></i>₹${formatNumber(update.expenditure)}
                        </div>
                    </div>
                `).join('')}
                ${work.updates.length > 3 ? `
                    <div class="text-center mt-2">
                        <button class="btn btn-sm btn-link" onclick="viewAllUpdates('${work.id}')">
                            View all ${work.updates.length} updates
                        </button>
                    </div>
                ` : ''}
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
                            <span class="badge bg-${blocker.status === 'resolved' ? 'success' : 'warning'}">${blocker.status}</span>
                        </div>
                        <div class="small text-muted mt-1">Reported on: ${formatDate(blocker.reportedDate)}</div>
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <!-- Photo Gallery Button -->
        <div class="details-section">
            <button class="btn btn-outline-primary" onclick="viewPhotoGallery('${work.id}')">
                <i class="fas fa-images me-2"></i>View All Photos (${work.updates.reduce((sum, u) => sum + u.photos.length, 0)})
            </button>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('workDetailsModal'));
    modal.show();
}

function viewTimeline(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('timelineContent');
    
    modalContent.innerHTML = `
        <div class="timeline">
            ${work.updates.map(update => `
                <div class="timeline-item">
                    <div class="timeline-date">${formatDateTime(update.date)}</div>
                    <div class="timeline-title">
                        <span class="badge bg-primary me-2">${update.progress}%</span>
                        ${update.stage}
                    </div>
                    <div class="timeline-desc mt-2">${escapeHtml(update.remarks)}</div>
                    <div class="timeline-desc text-muted small mt-1">
                        <i class="fas fa-rupee-sign me-1"></i>Expenditure: ₹${formatNumber(update.expenditure)} |
                        <i class="fas fa-image me-1"></i>${update.photos.length} photos
                    </div>
                    ${update.photos.length > 0 ? `
                        <div class="mt-2">
                            <button class="btn btn-sm btn-outline-secondary" onclick="viewUpdatePhotos('${work.id}', '${update.date}')">
                                <i class="fas fa-images me-1"></i>View Photos
                            </button>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('timelineModal'));
    modal.show();
}

function viewPhotoGallery(workId) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    // Collect all photos
    let allPhotos = [];
    work.updates.forEach(update => {
        update.photos.forEach(photo => {
            allPhotos.push({
                src: photo,
                caption: `${update.date}: ${update.remarks.substring(0, 50)}...`,
                date: update.date
            });
        });
    });
    
    const modalContent = document.getElementById('photoGalleryContent');
    
    modalContent.innerHTML = `
        <div class="gallery-grid">
            ${allPhotos.map(photo => `
                <div class="gallery-item" onclick="viewImage('${photo.src}')">
                    <img src="../common/assets/images/placeholder.jpg" alt="Work Photo">
                    <div class="gallery-caption">
                        <div class="small">${formatDate(photo.date)}</div>
                        <div class="small text-truncate">${photo.caption}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('photoGalleryModal'));
    modal.show();
}

function viewUpdatePhotos(workId, updateDate) {
    const work = allWorks.find(w => w.id === workId);
    if (!work) return;
    
    const update = work.updates.find(u => u.date === updateDate);
    if (!update) return;
    
    const modalContent = document.getElementById('photoGalleryContent');
    
    modalContent.innerHTML = `
        <div class="gallery-grid">
            ${update.photos.map(photo => `
                <div class="gallery-item" onclick="viewImage('${photo}')">
                    <img src="../common/assets/images/placeholder.jpg" alt="Work Photo">
                    <div class="gallery-caption">
                        ${formatDate(update.date)}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('photoGalleryModal'));
    modal.show();
}

function viewAllUpdates(workId) {
    viewTimeline(workId);
}

function viewImage(imagePath) {
    // In real app, open lightbox or modal
    showToast('Image viewer coming soon', 'info');
}

function resetFilters() {
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterTaluka').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('filterProgress').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadWorks();
    }, 500);
}

function exportWorks() {
    const csv = convertToCSV(filteredWorks);
    downloadCSV(csv, 'works-export.csv');
    showToast('Export completed', 'success');
}

function generateWorkReport() {
    showToast('Generating report...', 'info');
    setTimeout(() => {
        showToast('Report generated successfully', 'success');
    }, 1500);
}

function convertToCSV(works) {
    const headers = ['Work Code', 'Title', 'School', 'Taluka', 'Progress', 'Status', 'Allocated', 'Utilized', 'Last Update'];
    const rows = works.map(w => [
        w.code,
        w.title,
        w.schoolName,
        w.talukaName,
        w.progress + '%',
        w.status,
        w.fundAllocated,
        w.fundUtilized,
        w.lastUpdateDate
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
    const statusMap = {
        'active': 'Active',
        'in_progress': 'In Progress',
        'on_hold': 'On Hold',
        'completed': 'Completed'
    };
    return statusMap[status] || status;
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

function setupEventListeners() {
    // No additional listeners needed
}

function getAllSchools() {
    return [
        { id: 1, name: 'ZP School Pune' },
        { id: 2, name: 'Municipal School Mumbai' },
        { id: 3, name: 'Girls High School Nagpur' },
        { id: 4, name: 'Primary School Nashik' }
    ];
}

function getSchoolsByTalukaId(talukaId) {
    const schoolsMap = {
        1: [{ id: 1, name: 'ZP School Pune' }],
        2: [{ id: 2, name: 'Municipal School Mumbai' }],
        3: [{ id: 3, name: 'Girls High School Nagpur' }],
        4: [{ id: 4, name: 'Primary School Nashik' }]
    };
    return schoolsMap[talukaId] || [];
}

function getTalukaList() {
    return [
        { id: 1, name: 'Pune Taluka' },
        { id: 2, name: 'Mumbai Taluka' },
        { id: 3, name: 'Nagpur Taluka' },
        { id: 4, name: 'Nashik Taluka' }
    ];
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