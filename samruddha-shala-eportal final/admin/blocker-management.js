// Blocker Management JavaScript
let allBlockers = [];
let filteredBlockers = [];
let currentPage = 1;
const itemsPerPage = 9;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadFilterOptions();
    await loadBlockers();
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

async function loadBlockers() {
    // Mock data - in real app, fetch from API
    allBlockers = getMockBlockers();
    applyFilters();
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
            status: 'escalated',
            workId: 'W001',
            workCode: 'SAM-2024-001',
            workTitle: 'Classroom Repair - ZP School',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            talukaId: 1,
            talukaName: 'Pune Taluka',
            reportedBy: 'headmaster',
            reportedByName: 'Suresh Patil',
            reportedDate: '2024-01-20',
            lastUpdated: '2024-01-28',
            impact: {
                workStoppage: true,
                estimatedDelay: 15,
                affectedStages: ['Wall Repair', 'Flooring']
            },
            comments: [
                {
                    id: 'C001',
                    author: 'Amit Sharma (Sachiv)',
                    authorRole: 'sachiv',
                    text: 'Coordinating with supplier. Expected delivery in 3 days.',
                    date: '2024-01-22'
                },
                {
                    id: 'C002',
                    author: 'Rajesh Kumar (Admin)',
                    authorRole: 'admin',
                    text: 'Escalated to district level. Alternative supplier being arranged.',
                    date: '2024-01-25'
                }
            ],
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
            schoolName: 'Municipal School Mumbai',
            talukaId: 2,
            talukaName: 'Mumbai Taluka',
            reportedBy: 'headmaster',
            reportedByName: 'Anita Desai',
            reportedDate: '2024-01-23',
            lastUpdated: '2024-01-27',
            impact: {
                workStoppage: false,
                estimatedDelay: 10,
                affectedStages: ['Structure']
            },
            comments: [
                {
                    id: 'C003',
                    author: 'Priya Mehta (Sachiv)',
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
            schoolName: 'Girls High School Nagpur',
            talukaId: 3,
            talukaName: 'Nagpur Taluka',
            reportedBy: 'sachiv',
            reportedByName: 'Vikas Thakur (Sachiv)',
            reportedDate: '2024-01-18',
            lastUpdated: '2024-01-29',
            impact: {
                workStoppage: true,
                estimatedDelay: 20,
                affectedStages: ['Plumbing', 'Tiling']
            },
            comments: [
                {
                    id: 'C004',
                    author: 'Rajesh Kumar (Admin)',
                    authorRole: 'admin',
                    text: 'Approval requested from district collector. Following up daily.',
                    date: '2024-01-21'
                },
                {
                    id: 'C005',
                    author: 'Rajesh Kumar (Admin)',
                    authorRole: 'admin',
                    text: 'Budget approved! Funds will be released by tomorrow.',
                    date: '2024-01-29'
                }
            ],
            resolution: {
                resolvedBy: 'Rajesh Kumar',
                resolvedDate: '2024-01-29',
                notes: 'Additional budget approved by district collector. Funds released.',
                actionTaken: 'Budget approval obtained and funds released to school.'
            }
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
            schoolName: 'Primary School Nashik',
            talukaId: 4,
            talukaName: 'Nashik Taluka',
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
            talukaId: 1,
            talukaName: 'Pune Taluka',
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
                    id: 'C006',
                    author: 'Amit Sharma (Sachiv)',
                    authorRole: 'sachiv',
                    text: 'Weather forecast shows improvement from next week.',
                    date: '2024-01-26'
                }
            ],
            resolution: null
        }
    ];
}

function applyFilters() {
    const priority = document.getElementById('filterPriority').value;
    const status = document.getElementById('filterStatus').value;
    const taluka = document.getElementById('filterTaluka').value;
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
    
    // Taluka filter
    if (taluka !== 'all') {
        filteredBlockers = filteredBlockers.filter(b => b.talukaId == taluka);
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
            b.description.toLowerCase().includes(searchTerm)
        );
    }
    
    // Update stats
    updateStats();
    
    // Render
    currentPage = 1;
    renderBlockers();
}

