// Clerk Inventory Management JavaScript
let materials = [];
let consumptionHistory = [];
let consumptionChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadInventoryData();
    await loadConsumptionHistory();
    initCharts();
    setupSearch();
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

async function loadInventoryData() {
    // Mock inventory data
    materials = getMockMaterials();
    updateStats();
    renderMaterialsTable();
    renderLowStockAlerts();
}

function getMockMaterials() {
    return [
        { id: 1, name: 'Cement', category: 'Construction', stock: 150, unit: 'bags', minLevel: 50, price: 350, value: 52500, status: 'normal' },
        { id: 2, name: 'Steel', category: 'Construction', stock: 500, unit: 'kg', minLevel: 200, price: 60, value: 30000, status: 'normal' },
        { id: 3, name: 'Paint', category: 'Paint', stock: 80, unit: 'liters', minLevel: 40, price: 250, value: 20000, status: 'normal' },
        { id: 4, name: 'Bricks', category: 'Construction', stock: 2000, unit: 'pieces', minLevel: 500, price: 8, value: 16000, status: 'normal' },
        { id: 5, name: 'Tiles', category: 'Finishing', stock: 45, unit: 'sq ft', minLevel: 100, price: 45, value: 2025, status: 'low' },
        { id: 6, name: 'Electrical Wire', category: 'Electrical', stock: 200, unit: 'meters', minLevel: 50, price: 25, value: 5000, status: 'normal' },
        { id: 7, name: 'Pipes', category: 'Plumbing', stock: 30, unit: 'meters', minLevel: 50, price: 80, value: 2400, status: 'low' },
        { id: 8, name: 'Sanitary Ware', category: 'Plumbing', stock: 3, unit: 'sets', minLevel: 5, price: 2000, value: 6000, status: 'critical' }
    ];
}

function updateStats() {
    const totalMaterials = materials.length;
    const totalValue = materials.reduce((sum, m) => sum + m.value, 0);
    const lowStockCount = materials.filter(m => m.stock <= m.minLevel && m.stock > 0).length;
    const criticalCount = materials.filter(m => m.stock <= 0).length;
    const monthlyConsumption = 42500; // Mock value
    
    document.getElementById('totalMaterials').textContent = totalMaterials;
    document.getElementById('totalValue').textContent = '₹' + formatNumber(totalValue);
    document.getElementById('lowStockCount').textContent = lowStockCount + criticalCount;
    document.getElementById('monthlyConsumption').textContent = '₹' + formatNumber(monthlyConsumption);
    document.getElementById('lowStockBadge').textContent = lowStockCount + criticalCount;
}

