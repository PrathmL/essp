// Work Creation JavaScript
let stages = [];
let selectedRequest = null;
let currentWorkCode = null;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadApprovedRequests();
    await loadStats();
    generateWorkCode();
    setupDragAndDrop();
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

function generateWorkCode() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    currentWorkCode = `SAM-${year}-${random}`;
    document.getElementById('workCode').value = currentWorkCode;
}

async function loadApprovedRequests() {
    // Mock approved requests
    const approvedRequests = getApprovedRequests();
    const select = document.getElementById('requestSelect');
    
    select.innerHTML = '<option value="">Select an approved work request...</option>' + 
        approvedRequests.map(req => `
            <option value="${req.id}">${req.requestId} - ${req.title} (${req.schoolName})</option>
        `).join('');
    
    // Check if coming from work requests page
    const savedRequest = sessionStorage.getItem('workFromRequest');
    if (savedRequest) {
        const request = JSON.parse(savedRequest);
        select.value = request.id;
        await loadRequestDetails();
        sessionStorage.removeItem('workFromRequest');
    }
}

function getApprovedRequests() {
    return [
        {
            id: 'WR002',
            requestId: 'REQ-2024-002',
            title: 'New Library Construction',
            description: 'Construction of new library building with capacity for 100 students',
            type: 'New Construction',
            category: 'Building',
            schoolId: 1,
            schoolName: 'ZP School Pune',
            talukaId: 1,
            talukaName: 'Pune Taluka',
            hmName: 'Suresh Patil',
            requestDate: '2024-01-05',
            quotation: {
                total: 1100000,
                materials: []
            }
        },
        {
            id: 'WR005',
            requestId: 'REQ-2024-005',
            title: 'Electrical Wiring Upgrade',
            description: 'Upgrade old electrical wiring in main building',
            type: 'Repair',
            category: 'Electrical',
            schoolId: 2,
            schoolName: 'Municipal School Mumbai',
            talukaId: 2,
            talukaName: 'Mumbai Taluka',
            hmName: 'Anita Desai',
            requestDate: '2024-01-15',
            quotation: {
                total: 350000,
                materials: []
            }
        },
        {
            id: 'WR006',
            requestId: 'REQ-2024-006',
            title: 'Water Tank Installation',
            description: 'Install new 5000L water tank with piping',
            type: 'New Construction',
            category: 'Plumbing',
            schoolId: 3,
            schoolName: 'Girls High School Nagpur',
            talukaId: 3,
            talukaName: 'Nagpur Taluka',
            hmName: 'Priya Sharma',
            requestDate: '2024-01-18',
            quotation: {
                total: 125000,
                materials: []
            }
        }
    ];
}

async function loadRequestDetails() {
    const requestId = document.getElementById('requestSelect').value;
    if (!requestId) {
        hideAllSections();
        return;
    }
    
    const requests = getApprovedRequests();
    selectedRequest = requests.find(r => r.id === requestId);
    
    if (!selectedRequest) return;
    
    // Populate work form
    document.getElementById('workTitle').value = selectedRequest.title;
    document.getElementById('workDescription').value = selectedRequest.description;
    document.getElementById('workType').value = selectedRequest.type;
    document.getElementById('workCategory').value = selectedRequest.category;
    
    // Show request preview
    showRequestPreview();
    
    // Show all sections
    document.getElementById('workForm').style.display = 'block';
    document.getElementById('stageForm').style.display = 'block';
    document.getElementById('fundForm').style.display = 'block';
    document.getElementById('reviewSection').style.display = 'block';
    
    // Set initial fund amount based on quotation
    document.getElementById('totalAmount').value = selectedRequest.quotation.total;
    updateFundSummary();
}

