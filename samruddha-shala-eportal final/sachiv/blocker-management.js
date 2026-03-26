// Sachiv Blocker Management JavaScript
let allBlockers = [];
let filteredBlockers = [];
let currentPage = 1;
let currentSort = 'date';
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadBlockers();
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

async function loadBlockers() {
    // Mock data for blockers in Sachiv's taluka
    allBlockers = getMockBlockers();
    updateStats();
}

function getMockBlockers() {
    return [
        {
            id: 'B001',
            blockerId: 'BLK-2024-001',
            title: 'Severe Material Shortage - Cement',
            description: 'Cement supply has been delayed by over 2 weeks due to supplier issues. Work has come to a complete halt.',
            type: 'Material Shortage',
            priority: 'high',
            status: 'new',
            workId: 'W001',
            workCode: 'SAM-2024-001',
            workTitle: 'Classroom Repair - ZP School',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            reportedBy: 'headmaster',
            reportedByName: 'Suresh Patil',
            reportedDate: '2024-01-20',
            lastUpdated: '2024-01-20',
            impact: {
                workStoppage: true,
                estimatedDelay: 15,
                affectedStages: ['Wall Repair', 'Flooring']
            },
            comments: [],
            resolution: null
        },
        {
            id: 'B002',
            blockerId: 'BLK-2024-002',
            title: 'Labor Unavailability',
            description: 'Skilled laborers are not available due to local festival season. Work progress severely impacted.',
            type: 'Labor Availability',
            priority: 'medium',
            status: 'in_progress',
            workId: 'W002',
            workCode: 'SAM-2024-002',
            workTitle: 'Library Construction - Municipal School',
            schoolId: 2,
            schoolName: 'Municipal School Pune',
            reportedBy: 'headmaster',
            reportedByName: 'Anita Desai',
            reportedDate: '2024-01-23',
            lastUpdated: '2024-01-25',
            impact: {
                workStoppage: false,
                estimatedDelay: 10,
                affectedStages: ['Structure']
            },
            comments: [
                {
                    id: 'C001',
                    author: 'Amit Sharma (Sachiv)',
                    authorRole: 'sachiv',
                    text: 'Arranging laborers from neighboring areas. Will update soon.',
                    date: '2024-01-25'
                }
            ],
            resolution: null
        },
        {
            id: 'B003',
            blockerId: 'BLK-2024-003',
            title: 'Budget Approval Delay',
            description: 'Additional funds approval pending from higher authorities. Cannot proceed with next stage.',
            type: 'Fund Issues',
            priority: 'high',
            status: 'escalated',
            workId: 'W003',
            workCode: 'SAM-2024-003',
            workTitle: 'Toilet Renovation - Girls School',
            schoolId: 3,
            schoolName: 'Girls High School Pune',
            reportedBy: 'sachiv',
            reportedByName: 'Amit Sharma (Sachiv)',
            reportedDate: '2024-01-18',
            lastUpdated: '2024-01-28',
            impact: {
                workStoppage: true,
                estimatedDelay: 20,
                affectedStages: ['Plumbing', 'Tiling']
            },
            comments: [
                {
                    id: 'C002',
                    author: 'Amit Sharma (Sachiv)',
                    authorRole: 'sachiv',
                    text: 'Escalated to Admin for budget approval.',
                    date: '2024-01-28'
                }
            ],
            resolution: null
        },
        {
            id: 'B004',
            blockerId: 'BLK-2024-004',
            title: 'Technical Design Issue',
            description: 'Structural design needs revision as per new safety guidelines.',
            type: 'Technical Issue',
            priority: 'medium',
            status: 'new',
            workId: 'W004',
            workCode: 'SAM-2024-004',
            workTitle: 'Electrical Upgrade - Primary School',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            reportedBy: 'headmaster',
            reportedByName: 'Sanjay Patil',
            reportedDate: '2024-01-27',
            lastUpdated: '2024-01-27',
            impact: {
                workStoppage: true,
                estimatedDelay: 7,
                affectedStages: ['Wiring']
            },
            comments: [],
            resolution: null
        },
        {
            id: 'B005',
            blockerId: 'BLK-2024-005',
            title: 'Weather Disruption',
            description: 'Heavy rainfall causing work delays. Site inaccessible.',
            type: 'Weather',
            priority: 'low',
            status: 'in_progress',
            workId: 'W001',
            workCode: 'SAM-2024-001',
            workTitle: 'Classroom Repair - ZP School',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            reportedBy: 'headmaster',
            reportedByName: 'Suresh Patil',
            reportedDate: '2024-01-25',
            lastUpdated: '2024-01-26',
            impact: {
                workStoppage: true,
                estimatedDelay: 5,
                affectedStages: ['Painting']
            },
            comments: [
                {
                    id: 'C003',
                    author: 'Amit Sharma (Sachiv)',
                    authorRole: 'sachiv',
                    text: 'Weather forecast shows improvement from next week.',
                    date: '2024-01-26'
                }
            ],
            resolution: null
        },
        {
            id: 'B006',
            blockerId: 'BLK-2024-006',
            title: 'Contractor Issue',
            description: 'Contractor has delayed work due to payment issues.',
            type: 'Contractor Issue',
            priority: 'high',
            status: 'resolved',
            workId: 'W005',
            workCode: 'SAM-2024-005',
            workTitle: 'Water Tank Installation',
            schoolId: 5,
            schoolName: 'Rural School Pune',
            reportedBy: 'headmaster',
            reportedByName: 'Ramesh Gaikwad',
            reportedDate: '2024-01-15',
            lastUpdated: '2024-01-22',
            impact: {
                workStoppage: true,
                estimatedDelay: 10,
                affectedStages: ['Installation']
            },
            comments: [],
            resolution: {
                resolvedBy: 'Amit Sharma',
                resolvedDate: '2024-01-22',
                notes: 'Payment processed, contractor resumed work.',
                actionTaken: 'Released pending payment to contractor'
            }
        }
    ];
}