function updateStats() {
    const total = filteredBlockers.length;
    const active = filteredBlockers.filter(b => b.status !== 'resolved' && b.status !== 'closed').length;
    const resolved = filteredBlockers.filter(b => b.resolution && new Date(b.resolution.resolvedDate).getMonth() === new Date().getMonth()).length;
    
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
    document.getElementById('resolvedBlockers').textContent = resolved;
    document.getElementById('avgResolutionTime').textContent = avgDays;
}

function renderBlockers() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageBlockers = filteredBlockers.slice(startIndex, endIndex);
    const grid = document.getElementById('blockersGrid');
    
    if (pageBlockers.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-check-circle fa-4x text-muted mb-3"></i>
                <h5 class="text-muted">No blockers found</h5>
                <p class="text-muted">All clear! No active blockers at the moment.</p>
            </div>
        `;
        renderPagination(0);
        return;
    }
    
    grid.innerHTML = pageBlockers.map(blocker => `
        <div class="col-xl-4 col-lg-6">
            <div class="blocker-card priority-${blocker.priority}">
                <div class="blocker-header">
                    <div>
                        <div class="blocker-title">${escapeHtml(blocker.title)}</div>
                        <div class="blocker-code">${blocker.blockerId}</div>
                    </div>
                    <div>
                        <span class="priority-badge priority-${blocker.priority}">
                            ${blocker.priority.toUpperCase()}
                        </span>
                    </div>
                </div>
                <div class="blocker-body">
                    <div class="blocker-info">
                        <div class="info-row">
                            <span class="info-label">Work:</span>
                            <span class="info-value">${blocker.workCode} - ${escapeHtml(blocker.workTitle)}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">School:</span>
                            <span class="info-value">${blocker.schoolName}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Taluka:</span>
                            <span class="info-value">${blocker.talukaName}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Type:</span>
                            <span class="info-value">${blocker.type}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Status:</span>
                            <span class="info-value">
                                <span class="status-badge status-${blocker.status.replace(/_/g, '-')}">
                                    ${formatStatus(blocker.status)}
                                </span>
                            </span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Reported:</span>
                            <span class="info-value">${formatDate(blocker.reportedDate)}</span>
                        </div>
                    </div>
                    <div class="blocker-description">
                        <i class="fas fa-quote-left me-1 text-muted"></i>
                        ${escapeHtml(blocker.description.substring(0, 100))}${blocker.description.length > 100 ? '...' : ''}
                    </div>
                </div>
                <div class="blocker-footer">
                    <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewBlocker('${blocker.id}')">
                        <i class="fas fa-eye me-1"></i>View Details
                    </button>
                    ${blocker.status !== 'resolved' ? `
                        <button class="btn btn-sm btn-success" onclick="showResolveModal('${blocker.id}')">
                            <i class="fas fa-check me-1"></i>Resolve
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="showEscalateModal('${blocker.id}')">
                            <i class="fas fa-arrow-up me-1"></i>Escalate
                        </button>
                    ` : ''}
                    <button class="btn btn-sm btn-outline-secondary" onclick="showCommentModal('${blocker.id}')">
                        <i class="fas fa-comment me-1"></i>Comment
                    </button>
                </div>
            </div>
        </div>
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
    renderBlockers();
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
                        <div class="info-label">Taluka:</div>
                        <div class="info-value">${blocker.talukaName}</div>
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
                        <div class="info-value"><span class="status-badge status-${blocker.status.replace(/_/g, '-')}">${formatStatus(blocker.status)}</span></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Reported By:</div>
                        <div class="info-value">${blocker.reportedByName} (${blocker.reportedBy === 'headmaster' ? 'Head Master' : 'Sachiv'})</div>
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
                    <div class="text-center p-2 bg-light rounded">
                        <div class="h6 mb-0">${blocker.impact.workStoppage ? 'Yes' : 'No'}</div>
                        <div class="small text-muted">Work Stoppage</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="text-center p-2 bg-light rounded">
                        <div class="h6 mb-0">${blocker.impact.estimatedDelay} days</div>
                        <div class="small text-muted">Estimated Delay</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="text-center p-2 bg-light rounded">
                        <div class="h6 mb-0">${blocker.impact.affectedStages.join(', ')}</div>
                        <div class="small text-muted">Affected Stages</div>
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
            <button type="button" class="btn btn-danger" onclick="escalateFromModal('${blocker.id}')">
                <i class="fas fa-arrow-up me-2"></i>Escalate
            </button>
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
    // Close view modal first
    bootstrap.Modal.getInstance(document.getElementById('viewBlockerModal')).hide();
    // Then show resolve modal
    setTimeout(() => {
        showResolveModal(blockerId);
    }, 300);
}