function showRequestPreview() {
    const previewDiv = document.getElementById('requestPreview');
    const contentDiv = document.getElementById('requestPreviewContent');
    
    contentDiv.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <div class="info-row">
                    <div class="info-label">Request ID:</div>
                    <div class="info-value"><strong>${selectedRequest.requestId}</strong></div>
                </div>
                <div class="info-row">
                    <div class="info-label">School:</div>
                    <div class="info-value">${selectedRequest.schoolName}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Taluka:</div>
                    <div class="info-value">${selectedRequest.talukaName}</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="info-row">
                    <div class="info-label">Head Master:</div>
                    <div class="info-value">${selectedRequest.hmName}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Request Date:</div>
                    <div class="info-value">${formatDate(selectedRequest.requestDate)}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Estimated Cost:</div>
                    <div class="info-value">₹${formatNumber(selectedRequest.quotation.total)}</div>
                </div>
            </div>
        </div>
    `;
    
    previewDiv.style.display = 'block';
}

function hideAllSections() {
    document.getElementById('requestPreview').style.display = 'none';
    document.getElementById('workForm').style.display = 'none';
    document.getElementById('stageForm').style.display = 'none';
    document.getElementById('fundForm').style.display = 'none';
    document.getElementById('reviewSection').style.display = 'none';
}

function addStage() {
    document.getElementById('stageName').value = '';
    document.getElementById('stageDescription').value = '';
    document.getElementById('stageWeightage').value = '';
    document.getElementById('stageDuration').value = '';
    
    const modal = new bootstrap.Modal(document.getElementById('addStageModal'));
    modal.show();
}

function saveStage() {
    const name = document.getElementById('stageName').value;
    const description = document.getElementById('stageDescription').value;
    const weightage = parseFloat(document.getElementById('stageWeightage').value);
    const duration = parseInt(document.getElementById('stageDuration').value);
    
    if (!name) {
        showToast('Please enter stage name', 'error');
        return;
    }
    
    if (isNaN(weightage) || weightage <= 0 || weightage > 100) {
        showToast('Weightage must be between 1 and 100', 'error');
        return;
    }
    
    // Check total weightage
    const currentTotal = stages.reduce((sum, s) => sum + s.weightage, 0);
    if (currentTotal + weightage > 100) {
        showToast(`Total weightage cannot exceed 100%. Current total: ${currentTotal}%`, 'error');
        return;
    }
    
    stages.push({
        id: Date.now(),
        name,
        description,
        weightage,
        duration,
        order: stages.length
    });
    
    renderStages();
    updateWeightageSummary();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('addStageModal'));
    modal.hide();
}

function renderStages() {
    const container = document.getElementById('stagesContainer');
    
    if (stages.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                No stages added yet. Click "Add Stage" to break down the work.
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="stages-list" id="stagesList">
            ${stages.map((stage, index) => `
                <div class="stage-item" data-id="${stage.id}">
                    <div class="stage-header">
                        <div class="d-flex align-items-center">
                            <i class="fas fa-grip-vertical drag-handle me-2"></i>
                            <span class="stage-name">${escapeHtml(stage.name)}</span>
                        </div>
                        <div class="stage-actions">
                            <span class="stage-weightage">${stage.weightage}%</span>
                            <button class="btn btn-sm btn-outline-primary" onclick="editStage(${index})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteStage(${index})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    ${stage.description ? `<div class="stage-description">${escapeHtml(stage.description)}</div>` : ''}
                    ${stage.duration ? `<div class="stage-duration"><i class="far fa-clock me-1"></i>Est. ${stage.duration} days</div>` : ''}
                </div>
            `).join('')}
        </div>
    `;
    
    // Reinitialize drag and drop after re-render
    setupDragAndDrop();
}

function editStage(index) {
    const stage = stages[index];
    
    document.getElementById('editStageIndex').value = index;
    document.getElementById('editStageName').value = stage.name;
    document.getElementById('editStageDescription').value = stage.description || '';
    document.getElementById('editStageWeightage').value = stage.weightage;
    document.getElementById('editStageDuration').value = stage.duration || '';
    
    const modal = new bootstrap.Modal(document.getElementById('editStageModal'));
    modal.show();
}

function updateStage() {
    const index = parseInt(document.getElementById('editStageIndex').value);
    const name = document.getElementById('editStageName').value;
    const description = document.getElementById('editStageDescription').value;
    const weightage = parseFloat(document.getElementById('editStageWeightage').value);
    const duration = parseInt(document.getElementById('editStageDuration').value);
    
    if (!name) {
        showToast('Please enter stage name', 'error');
        return;
    }
    
    if (isNaN(weightage) || weightage <= 0 || weightage > 100) {
        showToast('Weightage must be between 1 and 100', 'error');
        return;
    }
    
    // Calculate total without current stage
    const currentTotal = stages.reduce((sum, s, i) => sum + (i === index ? 0 : s.weightage), 0);
    if (currentTotal + weightage > 100) {
        showToast(`Total weightage cannot exceed 100%. Current total: ${currentTotal}%`, 'error');
        return;
    }
    
    stages[index] = {
        ...stages[index],
        name,
        description,
        weightage,
        duration
    };
    
    renderStages();
    updateWeightageSummary();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('editStageModal'));
    modal.hide();
}