function updateStats() {
    const total = allBlockers.length;
    const active = allBlockers.filter(b => b.status !== 'resolved' && b.status !== 'closed').length;
    const resolvedThisMonth = allBlockers.filter(b => b.resolution && new Date(b.resolution.resolvedDate).getMonth() === new Date().getMonth()).length;
    
    // Calculate average resolution time for resolved blockers
    const resolvedBlockers = allBlockers.filter(b => b.resolution);
    let avgDays = 0;
    if (resolvedBlockers.length > 0) {
        const totalDays = resolvedBlockers.reduce((sum, b) => {
            const reported = new Date(b.reportedDate);
            const resolved = new Date(b.resolution.resolvedDate);
            const days = Math.ceil((resolved - reported) / (1000 * 60 * 60 * 24));
            return sum + days;
        }, 0);
        avgDays = Math.round(totalDays / resolvedBlockers.length);
    }
    
    document.getElementById('totalBlockers').textContent = total;
    document.getElementById('activeBlockers').textContent = active;
    document.getElementById('resolvedBlockers').textContent = resolvedThisMonth;
    document.getElementById('avgResolutionTime').textContent = avgDays;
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
    const priority = document.getElementById('filterPriority').value;
    const status = document.getElementById('filterStatus').value;
    const school = document.getElementById('filterSchool').value;
    const type = document.getElementById('filterType').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredBlockers = [...allBlockers];
    
    // Priority filter
    if (priority !== 'all') {
        filteredBlockers = filteredBlockers.filter(b => b.priority === priority);
    }
    
    // Status filter
    if (status !== 'all') {
        filteredBlockers = filteredBlockers.filter(b => b.status === status);
    }
    
    // School filter
    if (school !== 'all') {
        filteredBlockers = filteredBlockers.filter(b => b.schoolId == school);
    }
    
    // Type filter
    if (type !== 'all') {
        filteredBlockers = filteredBlockers.filter(b => b.type === type);
    }
    
    // Search filter
    if (searchTerm) {
        filteredBlockers = filteredBlockers.filter(b => 
            b.workCode.toLowerCase().includes(searchTerm) ||
            b.workTitle.toLowerCase().includes(searchTerm) ||
            b.title.toLowerCase().includes(searchTerm) ||
            b.description.toLowerCase().includes(searchTerm) ||
            b.schoolName.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    renderTable();
}

function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageBlockers = filteredBlockers.slice(startIndex, endIndex);
    const tbody = document.getElementById('blockersTableBody');
    
    if (pageBlockers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No blockers found</td></tr>';
        renderPagination(0);
        return;
    }
    
    tbody.innerHTML = pageBlockers.map(blocker => `
        <tr class="blocker-row">
            <td><strong>${blocker.blockerId}</strong></td>
            <td>${escapeHtml(blocker.title)}</td>
            <td>${blocker.workCode}</td>
            <td>${blocker.schoolName}</td>
            <td>${blocker.type}</td>
            <td><span class="priority-badge priority-${blocker.priority}">${blocker.priority.toUpperCase()}</span></td>
            <td><span class="status-badge status-${blocker.status}">${formatStatus(blocker.status)}</span></td>
            <td>${formatDate(blocker.reportedDate)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewBlocker('${blocker.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                ${blocker.status !== 'resolved' ? `
                    <button class="btn btn-sm btn-outline-success ms-1" onclick="showResolveModal('${blocker.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                    ${blocker.status !== 'escalated' ? `
                        <button class="btn btn-sm btn-outline-danger ms-1" onclick="showEscalateModal('${blocker.id}')">
                            <i class="fas fa-arrow-up"></i>
                        </button>
                    ` : ''}
                ` : ''}
                <button class="btn btn-sm btn-outline-secondary ms-1" onclick="showCommentModal('${blocker.id}')">
                    <i class="fas fa-comment"></i>
                </button>
            </td>
        </tr>
    `).join('');
    
    renderPagination(filteredBlockers.length);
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

function viewBlocker(blockerId) {
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (!blocker) return;
    
    const modalContent = document.getElementById('blockerDetailsContent');
    const modalFooter = document.getElementById('blockerModalFooter');
    
    // Calculate days pending
    const reportedDate = new Date(blocker.reportedDate);
    const today = new Date();
    const daysPending = Math.ceil((today - reportedDate) / (1000 * 60 * 60 * 24));
    
    modalContent.innerHTML = `
        <!-- Work Context -->
        <div class="work-context">
            <h6><i class="fas fa-tasks me-2"></i>Work Context</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Work Code:</div>
                        <div class="info-value">${blocker.workCode}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Work Title:</div>
                        <div class="info-value">${escapeHtml(blocker.workTitle)}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">School:</div>
                        <div class="info-value">${blocker.schoolName}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Head Master:</div>
                        <div class="info-value">${blocker.reportedByName}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Blocker Information -->
        <div class="details-section">
            <h6><i class="fas fa-info-circle me-2"></i>Blocker Information</h6>
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Blocker ID:</div>
                        <div class="info-value"><strong>${blocker.blockerId}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Title:</div>
                        <div class="info-value">${escapeHtml(blocker.title)}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Type:</div>
                        <div class="info-value">${blocker.type}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Priority:</div>
                        <div class="info-value"><span class="priority-badge priority-${blocker.priority}">${blocker.priority.toUpperCase()}</span></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Status:</div>
                        <div class="info-value"><span class="status-badge status-${blocker.status}">${formatStatus(blocker.status)}</span></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Reported Date:</div>
                        <div class="info-value">${formatDateTime(blocker.reportedDate)}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Days Pending:</div>
                        <div class="info-value ${daysPending > 7 ? 'text-danger' : ''}">${daysPending} days</div>
                    </div>
                </div>
            </div>
            <div class="mt-3">
                <div class="info-row">
                    <div class="info-label">Description:</div>
                    <div class="info-value">${escapeHtml(blocker.description)}</div>
                </div>
            </div>
        </div>
        
        <!-- Impact Analysis -->
        <div class="details-section">
            <h6><i class="fas fa-chart-line me-2"></i>Impact Analysis</h6>
            <div class="row">
                <div class="col-md-4">
                    <div class="impact-card">
                        <div class="impact-value">${blocker.impact.workStoppage ? 'Yes' : 'No'}</div>
                        <div class="impact-label">Work Stoppage</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="impact-card">
                        <div class="impact-value">${blocker.impact.estimatedDelay} days</div>
                        <div class="impact-label">Estimated Delay</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="impact-card">
                        <div class="impact-value">${blocker.impact.affectedStages.join(', ')}</div>
                        <div class="impact-label">Affected Stages</div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Comments Timeline -->
        <div class="details-section">
            <h6><i class="fas fa-comments me-2"></i>Comments & Updates</h6>
            <div class="comments-section">
                ${blocker.comments.length > 0 ? blocker.comments.map(comment => `
                    <div class="comment-item">
                        <div class="comment-header">
                            <span class="comment-author">
                                <i class="fas fa-user-circle me-1"></i>${escapeHtml(comment.author)}
                            </span>
                            <span class="comment-date">${formatDateTime(comment.date)}</span>
                        </div>
                        <div class="comment-text">${escapeHtml(comment.text)}</div>
                    </div>
                `).join('') : '<p class="text-muted text-center">No comments yet</p>'}
            </div>
        </div>
        
        <!-- Resolution Details (if resolved) -->
        ${blocker.resolution ? `
            <div class="details-section">
                <h6><i class="fas fa-check-circle me-2 text-success"></i>Resolution Details</h6>
                <div class="bg-light p-3 rounded">
                    <div class="info-row">
                        <span class="info-label">Resolved By:</span>
                        <span class="info-value">${blocker.resolution.resolvedBy}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Resolved Date:</span>
                        <span class="info-value">${formatDateTime(blocker.resolution.resolvedDate)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Resolution Notes:</span>
                        <span class="info-value">${escapeHtml(blocker.resolution.notes)}</span>
                    </div>
                    ${blocker.resolution.actionTaken ? `
                        <div class="info-row mt-2">
                            <span class="info-label">Action Taken:</span>
                            <span class="info-value">${escapeHtml(blocker.resolution.actionTaken)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        ` : ''}
    `;
    
    // Update footer based on status
    if (blocker.status !== 'resolved') {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button type="button" class="btn btn-success" onclick="resolveFromModal('${blocker.id}')">
                <i class="fas fa-check me-2"></i>Resolve Blocker
            </button>
            ${blocker.status !== 'escalated' ? `
                <button type="button" class="btn btn-danger" onclick="escalateFromModal('${blocker.id}')">
                    <i class="fas fa-arrow-up me-2"></i>Escalate to Admin
                </button>
            ` : ''}
            <button type="button" class="btn btn-outline-primary" onclick="commentFromModal('${blocker.id}')">
                <i class="fas fa-comment me-2"></i>Add Comment
            </button>
        `;
    } else {
        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
        `;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('viewBlockerModal'));
    modal.show();
}

function showResolveModal(blockerId) {
    document.getElementById('resolveBlockerId').value = blockerId;
    document.getElementById('resolutionNotes').value = '';
    document.getElementById('actionTaken').value = '';
    const modal = new bootstrap.Modal(document.getElementById('resolveBlockerModal'));
    modal.show();
}

function resolveFromModal(blockerId) {
    bootstrap.Modal.getInstance(document.getElementById('viewBlockerModal')).hide();
    setTimeout(() => {
        showResolveModal(blockerId);
    }, 300);
}

function confirmResolve() {
    const blockerId = document.getElementById('resolveBlockerId').value;
    const notes = document.getElementById('resolutionNotes').value;
    const actionTaken = document.getElementById('actionTaken').value;
    
    if (!notes) {
        showToast('Please provide resolution notes', 'error');
        return;
    }
    
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (blocker) {
        blocker.status = 'resolved';
        blocker.resolution = {
            resolvedBy: getCurrentUser().name,
            resolvedDate: new Date().toISOString().slice(0, 10),
            notes: notes,
            actionTaken: actionTaken
        };
        
        showToast(`Blocker ${blocker.blockerId} resolved successfully`, 'success');
        
        updateStats();
        applyFilters();
    }
    
    bootstrap.Modal.getInstance(document.getElementById('resolveBlockerModal')).hide();
}

function showEscalateModal(blockerId) {
    document.getElementById('escalateBlockerId').value = blockerId;
    document.getElementById('escalationReason').value = '';
    document.getElementById('escalationNotes').value = '';
    const modal = new bootstrap.Modal(document.getElementById('escalateBlockerModal'));
    modal.show();
}

function escalateFromModal(blockerId) {
    bootstrap.Modal.getInstance(document.getElementById('viewBlockerModal')).hide();
    setTimeout(() => {
        showEscalateModal(blockerId);
    }, 300);
}

function confirmEscalate() {
    const blockerId = document.getElementById('escalateBlockerId').value;
    const reason = document.getElementById('escalationReason').value;
    const notes = document.getElementById('escalationNotes').value;
    
    if (!reason) {
        showToast('Please provide escalation reason', 'error');
        return;
    }
    
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (blocker) {
        blocker.status = 'escalated';
        blocker.comments.push({
            id: 'C' + Date.now(),
            author: getCurrentUser().name + ' (Sachiv)',
            authorRole: 'sachiv',
            text: `Escalated to Admin: ${reason} ${notes ? '\nNotes: ' + notes : ''}`,
            date: new Date().toISOString().slice(0, 10)
        });
        
        showToast(`Blocker ${blocker.blockerId} escalated to Admin`, 'success');
        
        updateStats();
        applyFilters();
    }
    
    bootstrap.Modal.getInstance(document.getElementById('escalateBlockerModal')).hide();
}

function showCommentModal(blockerId) {
    document.getElementById('commentBlockerId').value = blockerId;
    document.getElementById('commentText').value = '';
    const modal = new bootstrap.Modal(document.getElementById('addCommentModal'));
    modal.show();
}

function commentFromModal(blockerId) {
    bootstrap.Modal.getInstance(document.getElementById('viewBlockerModal')).hide();
    setTimeout(() => {
        showCommentModal(blockerId);
    }, 300);
}

function addComment() {
    const blockerId = document.getElementById('commentBlockerId').value;
    const commentText = document.getElementById('commentText').value;
    
    if (!commentText) {
        showToast('Please enter a comment', 'error');
        return;
    }
    
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (blocker) {
        blocker.comments.push({
            id: 'C' + Date.now(),
            author: getCurrentUser().name + ' (Sachiv)',
            authorRole: 'sachiv',
            text: commentText,
            date: new Date().toISOString().slice(0, 10)
        });
        
        showToast('Comment added successfully', 'success');
        
        // If view modal is open, refresh it
        const viewModal = bootstrap.Modal.getInstance(document.getElementById('viewBlockerModal'));
        if (viewModal && viewModal._isShown) {
            viewBlocker(blockerId);
        }
        
        applyFilters();
    }
    
    bootstrap.Modal.getInstance(document.getElementById('addCommentModal')).hide();
}

function resetFilters() {
    document.getElementById('filterPriority').value = 'all';
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterSchool').value = 'all';
    document.getElementById('filterType').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadBlockers();
        applyFilters();
        showToast('Data refreshed', 'success');
    }, 500);
}

function exportBlockers() {
    const csv = convertToCSV(filteredBlockers);
    downloadCSV(csv, 'blockers-export.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(blockers) {
    const headers = ['Blocker ID', 'Title', 'Type', 'Priority', 'Status', 'Work Code', 'School', 'Reported Date'];
    const rows = blockers.map(b => [
        b.blockerId,
        b.title,
        b.type,
        b.priority,
        b.status,
        b.workCode,
        b.schoolName,
        b.reportedDate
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
        'new': 'New',
        'in_progress': 'In Progress',
        'escalated': 'Escalated',
        'resolved': 'Resolved'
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

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : { name: 'Sachiv User' };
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