function confirmResolve() {
    const blockerId = document.getElementById('resolveBlockerId').value;
    const notes = document.getElementById('resolutionNotes').value;
    const actionTaken = document.getElementById('actionTaken').value;
    const status = document.getElementById('resolutionStatus').value;
    
    if (!notes) {
        showToast('Please provide resolution notes', 'error');
        return;
    }
    
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (blocker) {
        blocker.status = status;
        blocker.resolution = {
            resolvedBy: getCurrentUser().name,
            resolvedDate: new Date().toISOString().slice(0, 10),
            notes: notes,
            actionTaken: actionTaken
        };
        
        showToast(`Blocker ${blocker.blockerId} resolved successfully`, 'success');
        
        // Reload data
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
    const level = document.getElementById('escalationLevel').value;
    const reason = document.getElementById('escalationReason').value;
    const notes = document.getElementById('escalationNotes').value;
    
    if (!level || !reason) {
        showToast('Please provide escalation level and reason', 'error');
        return;
    }
    
    const blocker = allBlockers.find(b => b.id === blockerId);
    if (blocker) {
        blocker.status = 'escalated';
        blocker.comments.push({
            id: 'C' + Date.now(),
            author: getCurrentUser().name + ' (Admin)',
            authorRole: 'admin',
            text: `Escalated to ${level}: ${reason} ${notes ? '\nNotes: ' + notes : ''}`,
            date: new Date().toISOString().slice(0, 10)
        });
        
        showToast(`Blocker ${blocker.blockerId} escalated to ${level}`, 'success');
        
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
            author: getCurrentUser().name + ' (Admin)',
            authorRole: 'admin',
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
    document.getElementById('filterTaluka').value = 'all';
    document.getElementById('filterType').value = 'all';
    document.getElementById('searchInput').value = '';
    
    applyFilters();
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadBlockers();
        showToast('Data refreshed', 'success');
    }, 500);
}

function exportBlockers() {
    const csv = convertToCSV(filteredBlockers);
    downloadCSV(csv, 'blockers-export.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(blockers) {
    const headers = ['Blocker ID', 'Title', 'Type', 'Priority', 'Status', 'Work Code', 'School', 'Taluka', 'Reported Date', 'Days Pending'];
    const rows = blockers.map(b => {
        const reportedDate = new Date(b.reportedDate);
        const daysPending = Math.ceil((new Date() - reportedDate) / (1000 * 60 * 60 * 24));
        return [
            b.blockerId,
            b.title,
            b.type,
            b.priority,
            b.status,
            b.workCode,
            b.schoolName,
            b.talukaName,
            b.reportedDate,
            daysPending
        ];
    });
    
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
        'new': 'New',
        'in_progress': 'In Progress',
        'escalated': 'Escalated',
        'resolved': 'Resolved',
        'closed': 'Closed'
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

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getTalukaList() {
    return [
        { id: 1, name: 'Pune Taluka' },
        { id: 2, name: 'Mumbai Taluka' },
        { id: 3, name: 'Nagpur Taluka' },
        { id: 4, name: 'Nashik Taluka' }
    ];
}

function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : { name: 'Admin User' };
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