function deleteStage(index) {
    if (confirm('Are you sure you want to delete this stage?')) {
        stages.splice(index, 1);
        renderStages();
        updateWeightageSummary();
    }
}

function updateWeightageSummary() {
    const total = stages.reduce((sum, s) => sum + s.weightage, 0);
    const totalSpan = document.getElementById('totalWeightage');
    const progressBar = document.getElementById('weightageProgress');
    
    totalSpan.textContent = `${total}%`;
    progressBar.style.width = `${total}%`;
    
    if (total === 100) {
        totalSpan.className = 'h5 mb-0 weightage-success';
        progressBar.className = 'progress-bar bg-success';
    } else if (total > 100) {
        totalSpan.className = 'h5 mb-0 weightage-warning';
        progressBar.className = 'progress-bar bg-danger';
    } else {
        totalSpan.className = 'h5 mb-0';
        progressBar.className = 'progress-bar';
    }
}

function setupDragAndDrop() {
    const container = document.getElementById('stagesList');
    if (!container) return;
    
    const drake = dragula([container], {
        moves: function(el, container, handle) {
            return handle.classList.contains('drag-handle') || 
                   handle.parentElement.classList.contains('drag-handle');
        }
    });
    
    drake.on('dragend', function() {
        // Update order after drag
        const newOrder = [];
        document.querySelectorAll('.stage-item').forEach(item => {
            const id = parseInt(item.dataset.id);
            const stage = stages.find(s => s.id === id);
            if (stage) newOrder.push(stage);
        });
        stages = newOrder;
        renderStages();
    });
}

