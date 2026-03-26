// Clerk Work Support JavaScript
let activeWorks = [];
let consumptionLog = [];
let materials = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadData();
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

async function loadData() {
    // Mock data
    activeWorks = getMockActiveWorks();
    materials = getMockMaterials();
    consumptionLog = getMockConsumptionLog();
    
    updateStats();
    renderActiveWorks();
    renderConsumptionLog();
    renderMaterialAvailability();
}

function getMockActiveWorks() {
    return [
        {
            id: 1,
            code: 'SAM-2024-001',
            title: 'Classroom Repair',
            progress: 45,
            stages: ['Demolition', 'Flooring', 'Wall Repair', 'Painting'],
            currentStage: 'Wall Repair',
            materials: [
                { id: 1, name: 'Cement', required: 50, consumed: 35, available: 150, unit: 'bags', status: 'available' },
                { id: 2, name: 'Steel', required: 300, consumed: 200, available: 500, unit: 'kg', status: 'available' },
                { id: 3, name: 'Paint', required: 60, consumed: 20, available: 80, unit: 'liters', status: 'available' }
            ]
        },
        {
            id: 2,
            code: 'SAM-2024-002',
            title: 'Library Construction',
            progress: 25,
            stages: ['Foundation', 'Structure', 'Roofing', 'Finishing'],
            currentStage: 'Structure',
            materials: [
                { id: 1, name: 'Cement', required: 200, consumed: 50, available: 150, unit: 'bags', status: 'low' },
                { id: 2, name: 'Steel', required: 800, consumed: 200, available: 500, unit: 'kg', status: 'low' },
                { id: 4, name: 'Bricks', required: 5000, consumed: 1200, available: 2000, unit: 'pieces', status: 'available' }
            ]
        },
        {
            id: 3,
            code: 'SAM-2024-003',
            title: 'Toilet Renovation',
            progress: 15,
            stages: ['Demolition', 'Plumbing', 'Tiling', 'Fixtures'],
            currentStage: 'Plumbing',
            materials: [
                { id: 5, name: 'Tiles', required: 100, consumed: 20, available: 45, unit: 'sq ft', status: 'critical' },
                { id: 6, name: 'Pipes', required: 50, consumed: 15, available: 30, unit: 'meters', status: 'low' },
                { id: 7, name: 'Sanitary Ware', required: 4, consumed: 1, available: 3, unit: 'sets', status: 'low' }
            ]
        }
    ];
}

function getMockMaterials() {
    return [
        { id: 1, name: 'Cement', stock: 150, unit: 'bags', minLevel: 50 },
        { id: 2, name: 'Steel', stock: 500, unit: 'kg', minLevel: 200 },
        { id: 3, name: 'Paint', stock: 80, unit: 'liters', minLevel: 40 },
        { id: 4, name: 'Bricks', stock: 2000, unit: 'pieces', minLevel: 500 },
        { id: 5, name: 'Tiles', stock: 45, unit: 'sq ft', minLevel: 100 },
        { id: 6, name: 'Pipes', stock: 30, unit: 'meters', minLevel: 50 },
        { id: 7, name: 'Sanitary Ware', stock: 3, unit: 'sets', minLevel: 5 }
    ];
}

function getMockConsumptionLog() {
    return [
        { date: '2024-01-25', work: 'Classroom Repair', material: 'Cement', quantity: 15, unit: 'bags', stage: 'Wall Repair', recordedBy: 'Auto-deduction' },
        { date: '2024-01-22', work: 'Classroom Repair', material: 'Steel', quantity: 100, unit: 'kg', stage: 'Flooring', recordedBy: 'Auto-deduction' },
        { date: '2024-01-20', work: 'Library Construction', material: 'Cement', quantity: 25, unit: 'bags', stage: 'Foundation', recordedBy: 'Auto-deduction' },
        { date: '2024-01-18', work: 'Toilet Renovation', material: 'Tiles', quantity: 20, unit: 'sq ft', stage: 'Plumbing', recordedBy: 'Auto-deduction' }
    ];
}

function updateStats() {
    document.getElementById('activeWorks').textContent = activeWorks.length;
    
    const totalConsumed = consumptionLog.reduce((sum, c) => sum + c.quantity, 0);
    document.getElementById('materialsConsumed').textContent = totalConsumed;
    
    const pendingUpdates = activeWorks.filter(w => w.materials.some(m => m.status !== 'available')).length;
    document.getElementById('pendingUpdates').textContent = pendingUpdates;
    
    const availableMaterials = materials.filter(m => m.stock > m.minLevel).length;
    const availabilityRate = Math.round((availableMaterials / materials.length) * 100);
    document.getElementById('availabilityRate').textContent = availabilityRate + '%';
}

