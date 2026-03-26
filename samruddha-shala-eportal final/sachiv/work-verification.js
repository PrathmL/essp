// Sachiv Work Verification JavaScript
let pendingWorks = [];
let inspectionWorks = [];
let verifiedWorks = [];
let currentInspection = null;
let currentPunchItems = [];
let currentPhotos = [];
let map = null;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadVerificationData();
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

async function loadVerificationData() {
    // Mock data
    pendingWorks = getMockPendingWorks();
    inspectionWorks = getMockInspectionWorks();
    verifiedWorks = getMockVerifiedWorks();
    
    updateStats();
    renderPendingTable();
    renderInspectionList();
    renderVerifiedTable();
    
    // Update badge
    document.getElementById('pendingBadge').textContent = pendingWorks.length;
}

function getMockPendingWorks() {
    return [
        {
            id: 'W004',
            code: 'SAM-2024-004',
            title: 'Electrical Upgrade - Primary School',
            schoolId: 4,
            schoolName: 'Primary School Pune',
            completionDate: '2024-02-01',
            daysPending: 24,
            qualityScore: 8,
            hmName: 'Sanjay Patil',
            hmContact: '9876543210',
            finalPhotos: ['final1.jpg', 'final2.jpg', 'final3.jpg'],
            finalExpenditure: 342000,
            allocatedFunds: 350000,
            remarks: 'All electrical work completed and tested successfully.'
        },
        {
            id: 'W005',
            code: 'SAM-2024-005',
            title: 'Water Tank Installation',
            schoolId: 5,
            schoolName: 'Rural School Pune',
            completionDate: '2024-02-05',
            daysPending: 20,
            qualityScore: 7,
            hmName: 'Ramesh Gaikwad',
            hmContact: '9876543211',
            finalPhotos: ['tank1.jpg', 'tank2.jpg'],
            finalExpenditure: 118000,
            allocatedFunds: 125000,
            remarks: 'Water tank installed and connected to plumbing system.'
        }
    ];
}

function getMockInspectionWorks() {
    return [
        {
            id: 'W003',
            code: 'SAM-2024-003',
            title: 'Toilet Renovation - Girls School',
            schoolId: 3,
            schoolName: 'Girls High School Pune',
            inspectionDate: '2024-02-10',
            punchItems: [
                { id: 1, description: 'Toilet door needs adjustment', location: 'Main toilet block', severity: 'minor', status: 'open' },
                { id: 2, description: 'Paint touch-up required', location: 'Exterior wall', severity: 'minor', status: 'open' }
            ],
            photos: ['inspection1.jpg', 'inspection2.jpg']
        }
    ];
}

function getMockVerifiedWorks() {
    return [
        {
            id: 'W002',
            code: 'SAM-2024-002',
            title: 'Library Construction - Municipal School',
            schoolId: 2,
            schoolName: 'Municipal School Pune',
            verificationDate: '2024-01-28',
            certificateUrl: '#',
            handoverDate: '2024-01-30'
        }
    ];
}

function updateStats() {
    document.getElementById('pendingVerification').textContent = pendingWorks.length;
    document.getElementById('inProgressVerification').textContent = inspectionWorks.length;
    document.getElementById('verifiedWorks').textContent = verifiedWorks.length;
    document.getElementById('avgVerificationTime').textContent = '5';
}