function addFundSource() {
    const container = document.getElementById('fundSourcesContainer');
    const newSource = document.createElement('div');
    newSource.className = 'fund-source-item mb-2';
    newSource.innerHTML = `
        <div class="row g-2">
            <div class="col-md-5">
                <input type="text" class="form-control" placeholder="Source name">
            </div>
            <div class="col-md-5">
                <div class="input-group">
                    <span class="input-group-text">₹</span>
                    <input type="number" class="form-control fund-amount" placeholder="Amount" onchange="updateFundSummary()">
                </div>
            </div>
            <div class="col-md-2">
                <button class="btn btn-danger btn-sm" onclick="removeFundSource(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    container.appendChild(newSource);
}

function removeFundSource(button) {
    button.closest('.fund-source-item').remove();
    updateFundSummary();
}

function updateFundSummary() {
    const totalAmount = parseFloat(document.getElementById('totalAmount').value) || 0;
    const contingencyPercent = parseFloat(document.getElementById('contingencyPercent').value) || 0;
    
    // Calculate allocated from fund sources
    let allocated = 0;
    document.querySelectorAll('.fund-amount').forEach(input => {
        allocated += parseFloat(input.value) || 0;
    });
    
    const contingency = totalAmount * (contingencyPercent / 100);
    const totalWithContingency = totalAmount + contingency;
    
    document.getElementById('allocatedAmount').textContent = `₹${formatNumber(allocated)}`;
    document.getElementById('contingencyAmount').textContent = `₹${formatNumber(contingency)}`;
    document.getElementById('totalWithContingency').textContent = `₹${formatNumber(totalWithContingency)}`;
}

function createWork() {
    // Validate work information
    const title = document.getElementById('workTitle').value;
    const description = document.getElementById('workDescription').value;
    const workType = document.getElementById('workType').value;
    const workCategory = document.getElementById('workCategory').value;
    
    if (!title || !description) {
        showValidationAlert('Please fill all work information fields');
        return;
    }
    
    // Validate stages
    if (stages.length === 0) {
        showValidationAlert('Please add at least one stage for the work');
        return;
    }
    
    const totalWeightage = stages.reduce((sum, s) => sum + s.weightage, 0);
    if (totalWeightage !== 100) {
        showValidationAlert(`Stage weightages must sum to 100%. Current total: ${totalWeightage}%`);
        return;
    }
    
    // Validate funds
    const totalAmount = parseFloat(document.getElementById('totalAmount').value) || 0;
    if (totalAmount <= 0) {
        showValidationAlert('Please enter a valid total sanctioned amount');
        return;
    }
    
    let allocated = 0;
    document.querySelectorAll('.fund-amount').forEach(input => {
        allocated += parseFloat(input.value) || 0;
    });
    
    if (allocated !== totalAmount) {
        showValidationAlert(`Fund sources total (₹${formatNumber(allocated)}) must equal sanctioned amount (₹${formatNumber(totalAmount)})`);
        return;
    }
    
    // Create work object
    const newWork = {
        code: currentWorkCode,
        title: title,
        description: description,
        type: workType,
        category: workCategory,
        requestId: selectedRequest.id,
        schoolId: selectedRequest.schoolId,
        schoolName: selectedRequest.schoolName,
        talukaId: selectedRequest.talukaId,
        talukaName: selectedRequest.talukaName,
        stages: stages.map((s, index) => ({
            ...s,
            order: index,
            completed: false,
            progress: 0
        })),
        fundAllocated: totalAmount,
        fundUtilized: 0,
        fundSources: getFundSources(),
        contingency: parseFloat(document.getElementById('contingencyPercent').value) || 0,
        startDate: document.getElementById('startDate').value,
        expectedCompletionDate: document.getElementById('completionDate').value,
        status: 'active',
        progress: 0,
        createdAt: new Date().toISOString(),
        createdBy: getCurrentUser().name
    };
    
    // Save work (in real app, send to API)
    saveWork(newWork);
    
    showToast(`Work ${currentWorkCode} created successfully!`, 'success');
    
    // Redirect to work monitoring page after 1.5 seconds
    setTimeout(() => {
        window.location.href = 'work-monitoring.html';
    }, 1500);
}

function getFundSources() {
    const sources = [];
    document.querySelectorAll('.fund-source-item').forEach(item => {
        const nameInput = item.querySelector('input[type="text"]');
        const amountInput = item.querySelector('.fund-amount');
        const name = nameInput ? nameInput.value : '';
        const amount = amountInput ? parseFloat(amountInput.value) || 0 : 0;
        
        if (name && amount > 0) {
            sources.push({ name, amount });
        }
    });
    return sources;
}

function showValidationAlert(message) {
    const alertDiv = document.getElementById('validationAlert');
    const messageSpan = document.getElementById('validationMessage');
    
    messageSpan.textContent = message;
    alertDiv.style.display = 'block';
    
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

function resetForm() {
    if (confirm('Are you sure you want to reset all form data? This cannot be undone.')) {
        stages = [];
        renderStages();
        updateWeightageSummary();
        
        document.getElementById('workTitle').value = '';
        document.getElementById('workDescription').value = '';
        document.getElementById('workType').value = 'Maintenance';
        document.getElementById('workCategory').value = 'Building';
        document.getElementById('startDate').value = '';
        document.getElementById('completionDate').value = '';
        document.getElementById('totalAmount').value = '';
        document.getElementById('contingencyPercent').value = '5';
        
        // Reset fund sources
        document.getElementById('fundSourcesContainer').innerHTML = `
            <div class="fund-source-item mb-2">
                <div class="row g-2">
                    <div class="col-md-5">
                        <input type="text" class="form-control" placeholder="Source name" value="Government Grant">
                    </div>
                    <div class="col-md-5">
                        <div class="input-group">
                            <span class="input-group-text">₹</span>
                            <input type="number" class="form-control fund-amount" placeholder="Amount" onchange="updateFundSummary()">
                        </div>
                    </div>
                    <div class="col-md-2">
                        <button class="btn btn-danger btn-sm" onclick="removeFundSource(this)">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        generateWorkCode();
        updateFundSummary();
        
        showToast('Form reset successfully', 'info');
    }
}

function refreshRequests() {
    loadApprovedRequests();
    showToast('Requests refreshed', 'info');
}

async function loadStats() {
    // Mock stats
    document.getElementById('totalApproved').textContent = '12';
    document.getElementById('worksCreated').textContent = '8';
    document.getElementById('totalFunds').textContent = '₹85.5L';
}

function saveWork(work) {
    console.log('Saving work:', work);
    // In real app, save to API
    let works = JSON.parse(localStorage.getItem('works') || '[]');
    works.push(work);
    localStorage.setItem('works', JSON.stringify(works));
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