function renderActiveWorks() {
    const container = document.getElementById('activeWorksGrid');
    
    if (activeWorks.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5"><i class="fas fa-check-circle fa-3x text-muted mb-3"></i><p>No active works</p></div>';
        return;
    }
    
    container.innerHTML = activeWorks.map(work => `
        <div class="col-xl-4 col-lg-6">
            <div class="work-card">
                <div class="work-card-header">
                    <div class="work-code">${work.code}</div>
                    <h6 class="work-title">${escapeHtml(work.title)}</h6>
                </div>
                <div class="work-card-body">
                    <div class="progress-section">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Overall Progress</span>
                            <span>${work.progress}%</span>
                        </div>
                        <div class="progress" style="height: 6px;">
                            <div class="progress-bar" style="width: ${work.progress}%"></div>
                        </div>
                    </div>
                    <div class="mb-2">
                        <span class="badge bg-info">Current Stage: ${work.currentStage}</span>
                    </div>
                    <div class="material-list">
                        <div class="fw-bold mb-2">Material Status:</div>
                        ${work.materials.map(m => `
                            <div class="material-item">
                                <span class="material-name">${m.name}</span>
                                <span class="material-stock">
                                    Consumed: ${m.consumed}/${m.required} ${m.unit} | 
                                    Available: ${m.available} ${m.unit}
                                </span>
                                <span class="stock-status stock-${m.status}">
                                    ${m.status === 'available' ? '✓ Available' : m.status === 'low' ? '⚠ Low Stock' : '🔴 Critical'}
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="work-card-footer">
                    <button class="btn btn-sm btn-primary w-100" onclick="openConsumptionModal(${work.id})">
                        <i class="fas fa-exchange-alt me-1"></i>Record Consumption
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderConsumptionLog() {
    const tbody = document.getElementById('consumptionLogBody');
    
    if (consumptionLog.length === 0) {
        tbody.innerHTML = '发展<td colspan="7" class="text-center">No consumption records发展</td>';
        return;
    }
    
    tbody.innerHTML = consumptionLog.map(log => `
        <tr>
            <td>${formatDate(log.date)}</td>
            <td>${log.work}</td>
            <td>${log.material}</td>
            <td>${log.quantity}</td>
            <td>${log.unit}</td>
            <td>${log.stage}</td>
            <td>${log.recordedBy}</td>
        </tr>
    `).join('');
}

function renderMaterialAvailability() {
    const container = document.getElementById('availabilityList');
    
    const lowStockMaterials = materials.filter(m => m.stock <= m.minLevel);
    
    if (lowStockMaterials.length === 0) {
        container.innerHTML = '<div class="text-center py-5"><i class="fas fa-check-circle fa-3x text-success mb-3"></i><p>All materials have adequate stock</p></div>';
        return;
    }
    
    container.innerHTML = lowStockMaterials.map(m => {
        const status = m.stock <= 0 ? 'critical' : 'low';
        return `
            <div class="availability-card ${status === 'critical' ? 'critical' : 'low'}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${m.name}</h6>
                        <div class="small text-muted">Current Stock: ${m.stock} ${m.unit} | Min Required: ${m.minLevel} ${m.unit}</div>
                    </div>
                    <span class="stock-status stock-${status}">
                        ${status === 'critical' ? 'Out of Stock' : 'Low Stock'}
                    </span>
                </div>
                <div class="progress mt-2" style="height: 6px;">
                    <div class="progress-bar ${status === 'critical' ? 'bg-danger' : 'bg-warning'}" 
                         style="width: ${Math.min(100, (m.stock / m.minLevel * 100))}%"></div>
                </div>
                <div class="mt-2">
                    <button class="btn btn-sm btn-primary me-2" onclick="updateStock(${m.id})">
                        <i class="fas fa-plus me-1"></i>Update Stock
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="alertHeadMaster('${m.name}')">
                        <i class="fas fa-bell me-1"></i>Alert Head Master
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function openConsumptionModal(workId) {
    const work = activeWorks.find(w => w.id === workId);
    if (!work) return;
    
    const modalContent = document.getElementById('consumptionModalContent');
    
    modalContent.innerHTML = `
        <div class="consumption-form">
            <h6><i class="fas fa-info-circle me-2"></i>Work Information</h6>
            <div class="info-row mb-2">
                <span class="info-label">Work:</span>
                <span class="info-value"><strong>${work.code} - ${work.title}</strong></span>
            </div>
            <div class="info-row mb-2">
                <span class="info-label">Current Stage:</span>
                <span class="info-value">${work.currentStage}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Progress:</span>
                <span class="info-value">${work.progress}%</span>
            </div>
        </div>
        
        <div class="consumption-form">
            <h6><i class="fas fa-cubes me-2"></i>Select Material</h6>
            <select class="form-select mb-3" id="materialSelect" onchange="updateMaterialDetails()">
                <option value="">Select material</option>
                ${work.materials.map(m => `
                    <option value="${m.id}" data-available="${m.available}" data-unit="${m.unit}" data-required="${m.required}" data-consumed="${m.consumed}">
                        ${m.name} (Available: ${m.available} ${m.unit})
                    </option>
                `).join('')}
            </select>
            
            <div id="materialDetails" style="display:none;">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Required Quantity</label>
                        <input type="text" class="form-control" id="requiredQty" readonly>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Already Consumed</label>
                        <input type="text" class="form-control" id="consumedQty" readonly>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Quantity to Record *</label>
                    <input type="number" class="form-control" id="consumptionQty" min="0" step="0.1">
                    <small class="text-muted">Available stock: <span id="availableStock">0</span></small>
                </div>
                <div class="mb-3">
                    <label class="form-label">Remarks</label>
                    <textarea class="form-control" id="consumptionRemarks" rows="2" placeholder="Any notes about this consumption..."></textarea>
                </div>
            </div>
        </div>
        
        <div class="alert alert-info mt-3">
            <i class="fas fa-info-circle me-2"></i>
            This will automatically deduct the materials from inventory and update the work progress.
        </div>
    `;
    
    // Store work ID for later use
    window.currentWorkId = workId;
    
    const modal = new bootstrap.Modal(document.getElementById('consumptionModal'));
    modal.show();
}

function updateMaterialDetails() {
    const select = document.getElementById('materialSelect');
    const materialId = select.value;
    const selectedOption = select.options[select.selectedIndex];
    
    if (!materialId) {
        document.getElementById('materialDetails').style.display = 'none';
        return;
    }
    
    const available = selectedOption.dataset.available;
    const unit = selectedOption.dataset.unit;
    const required = selectedOption.dataset.required;
    const consumed = selectedOption.dataset.consumed;
    
    document.getElementById('materialDetails').style.display = 'block';
    document.getElementById('requiredQty').value = `${required} ${unit}`;
    document.getElementById('consumedQty').value = `${consumed} ${unit}`;
    document.getElementById('availableStock').textContent = `${available} ${unit}`;
    
    // Set max quantity
    const qtyInput = document.getElementById('consumptionQty');
    qtyInput.max = available;
    qtyInput.placeholder = `Max ${available} ${unit}`;
}

function recordConsumption() {
    const materialSelect = document.getElementById('materialSelect');
    const materialId = materialSelect.value;
    const quantity = parseFloat(document.getElementById('consumptionQty').value);
    const remarks = document.getElementById('consumptionRemarks').value;
    
    if (!materialId) {
        showToast('Please select a material', 'error');
        return;
    }
    
    if (!quantity || quantity <= 0) {
        showToast('Please enter a valid quantity', 'error');
        return;
    }
    
    const selectedOption = materialSelect.options[materialSelect.selectedIndex];
    const available = parseFloat(selectedOption.dataset.available);
    
    if (quantity > available) {
        showToast(`Insufficient stock! Available: ${available} ${selectedOption.dataset.unit}`, 'error');
        return;
    }
    
    // Update the material stock in the work
    const work = activeWorks.find(w => w.id === window.currentWorkId);
    if (work) {
        const material = work.materials.find(m => m.id == materialId);
        if (material) {
            material.consumed += quantity;
            material.available -= quantity;
            
            // Update status
            if (material.available <= 0) {
                material.status = 'critical';
            } else if (material.available < (material.required - material.consumed)) {
                material.status = 'low';
            }
            
            // Update global inventory
            const globalMaterial = materials.find(m => m.id == materialId);
            if (globalMaterial) {
                globalMaterial.stock -= quantity;
            }
            
            // Add to consumption log
            consumptionLog.unshift({
                date: new Date().toISOString().slice(0, 10),
                work: work.title,
                material: material.name,
                quantity: quantity,
                unit: material.unit,
                stage: work.currentStage,
                recordedBy: getCurrentUser().name,
                remarks: remarks
            });
            
            // Update UI
            updateStats();
            renderActiveWorks();
            renderConsumptionLog();
            renderMaterialAvailability();
            
            showToast(`Consumption recorded: ${quantity} ${material.unit} of ${material.name}`, 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('consumptionModal'));
            modal.hide();
        }
    }
}

function updateStock(materialId) {
    window.location.href = 'inventory.html?material=' + materialId;
}

function alertHeadMaster(materialName) {
    showToast(`Alert sent to Head Master about ${materialName} shortage`, 'success');
}

function exportConsumptionData() {
    const csv = convertToCSV(consumptionLog);
    downloadCSV(csv, 'consumption-log.csv');
    showToast('Export completed', 'success');
}

function convertToCSV(data) {
    const headers = ['Date', 'Work', 'Material', 'Quantity', 'Unit', 'Stage', 'Recorded By'];
    const rows = data.map(item => [
        item.date,
        item.work,
        item.material,
        item.quantity,
        item.unit,
        item.stage,
        item.recordedBy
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

function refreshData() {
    showToast('Refreshing data...', 'info');
    setTimeout(() => {
        loadData();
        showToast('Data refreshed', 'success');
    }, 500);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : { name: 'Clerk' };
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