function renderPendingTable() {
    const tbody = document.getElementById('pendingTableBody');
    
    if (pendingWorks.length === 0) {
        tbody.innerHTML = '发展<td colspan="7" class="text-center">No works pending verification</td>发展';
        return;
    }
    
    tbody.innerHTML = pendingWorks.map(work => `
        <tr>
            <td><strong>${work.code}</strong></td>
            <td>${escapeHtml(work.title)}</td>
            <td>${work.schoolName}</td>
            <td>${formatDate(work.completionDate)}</td>
            <td class="${work.daysPending > 15 ? 'text-danger' : ''}">${work.daysPending} days</td>
            <td>
                <div class="d-flex align-items-center gap-1">
                    ${generateStarRating(work.qualityScore)}
                </div>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="startInspection('${work.id}')">
                    <i class="fas fa-clipboard-list me-1"></i>Start Inspection
                </button>
                <button class="btn btn-sm btn-outline-secondary ms-1" onclick="viewWorkDetails('${work.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function generateStarRating(score) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= score/2) {
            stars += '<i class="fas fa-star text-warning"></i>';
        } else if (i - 0.5 <= score/2) {
            stars += '<i class="fas fa-star-half-alt text-warning"></i>';
        } else {
            stars += '<i class="far fa-star text-muted"></i>';
        }
    }
    return stars;
}

function renderInspectionList() {
    const container = document.getElementById('inspectionWorksList');
    
    if (inspectionWorks.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                <p class="text-muted">No works under inspection</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = inspectionWorks.map(work => `
        <div class="card mb-3">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${work.code} - ${escapeHtml(work.title)}</h6>
                        <p class="text-muted mb-2">${work.schoolName}</p>
                        <div class="mb-2">
                            <span class="badge bg-warning">Inspection in Progress</span>
                            <span class="badge bg-secondary ms-2">Started: ${formatDate(work.inspectionDate)}</span>
                        </div>
                        <div class="mt-2">
                            <strong>Punch List Items:</strong> ${work.punchItems.length} items (${work.punchItems.filter(i => i.status === 'open').length} open)
                        </div>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-primary" onclick="continueInspection('${work.id}')">
                            <i class="fas fa-edit me-1"></i>Continue Inspection
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function renderVerifiedTable() {
    const tbody = document.getElementById('verifiedTableBody');
    
    if (verifiedWorks.length === 0) {
        tbody.innerHTML = '发展<td colspan="6" class="text-center">No verified works found</td>发展';
        return;
    }
    
    tbody.innerHTML = verifiedWorks.map(work => `
        <tr>
            <td><strong>${work.code}</strong></td>
            <td>${escapeHtml(work.title)}</td>
            <td>${work.schoolName}</td>
            <td>${formatDate(work.verificationDate)}</td>
            <td>
                <a href="#" onclick="viewCertificate('${work.id}')" class="btn btn-sm btn-outline-success">
                    <i class="fas fa-certificate me-1"></i>View Certificate
                </a>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewWorkDetails('${work.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function startInspection(workId) {
    const work = pendingWorks.find(w => w.id === workId);
    if (!work) return;
    
    currentInspection = {
        ...work,
        punchItems: [],
        photos: [],
        inspectionNotes: '',
        qualityScore: 0,
        inspectionDate: new Date().toISOString().slice(0, 10)
    };
    currentPunchItems = [];
    currentPhotos = [];
    
    renderInspectionModal();
    
    const modal = new bootstrap.Modal(document.getElementById('inspectionModal'));
    modal.show();
}

function continueInspection(workId) {
    const work = inspectionWorks.find(w => w.id === workId);
    if (!work) return;
    
    currentInspection = work;
    currentPunchItems = work.punchItems;
    currentPhotos = work.photos;
    
    renderInspectionModal();
    
    const modal = new bootstrap.Modal(document.getElementById('inspectionModal'));
    modal.show();
}

function renderInspectionModal() {
    const content = document.getElementById('inspectionContent');
    
    content.innerHTML = `
        <div class="row">
            <!-- Work Information -->
            <div class="col-md-6">
                <div class="inspection-form">
                    <h6><i class="fas fa-info-circle me-2"></i>Work Information</h6>
                    <div class="info-row mb-2">
                        <span class="info-label">Work Code:</span>
                        <span class="info-value"><strong>${currentInspection.code}</strong></span>
                    </div>
                    <div class="info-row mb-2">
                        <span class="info-label">Title:</span>
                        <span class="info-value">${escapeHtml(currentInspection.title)}</span>
                    </div>
                    <div class="info-row mb-2">
                        <span class="info-label">School:</span>
                        <span class="info-value">${currentInspection.schoolName}</span>
                    </div>
                    <div class="info-row mb-2">
                        <span class="info-label">Head Master:</span>
                        <span class="info-value">${currentInspection.hmName} (${currentInspection.hmContact})</span>
                    </div>
                    <div class="info-row mb-2">
                        <span class="info-label">Completion Date:</span>
                        <span class="info-value">${formatDate(currentInspection.completionDate)}</span>
                    </div>
                    <div class="info-row mb-2">
                        <span class="info-label">Final Expenditure:</span>
                        <span class="info-value">₹${formatNumber(currentInspection.finalExpenditure)} / ₹${formatNumber(currentInspection.allocatedFunds)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">HM Remarks:</span>
                        <span class="info-value">${escapeHtml(currentInspection.remarks)}</span>
                    </div>
                </div>
            </div>
            
            <!-- Inspection Form -->
            <div class="col-md-6">
                <div class="inspection-form">
                    <h6><i class="fas fa-clipboard-check me-2"></i>Inspection Details</h6>
                    <div class="mb-3">
                        <label class="form-label">Inspection Notes</label>
                        <textarea class="form-control" id="inspectionNotes" rows="3" 
                                  placeholder="Enter your inspection observations..."></textarea>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Quality Score</label>
                        <div class="quality-score" id="qualityScore">
                            ${[1,2,3,4,5].map(i => `
                                <i class="fas fa-star quality-star" data-score="${i}"></i>
                            `).join('')}
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Geo-tagging</label>
                        <div class="geo-tag" id="geoLocation">
                            <i class="fas fa-map-marker-alt me-1"></i>
                            <span id="lat">18.5204</span>, <span id="lng">73.8567</span>
                            <button class="btn btn-sm btn-outline-secondary ms-2" onclick="getCurrentLocation()">
                                <i class="fas fa-location-dot"></i> Update
                            </button>
                        </div>
                        <div id="map" style="height: 200px; margin-top: 10px;"></div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Inspection Photos</label>
                        <div id="inspectionPhotos" class="row g-2 mb-2">
                            ${currentPhotos.map((photo, idx) => `
                                <div class="col-4">
                                    <img src="../common/assets/images/placeholder.jpg" class="inspection-photo" alt="Photo ${idx+1}">
                                </div>
                            `).join('')}
                        </div>
                        <div class="photo-upload-area" onclick="document.getElementById('photoUpload').click()">
                            <i class="fas fa-camera fa-2x mb-2"></i>
                            <p class="mb-0">Click to add inspection photos</p>
                            <input type="file" id="photoUpload" multiple accept="image/*" style="display: none;" onchange="handlePhotoUpload(this)">
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Punch List Section -->
        <div class="inspection-form mt-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6><i class="fas fa-list-ul me-2"></i>Punch List</h6>
                <button class="btn btn-sm btn-outline-primary" onclick="showAddPunchItem()">
                    <i class="fas fa-plus me-1"></i>Add Item
                </button>
            </div>
            <div id="punchListContainer">
                ${currentPunchItems.length === 0 ? 
                    '<p class="text-muted text-center">No punch list items added</p>' : 
                    currentPunchItems.map(item => `
                        <div class="punch-item ${item.severity} ${item.status === 'resolved' ? 'resolved' : ''}">
                            <div class="punch-header">
                                <div>
                                    <div class="punch-description">${escapeHtml(item.description)}</div>
                                    <div class="punch-meta">
                                        ${item.location ? `📍 ${item.location}` : ''}
                                        ${item.severity === 'critical' ? '🔴 Critical' : '🟡 Minor'}
                                        ${item.dueDate ? ` | Due: ${formatDate(item.dueDate)}` : ''}
                                    </div>
                                </div>
                                <span class="badge ${item.status === 'resolved' ? 'bg-success' : 'bg-warning'}">
                                    ${item.status === 'resolved' ? 'Resolved' : 'Open'}
                                </span>
                            </div>
                            ${item.status !== 'resolved' ? `
                                <div class="punch-actions">
                                    <button class="btn btn-sm btn-outline-success" onclick="markPunchResolved('${item.id}')">
                                        <i class="fas fa-check"></i> Mark Resolved
                                    </button>
                                    <button class="btn btn-sm btn-outline-danger" onclick="removePunchItem('${item.id}')">
                                        <i class="fas fa-trash"></i> Remove
                                    </button>
                                </div>
                            ` : ''}
                        </div>
                    `).join('')
                }
            </div>
        </div>
        
        <!-- Final Photos -->
        <div class="inspection-form mt-3">
            <h6><i class="fas fa-images me-2"></i>Final Work Photos (From Head Master)</h6>
            <div class="row g-2 mt-2">
                ${currentInspection.finalPhotos.map(photo => `
                    <div class="col-3">
                        <img src="../common/assets/images/placeholder.jpg" class="inspection-photo" alt="Final Photo">
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    // Initialize quality score stars
    document.querySelectorAll('.quality-star').forEach(star => {
        star.addEventListener('click', function() {
            const score = parseInt(this.dataset.score);
            document.querySelectorAll('.quality-star').forEach((s, idx) => {
                if (idx < score) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
            currentInspection.qualityScore = score;
        });
    });
    
    // Initialize map
    setTimeout(() => initMap(), 100);
}

function initMap() {
    if (map) map.remove();
    const lat = parseFloat(document.getElementById('lat').innerText);
    const lng = parseFloat(document.getElementById('lng').innerText);
    
    map = L.map('map').setView([lat, lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    L.marker([lat, lng]).addTo(map)
        .bindPopup('Inspection Location')
        .openPopup();
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            document.getElementById('lat').innerText = lat.toFixed(6);
            document.getElementById('lng').innerText = lng.toFixed(6);
            initMap();
            showToast('Location updated', 'success');
        }, () => {
            showToast('Unable to get location', 'error');
        });
    } else {
        showToast('Geolocation not supported', 'error');
    }
}

function handlePhotoUpload(input) {
    const files = input.files;
    for (let i = 0; i < files.length; i++) {
        currentPhotos.push(URL.createObjectURL(files[i]));
    }
    renderInspectionModal();
}

function showAddPunchItem() {
    document.getElementById('punchWorkId').value = currentInspection.id;
    document.getElementById('punchDescription').value = '';
    document.getElementById('punchLocation').value = '';
    document.getElementById('punchSeverity').value = 'minor';
    document.getElementById('punchDueDate').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('punchListItemModal'));
    modal.show();
}

function addPunchItem() {
    const description = document.getElementById('punchDescription').value;
    const location = document.getElementById('punchLocation').value;
    const severity = document.getElementById('punchSeverity').value;
    const dueDate = document.getElementById('punchDueDate').value;
    
    if (!description) {
        showToast('Please enter item description', 'error');
        return;
    }
    
    const newItem = {
        id: Date.now(),
        description,
        location,
        severity,
        dueDate,
        status: 'open'
    };
    
    currentPunchItems.push(newItem);
    currentInspection.punchItems = currentPunchItems;
    
    renderInspectionModal();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('punchListItemModal'));
    modal.hide();
    
    showToast('Punch list item added', 'success');
}

function markPunchResolved(itemId) {
    const item = currentPunchItems.find(i => i.id == itemId);
    if (item) {
        item.status = 'resolved';
        renderInspectionModal();
        showToast('Item marked as resolved', 'success');
    }
}

function removePunchItem(itemId) {
    if (confirm('Are you sure you want to remove this item?')) {
        currentPunchItems = currentPunchItems.filter(i => i.id != itemId);
        currentInspection.punchItems = currentPunchItems;
        renderInspectionModal();
        showToast('Item removed', 'success');
    }
}

function completeInspection() {
    const inspectionNotes = document.getElementById('inspectionNotes').value;
    const qualityScore = currentInspection.qualityScore;
    
    if (!inspectionNotes) {
        showToast('Please enter inspection notes', 'error');
        return;
    }
    
    if (!qualityScore) {
        showToast('Please rate the quality score', 'error');
        return;
    }
    
    // Check if there are critical punch list items
    const criticalOpen = currentPunchItems.filter(i => i.severity === 'critical' && i.status === 'open');
    if (criticalOpen.length > 0) {
        showToast(`Cannot complete: ${criticalOpen.length} critical punch list items need resolution`, 'error');
        return;
    }
    
    currentInspection.inspectionNotes = inspectionNotes;
    currentInspection.qualityScore = qualityScore;
    currentInspection.photos = currentPhotos;
    currentInspection.punchItems = currentPunchItems;
    
    // Move to inspection in progress
    inspectionWorks.push(currentInspection);
    pendingWorks = pendingWorks.filter(w => w.id !== currentInspection.id);
    
    updateStats();
    renderPendingTable();
    renderInspectionList();
    
    bootstrap.Modal.getInstance(document.getElementById('inspectionModal')).hide();
    
    showToast('Inspection saved. Waiting for punch list resolution.', 'success');
}

function viewWorkDetails(workId) {
    showToast('Work details view coming soon', 'info');
}

function viewCertificate(workId) {
    const work = verifiedWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('certificateContent');
    modalContent.innerHTML = `
        <div class="certificate">
            <div class="certificate-header">
                <i class="fas fa-school fa-3x text-primary mb-2"></i>
                <div class="certificate-title">HANDOVER CERTIFICATE</div>
                <div class="certificate-subtitle">Samruddha Shala E-Portal</div>
            </div>
            
            <div class="certificate-body">
                <p>This is to certify that the work described below has been completed to satisfaction and is hereby handed over.</p>
                
                <div class="row mt-4">
                    <div class="col-md-6">
                        <strong>Work Code:</strong> ${work.code}<br>
                        <strong>Work Title:</strong> ${escapeHtml(work.title)}<br>
                        <strong>School:</strong> ${work.schoolName}<br>
                        <strong>Taluka:</strong> Pune Taluka
                    </div>
                    <div class="col-md-6">
                        <strong>Completion Date:</strong> ${formatDate(work.handoverDate)}<br>
                        <strong>Verification Date:</strong> ${formatDate(work.verificationDate)}<br>
                        <strong>Certificate No:</strong> SAM-CERT-${work.code}
                    </div>
                </div>
                
                <div class="signature-area mt-5">
                    <div class="signature">
                        <div class="signature-line"></div>
                        <div>Head Master</div>
                        <div class="small text-muted">Suresh Patil</div>
                    </div>
                    <div class="signature">
                        <div class="signature-line"></div>
                        <div>Sachiv</div>
                        <div class="small text-muted">Amit Sharma</div>
                    </div>
                </div>
                
                <div class="text-center mt-4">
                    <small class="text-muted">This certificate is digitally generated and does not require a physical signature.</small>
                </div>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('certificateModal'));
    modal.show();
}

function signAndComplete() {
    showToast('Certificate signed and work marked as completed', 'success');
    bootstrap.Modal.getInstance(document.getElementById('certificateModal')).hide();
}

function downloadCertificate() {
    showToast('Downloading certificate...', 'info');
    setTimeout(() => {
        showToast('Certificate downloaded', 'success');
    }, 1000);
}

function exportVerificationData() {
    showToast('Exporting verification data...', 'info');
    setTimeout(() => {
        showToast('Export completed', 'success');
    }, 1000);
}

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadVerificationData();
        showToast('Data refreshed', 'success');
    }, 500);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function formatNumber(num) {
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