function renderMaterialsTable() {
    const tbody = document.getElementById('materialsTableBody');
    
    tbody.innerHTML = materials.map(m => `
        <tr>
            <td><strong>${m.name}</strong></td>
            <td>${m.category}</td>
            <td>${m.stock} ${m.unit}</td>
            <td>${m.unit}</td>
            <td>${m.minLevel} ${m.unit}</td>
            <td>${getStatusBadge(m.stock, m.minLevel)}</td>
            <td>₹${formatNumber(m.price)}</td>
            <td>₹${formatNumber(m.value)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="openUpdateStockModal(${m.id})">
                    <i class="fas fa-exchange-alt"></i>
                </button>
                <button class="btn btn-sm btn-outline-secondary ms-1" onclick="editMaterial(${m.id})">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function getStatusBadge(stock, minLevel) {
    if (stock <= 0) {
        return '<span class="status-badge status-critical">Out of Stock</span>';
    } else if (stock <= minLevel) {
        return '<span class="status-badge status-low">Low Stock</span>';
    } else {
        return '<span class="status-badge status-normal">Normal</span>';
    }
}

function renderLowStockAlerts() {
    const lowStockItems = materials.filter(m => m.stock <= m.minLevel);
    const container = document.getElementById('lowStockList');
    
    if (lowStockItems.length === 0) {
        container.innerHTML = '<div class="text-center py-5"><i class="fas fa-check-circle fa-3x text-success mb-3"></i><p>No low stock alerts</p></div>';
        return;
    }
    
    container.innerHTML = lowStockItems.map(m => `
        <div class="low-stock-card ${m.stock <= 0 ? 'critical' : 'warning'}">
            <div class="stock-header">
                <span class="stock-name"><strong>${m.name}</strong></span>
                <span class="stock-status ${m.stock <= 0 ? 'critical' : 'warning'}">
                    ${m.stock <= 0 ? 'Out of Stock' : 'Low Stock'}
                </span>
            </div>
            <div class="stock-details">
                Current Stock: ${m.stock} ${m.unit} | Minimum Required: ${m.minLevel} ${m.unit}<br>
                Shortage: ${Math.max(0, m.minLevel - m.stock)} ${m.unit}
            </div>
            <div class="stock-progress">
                <div class="progress" style="height: 6px;">
                    <div class="progress-bar ${m.stock <= 0 ? 'bg-danger' : 'bg-warning'}" 
                         style="width: ${Math.min(100, (m.stock / m.minLevel * 100))}%"></div>
                </div>
            </div>
            <div class="stock-actions">
                <button class="btn btn-sm btn-primary" onclick="openUpdateStockModal(${m.id})">
                    <i class="fas fa-plus me-1"></i>Update Stock
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="alertHeadMaster('${m.name}')">
                    <i class="fas fa-bell me-1"></i>Alert Head Master
                </button>
            </div>
        </div>
    `).join('');
}

async function loadConsumptionHistory() {
    // Mock consumption history
    consumptionHistory = [
        { date: '2024-01-15', material: 'Cement', quantity: 50, unit: 'bags', purpose: 'Classroom Repair', workCode: 'SAM-2024-001' },
        { date: '2024-01-18', material: 'Steel', quantity: 200, unit: 'kg', purpose: 'Classroom Repair', workCode: 'SAM-2024-001' },
        { date: '2024-01-20', material: 'Paint', quantity: 30, unit: 'liters', purpose: 'Classroom Repair', workCode: 'SAM-2024-001' },
        { date: '2024-01-22', material: 'Cement', quantity: 25, unit: 'bags', purpose: 'Library Construction', workCode: 'SAM-2024-002' },
        { date: '2024-01-25', material: 'Bricks', quantity: 500, unit: 'pieces', purpose: 'Library Construction', workCode: 'SAM-2024-002' }
    ];
    
    const tbody = document.getElementById('consumptionHistoryBody');
    
    if (consumptionHistory.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No consumption records</td></tr>';
        return;
    }
    
    tbody.innerHTML = consumptionHistory.map(c => `
        <tr>
            <td>${formatDate(c.date)}</td>
            <td>${c.material}</td>
            <td>${c.quantity}</td>
            <td>${c.unit}</td>
            <td>${c.purpose}</td>
            <td>${c.workCode}</td>
        </tr>
    `).join('');
}

function initCharts() {
    // Consumption History Chart
    const ctx = document.getElementById('consumptionHistoryChart').getContext('2d');
    
    // Aggregate consumption by material
    const materialConsumption = {};
    consumptionHistory.forEach(c => {
        if (!materialConsumption[c.material]) {
            materialConsumption[c.material] = 0;
        }
        materialConsumption[c.material] += c.quantity;
    });
    
    consumptionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(materialConsumption),
            datasets: [{
                label: 'Quantity Consumed',
                data: Object.values(materialConsumption),
                backgroundColor: '#667eea',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
}

function setupSearch() {
    const searchInput = document.getElementById('searchMaterial');
    if (searchInput) {
        searchInput.addEventListener('keyup', function() {
            const searchTerm = this.value.toLowerCase();
            const filtered = materials.filter(m => 
                m.name.toLowerCase().includes(searchTerm) || 
                m.category.toLowerCase().includes(searchTerm)
            );
            renderFilteredTable(filtered);
        });
    }
}

function renderFilteredTable(filtered) {
    const tbody = document.getElementById('materialsTableBody');
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No materials found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(m => `
        <tr>
            <td><strong>${m.name}</strong></td>
            <td>${m.category}</td>
            <td>${m.stock} ${m.unit}</td>
            <td>${m.unit}</td>
            <td>${m.minLevel} ${m.unit}</td>
            <td>${getStatusBadge(m.stock, m.minLevel)}</td>
            <td>₹${formatNumber(m.price)}</td>
            <td>₹${formatNumber(m.value)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="openUpdateStockModal(${m.id})">
                    <i class="fas fa-exchange-alt"></i>
                </button>
                <button class="btn btn-sm btn-outline-secondary ms-1" onclick="editMaterial(${m.id})">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function addMaterial() {
    const name = document.getElementById('materialName').value;
    const category = document.getElementById('materialCategory').value;
    const unit = document.getElementById('materialUnit').value;
    const stock = parseFloat(document.getElementById('materialStock').value) || 0;
    const minLevel = parseFloat(document.getElementById('materialMinLevel').value) || 0;
    const price = parseFloat(document.getElementById('materialPrice').value) || 0;
    const description = document.getElementById('materialDescription').value;
    
    if (!name || !category || !unit) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    const newMaterial = {
        id: Date.now(),
        name,
        category,
        unit,
        stock,
        minLevel,
        price,
        value: stock * price,
        description,
        status: stock <= minLevel ? (stock <= 0 ? 'critical' : 'low') : 'normal'
    };
    
    materials.push(newMaterial);
    
    updateStats();
    renderMaterialsTable();
    renderLowStockAlerts();
    
    showToast('Material added successfully', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('addMaterialModal'));
    modal.hide();
    document.getElementById('addMaterialForm').reset();
}

function openUpdateStockModal(materialId) {
    const material = materials.find(m => m.id === materialId);
    if (!material) return;
    
    document.getElementById('updateMaterialId').value = material.id;
    document.getElementById('updateMaterialName').value = material.name;
    document.getElementById('currentStock').value = material.stock + ' ' + material.unit;
    document.getElementById('stockQuantity').value = '';
    document.getElementById('stockSource').value = '';
    document.getElementById('stockRemarks').value = '';
    
    // Load works for purpose dropdown
    const works = getActiveWorks();
    const purposeSelect = document.getElementById('stockPurpose');
    purposeSelect.innerHTML = '<option value="">Select Work</option>' + 
        works.map(w => `<option value="${w.id}">${w.code} - ${w.title}</option>`).join('');
    
    toggleTransactionFields();
    
    const modal = new bootstrap.Modal(document.getElementById('updateStockModal'));
    modal.show();
}

function toggleTransactionFields() {
    const transactionType = document.getElementById('transactionType').value;
    const purposeField = document.getElementById('purposeField');
    const supplierField = document.getElementById('supplierField');
    
    if (transactionType === 'out') {
        purposeField.style.display = 'block';
        supplierField.style.display = 'none';
    } else {
        purposeField.style.display = 'none';
        supplierField.style.display = 'block';
    }
}

function updateStock() {
    const materialId = parseInt(document.getElementById('updateMaterialId').value);
    const transactionType = document.getElementById('transactionType').value;
    const quantity = parseFloat(document.getElementById('stockQuantity').value);
    const source = document.getElementById('stockSource').value;
    const purpose = document.getElementById('stockPurpose').value;
    const remarks = document.getElementById('stockRemarks').value;
    
    if (!quantity || quantity <= 0) {
        showToast('Please enter a valid quantity', 'error');
        return;
    }
    
    const material = materials.find(m => m.id === materialId);
    if (!material) return;
    
    if (transactionType === 'out') {
        if (quantity > material.stock) {
            showToast(`Insufficient stock! Available: ${material.stock} ${material.unit}`, 'error');
            return;
        }
        material.stock -= quantity;
        
        // Add to consumption history
        const work = getActiveWorks().find(w => w.id == purpose);
        consumptionHistory.unshift({
            date: new Date().toISOString().slice(0, 10),
            material: material.name,
            quantity: quantity,
            unit: material.unit,
            purpose: work ? work.title : 'General Use',
            workCode: work ? work.code : 'N/A',
            remarks: remarks
        });
    } else {
        material.stock += quantity;
    }
    
    material.value = material.stock * material.price;
    material.status = material.stock <= material.minLevel ? (material.stock <= 0 ? 'critical' : 'low') : 'normal';
    
    updateStats();
    renderMaterialsTable();
    renderLowStockAlerts();
    loadConsumptionHistory();
    initCharts();
    
    showToast(`Stock updated successfully`, 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('updateStockModal'));
    modal.hide();
}

function editMaterial(materialId) {
    const material = materials.find(m => m.id === materialId);
    if (!material) return;
    
    document.getElementById('editMaterialId').value = material.id;
    document.getElementById('editMaterialName').value = material.name;
    document.getElementById('editMaterialCategory').value = material.category;
    document.getElementById('editMaterialUnit').value = material.unit;
    document.getElementById('editMaterialMinLevel').value = material.minLevel;
    document.getElementById('editMaterialPrice').value = material.price;
    document.getElementById('editMaterialDescription').value = material.description || '';
    
    const modal = new bootstrap.Modal(document.getElementById('editMaterialModal'));
    modal.show();
}

function saveMaterialEdit() {
    const id = parseInt(document.getElementById('editMaterialId').value);
    const material = materials.find(m => m.id === id);
    if (!material) return;
    
    material.name = document.getElementById('editMaterialName').value;
    material.category = document.getElementById('editMaterialCategory').value;
    material.unit = document.getElementById('editMaterialUnit').value;
    material.minLevel = parseFloat(document.getElementById('editMaterialMinLevel').value);
    material.price = parseFloat(document.getElementById('editMaterialPrice').value);
    material.description = document.getElementById('editMaterialDescription').value;
    material.value = material.stock * material.price;
    
    updateStats();
    renderMaterialsTable();
    renderLowStockAlerts();
    
    showToast('Material updated successfully', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('editMaterialModal'));
    modal.hide();
}

function alertHeadMaster(materialName) {
    showToast(`Alert sent to Head Master about ${materialName} shortage`, 'success');
}

function getActiveWorks() {
    return [
        { id: 1, code: 'SAM-2024-001', title: 'Classroom Repair' },
        { id: 2, code: 'SAM-2024-002', title: 'Library Construction' },
        { id: 3, code: 'SAM-2024-003', title: 'Toilet Renovation' }
    ];
}

function formatNumber(num) {
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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