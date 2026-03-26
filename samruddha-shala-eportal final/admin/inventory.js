// Inventory Overview JavaScript
let categoryChart, statusChart, consumptionChart, monthlyTrendChart;
let allInventoryData = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadInventoryData();
    await loadSchoolDropdown();
    initCharts();
    updateStats();
    renderMaterialsTable();
    renderLowStockAlerts();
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

async function loadInventoryData() {
    // Mock data - in real app, fetch from API
    allInventoryData = getMockInventoryData();
}

function getMockInventoryData() {
    return {
        schools: [
            {
                id: 1,
                name: 'ZP School Pune',
                taluka: 'Pune Taluka',
                inventory: [
                    { id: 1, name: 'Cement', category: 'Construction', unit: 'bags', stock: 150, minLevel: 50, price: 350, value: 52500 },
                    { id: 2, name: 'Steel', category: 'Construction', unit: 'kg', stock: 500, minLevel: 200, price: 60, value: 30000 },
                    { id: 3, name: 'Paint', category: 'Paint', unit: 'liters', stock: 80, minLevel: 40, price: 250, value: 20000 },
                    { id: 4, name: 'Bricks', category: 'Construction', unit: 'pieces', stock: 2000, minLevel: 500, price: 8, value: 16000 },
                    { id: 5, name: 'Tiles', category: 'Finishing', unit: 'sq ft', stock: 300, minLevel: 100, price: 45, value: 13500 },
                    { id: 6, name: 'Electrical Wire', category: 'Electrical', unit: 'meters', stock: 200, minLevel: 50, price: 25, value: 5000 }
                ]
            },
            {
                id: 2,
                name: 'Municipal School Mumbai',
                taluka: 'Mumbai Taluka',
                inventory: [
                    { id: 1, name: 'Cement', category: 'Construction', unit: 'bags', stock: 200, minLevel: 50, price: 350, value: 70000 },
                    { id: 2, name: 'Steel', category: 'Construction', unit: 'kg', stock: 800, minLevel: 200, price: 60, value: 48000 },
                    { id: 3, name: 'Paint', category: 'Paint', unit: 'liters', stock: 120, minLevel: 40, price: 250, value: 30000 },
                    { id: 7, name: 'Pipes', category: 'Plumbing', unit: 'meters', stock: 150, minLevel: 50, price: 80, value: 12000 },
                    { id: 8, name: 'Sanitary Ware', category: 'Plumbing', unit: 'sets', stock: 10, minLevel: 5, price: 2000, value: 20000 }
                ]
            },
            {
                id: 3,
                name: 'Girls High School Nagpur',
                taluka: 'Nagpur Taluka',
                inventory: [
                    { id: 1, name: 'Cement', category: 'Construction', unit: 'bags', stock: 80, minLevel: 50, price: 350, value: 28000 },
                    { id: 3, name: 'Paint', category: 'Paint', unit: 'liters', stock: 30, minLevel: 40, price: 250, value: 7500 },
                    { id: 9, name: 'Wood', category: 'Furniture', unit: 'cft', stock: 100, minLevel: 50, price: 600, value: 60000 }
                ]
            },
            {
                id: 4,
                name: 'Primary School Nashik',
                taluka: 'Nashik Taluka',
                inventory: [
                    { id: 1, name: 'Cement', category: 'Construction', unit: 'bags', stock: 45, minLevel: 50, price: 350, value: 15750 },
                    { id: 2, name: 'Steel', category: 'Construction', unit: 'kg', stock: 150, minLevel: 200, price: 60, value: 9000 },
                    { id: 4, name: 'Bricks', category: 'Construction', unit: 'pieces', stock: 400, minLevel: 500, price: 8, value: 3200 },
                    { id: 6, name: 'Electrical Wire', category: 'Electrical', unit: 'meters', stock: 30, minLevel: 50, price: 25, value: 750 }
                ]
            }
        ],
        consumptionData: [
            { month: 'Jan', cement: 120, steel: 300, paint: 50, bricks: 800 },
            { month: 'Feb', cement: 150, steel: 400, paint: 60, bricks: 1000 },
            { month: 'Mar', cement: 180, steel: 500, paint: 70, bricks: 1200 },
            { month: 'Apr', cement: 200, steel: 600, paint: 80, bricks: 1500 },
            { month: 'May', cement: 220, steel: 700, paint: 90, bricks: 1800 },
            { month: 'Jun', cement: 250, steel: 800, paint: 100, bricks: 2000 }
        ]
    };
}

function updateStats() {
    let totalMaterials = 0;
    let totalValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            totalMaterials++;
            totalValue += item.value;
            if (item.stock <= 0) {
                outOfStockCount++;
            } else if (item.stock <= item.minLevel) {
                lowStockCount++;
            }
        });
    });
    
    document.getElementById('totalMaterials').textContent = totalMaterials;
    document.getElementById('totalValue').textContent = '₹' + formatNumber(totalValue);
    document.getElementById('lowStockItems').textContent = lowStockCount;
    document.getElementById('outOfStockItems').textContent = outOfStockCount;
}

function initCharts() {
    // Category Chart
    const categories = {};
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            if (!categories[item.category]) {
                categories[item.category] = 0;
            }
            categories[item.category] += item.value;
        });
    });
    
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(categoryCtx, {
        type: 'bar',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                label: 'Inventory Value (₹)',
                data: Object.values(categories),
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: '#667eea',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + formatNumber(value);
                        }
                    }
                }
            }
        }
    });
    
    // Status Chart
    let healthyStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            if (item.stock <= 0) {
                outOfStock++;
            } else if (item.stock <= item.minLevel) {
                lowStock++;
            } else {
                healthyStock++;
            }
        });
    });
    
    const statusCtx = document.getElementById('statusChart').getContext('2d');
    statusChart = new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: ['Healthy Stock', 'Low Stock', 'Out of Stock'],
            datasets: [{
                data: [healthyStock, lowStock, outOfStock],
                backgroundColor: ['#48bb78', '#ed8936', '#f56565'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
    
    // Consumption Chart
    const topMaterials = getTopConsumedMaterials();
    const consumptionCtx = document.getElementById('consumptionChart').getContext('2d');
    consumptionChart = new Chart(consumptionCtx, {
        type: 'bar',
        data: {
            labels: topMaterials.map(m => m.name),
            datasets: [{
                label: 'Quantity Consumed (Last 6 months)',
                data: topMaterials.map(m => m.consumption),
                backgroundColor: 'rgba(72, 187, 120, 0.7)',
                borderColor: '#48bb78',
                borderWidth: 1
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
    
    // Monthly Trend Chart
    initMonthlyTrendChart();
}

function getTopConsumedMaterials() {
    // Mock data for top consumed materials
    return [
        { name: 'Cement', consumption: 920 },
        { name: 'Steel', consumption: 2800 },
        { name: 'Bricks', consumption: 8300 },
        { name: 'Paint', consumption: 450 },
        { name: 'Tiles', consumption: 1200 }
    ];
}

function initMonthlyTrendChart() {
    const trendCtx = document.getElementById('monthlyTrendChart').getContext('2d');
    monthlyTrendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: allInventoryData.consumptionData.map(d => d.month),
            datasets: [
                {
                    label: 'Cement',
                    data: allInventoryData.consumptionData.map(d => d.cement),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Steel',
                    data: allInventoryData.consumptionData.map(d => d.steel),
                    borderColor: '#48bb78',
                    backgroundColor: 'rgba(72, 187, 120, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Paint',
                    data: allInventoryData.consumptionData.map(d => d.paint),
                    borderColor: '#ed8936',
                    backgroundColor: 'rgba(237, 137, 54, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
    
    // Populate material select for trend filter
    const materialSelect = document.getElementById('trendMaterialSelect');
    const materials = ['Cement', 'Steel', 'Paint', 'Bricks'];
    materialSelect.innerHTML = '<option value="all">All Materials</option>' + 
        materials.map(m => `<option value="${m.toLowerCase()}">${m}</option>`).join('');
}

function updateTrendChart() {
    const selectedMaterial = document.getElementById('trendMaterialSelect').value;
    
    if (selectedMaterial === 'all') {
        monthlyTrendChart.data.datasets = [
            {
                label: 'Cement',
                data: allInventoryData.consumptionData.map(d => d.cement),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Steel',
                data: allInventoryData.consumptionData.map(d => d.steel),
                borderColor: '#48bb78',
                backgroundColor: 'rgba(72, 187, 120, 0.1)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Paint',
                data: allInventoryData.consumptionData.map(d => d.paint),
                borderColor: '#ed8936',
                backgroundColor: 'rgba(237, 137, 54, 0.1)',
                tension: 0.4,
                fill: true
            }
        ];
    } else {
        const dataMap = {
            cement: allInventoryData.consumptionData.map(d => d.cement),
            steel: allInventoryData.consumptionData.map(d => d.steel),
            paint: allInventoryData.consumptionData.map(d => d.paint),
            bricks: allInventoryData.consumptionData.map(d => d.bricks)
        };
        
        monthlyTrendChart.data.datasets = [{
            label: selectedMaterial.charAt(0).toUpperCase() + selectedMaterial.slice(1),
            data: dataMap[selectedMaterial],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
        }];
    }
    
    monthlyTrendChart.update();
}

async function loadSchoolDropdown() {
    const schoolSelect = document.getElementById('schoolSelect');
    schoolSelect.innerHTML = '<option value="">Select a school...</option>' + 
        allInventoryData.schools.map(school => 
            `<option value="${school.id}">${school.name} (${school.taluka})</option>`
        ).join('');
}

function loadSchoolInventory() {
    const schoolId = parseInt(document.getElementById('schoolSelect').value);
    if (!schoolId) {
        document.getElementById('schoolInventoryContent').innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-school fa-3x text-muted mb-3"></i>
                <p class="text-muted">Select a school to view its inventory</p>
            </div>
        `;
        return;
    }
    
    const school = allInventoryData.schools.find(s => s.id === schoolId);
    if (!school) return;
    
    const totalValue = school.inventory.reduce((sum, item) => sum + item.value, 0);
    
    document.getElementById('schoolInventoryContent').innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
                <h5 class="mb-0">${school.name}</h5>
                <small class="text-muted">${school.taluka}</small>
            </div>
            <div class="text-end">
                <div class="text-muted small">Total Inventory Value</div>
                <div class="h5 mb-0 text-primary">₹${formatNumber(totalValue)}</div>
            </div>
        </div>
        <div class="table-container">
            <table class="table school-inventory-table">
                <thead>
                    <tr>
                        <th>Material</th>
                        <th>Category</th>
                        <th>Stock</th>
                        <th>Unit</th>
                        <th>Min Level</th>
                        <th>Status</th>
                        <th>Unit Price</th>
                        <th>Total Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${school.inventory.map(item => `
                        <tr>
                            <td><strong>${item.name}</strong></td>
                            <td>${item.category}</td>
                            <td>${item.stock}</td>
                            <td>${item.unit}</td>
                            <td>${item.minLevel}</td>
                            <td>${getStockStatusBadge(item.stock, item.minLevel)}</td>
                            <td>₹${formatNumber(item.price)}</td>
                            <td>₹${formatNumber(item.value)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        <div class="mt-3 text-end">
            <button class="btn btn-sm btn-outline-primary" onclick="viewSchoolDetails(${school.id})">
                <i class="fas fa-chart-line me-1"></i>View Detailed Report
            </button>
        </div>
    `;
}

function getStockStatusBadge(stock, minLevel) {
    if (stock <= 0) {
        return '<span class="badge badge-danger">Out of Stock</span>';
    } else if (stock <= minLevel) {
        return '<span class="badge badge-warning">Low Stock</span>';
    } else {
        return '<span class="badge badge-success">Healthy</span>';
    }
}

function renderMaterialsTable() {
    // Aggregate materials across all schools
    const materialMap = new Map();
    
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            if (!materialMap.has(item.id)) {
                materialMap.set(item.id, {
                    id: item.id,
                    name: item.name,
                    category: item.category,
                    unit: item.unit,
                    totalStock: 0,
                    totalValue: 0,
                    schoolsUsing: 0,
                    prices: []
                });
            }
            const mat = materialMap.get(item.id);
            mat.totalStock += item.stock;
            mat.totalValue += item.value;
            mat.schoolsUsing++;
            mat.prices.push(item.price);
        });
    });
    
    const materials = Array.from(materialMap.values()).map(mat => ({
        ...mat,
        avgPrice: mat.prices.reduce((a, b) => a + b, 0) / mat.prices.length
    }));
    
    const tbody = document.getElementById('materialsTableBody');
    
    if (materials.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No materials found</td></tr>';
        return;
    }
    
    tbody.innerHTML = materials.map(mat => `
        <tr onclick="viewMaterialDetails(${mat.id})" style="cursor: pointer;">
            <td><strong>${mat.name}</strong></td>
            <td>${mat.category}</td>
            <td>${mat.totalStock}</td>
            <td>${mat.unit}</td>
            <td>₹${formatNumber(mat.avgPrice)}</td>
            <td>₹${formatNumber(mat.totalValue)}</td>
            <td>${getStockStatusBadge(mat.totalStock, 100)}</td>
            <td>${mat.schoolsUsing}</td>
        </tr>
    `).join('');
}

function viewMaterialDetails(materialId) {
    // Find material details across all schools
    const schoolsWithMaterial = [];
    let materialInfo = null;
    
    allInventoryData.schools.forEach(school => {
        const item = school.inventory.find(i => i.id === materialId);
        if (item) {
            if (!materialInfo) {
                materialInfo = {
                    name: item.name,
                    category: item.category,
                    unit: item.unit
                };
            }
            schoolsWithMaterial.push({
                schoolName: school.name,
                taluka: school.taluka,
                stock: item.stock,
                minLevel: item.minLevel,
                price: item.price,
                value: item.value
            });
        }
    });
    
    if (!materialInfo) return;
    
    const totalStock = schoolsWithMaterial.reduce((sum, s) => sum + s.stock, 0);
    const totalValue = schoolsWithMaterial.reduce((sum, s) => sum + s.value, 0);
    
    const modalContent = document.getElementById('materialDetailsContent');
    modalContent.innerHTML = `
        <div class="material-info">
            <div class="row">
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Material Name:</div>
                        <div class="info-value"><strong>${materialInfo.name}</strong></div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Category:</div>
                        <div class="info-value">${materialInfo.category}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="info-row">
                        <div class="info-label">Unit:</div>
                        <div class="info-value">${materialInfo.unit}</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Total Stock:</div>
                        <div class="info-value">${totalStock} ${materialInfo.unit}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <h6 class="mb-3">School-wise Distribution</h6>
        <div class="school-list">
            ${schoolsWithMaterial.map(school => `
                <div class="school-item" onclick="viewSchoolInventory(${school.schoolName})">
                    <div class="school-name">${school.schoolName}</div>
                    <div class="school-stock">
                        Stock: ${school.stock} ${materialInfo.unit} | 
                        Min Level: ${school.minLevel} | 
                        Value: ₹${formatNumber(school.value)}
                        ${getStockStatusBadge(school.stock, school.minLevel)}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('materialDetailsModal'));
    modal.show();
}

function viewSchoolInventory(schoolName) {
    const school = allInventoryData.schools.find(s => s.name === schoolName);
    if (!school) return;
    
    const totalValue = school.inventory.reduce((sum, item) => sum + item.value, 0);
    
    const modalContent = document.getElementById('schoolInventoryModalContent');
    modalContent.innerHTML = `
        <h5 class="mb-3">${school.name}</h5>
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Material</th>
                        <th>Category</th>
                        <th>Stock</th>
                        <th>Unit</th>
                        <th>Min Level</th>
                        <th>Status</th>
                        <th>Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${school.inventory.map(item => `
                        <tr>
                            <td><strong>${item.name}</strong></td>
                            <td>${item.category}</td>
                            <td>${item.stock}</td>
                            <td>${item.unit}</td>
                            <td>${item.minLevel}</td>
                            <td>${getStockStatusBadge(item.stock, item.minLevel)}</td>
                            <td>₹${formatNumber(item.value)}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr class="table-light">
                        <td colspan="6" class="text-end"><strong>Total Value:</strong></td>
                        <td><strong>₹${formatNumber(totalValue)}</strong></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('schoolInventoryModal'));
    modal.show();
}

function viewSchoolDetails(schoolId) {
    const school = allInventoryData.schools.find(s => s.id === schoolId);
    if (!school) return;
    viewSchoolInventory(school.name);
}

function renderLowStockAlerts() {
    const lowStockItems = [];
    
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            if (item.stock <= item.minLevel && item.stock > 0) {
                lowStockItems.push({
                    school: school.name,
                    taluka: school.taluka,
                    material: item.name,
                    currentStock: item.stock,
                    minLevel: item.minLevel,
                    unit: item.unit,
                    shortage: item.minLevel - item.stock
                });
            } else if (item.stock <= 0) {
                lowStockItems.push({
                    school: school.name,
                    taluka: school.taluka,
                    material: item.name,
                    currentStock: 0,
                    minLevel: item.minLevel,
                    unit: item.unit,
                    shortage: item.minLevel,
                    critical: true
                });
            }
        });
    });
    
    const container = document.getElementById('lowStockAlertsContent');
    
    if (lowStockItems.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-check-circle fa-3x text-success mb-3"></i>
                <p class="text-muted">No low stock alerts at the moment</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = lowStockItems.map(item => `
        <div class="alert-item ${item.critical ? 'critical' : 'warning'}">
            <div class="alert-title">
                ${item.critical ? 
                    '<i class="fas fa-exclamation-circle text-danger me-2"></i>Out of Stock' : 
                    '<i class="fas fa-exclamation-triangle text-warning me-2"></i>Low Stock Alert'}
                - ${item.material}
            </div>
            <div class="alert-message">
                Current stock: ${item.currentStock} ${item.unit} | 
                Minimum required: ${item.minLevel} ${item.unit} | 
                Shortage: ${item.shortage} ${item.unit}
            </div>
            <div class="alert-school">
                <i class="fas fa-school me-1"></i>${item.school} (${item.taluka})
            </div>
            <div class="alert-actions">
                <button class="btn btn-sm btn-primary" onclick="notifyClerk('${item.school}', '${item.material}')">
                    <i class="fas fa-bell me-1"></i>Notify Clerk
                </button>
                <button class="btn btn-sm btn-outline-secondary" onclick="viewSchoolInventory('${item.school}')">
                    <i class="fas fa-eye me-1"></i>View School
                </button>
            </div>
        </div>
    `).join('');
}

function notifyClerk(schoolName, material) {
    showToast(`Notification sent to Clerk at ${schoolName} regarding ${material}`, 'success');
}

function refreshData() {
    showToast('Refreshing inventory data...', 'info');
    setTimeout(() => {
        updateStats();
        renderMaterialsTable();
        renderLowStockAlerts();
        initCharts();
        if (document.getElementById('schoolSelect').value) {
            loadSchoolInventory();
        }
        showToast('Data refreshed successfully', 'success');
    }, 500);
}

function exportInventory() {
    const csv = generateInventoryCSV();
    downloadCSV(csv, 'inventory-overview.csv');
    showToast('Export completed', 'success');
}

function generateInventoryCSV() {
    const headers = ['School', 'Taluka', 'Material', 'Category', 'Stock', 'Unit', 'Min Level', 'Status', 'Unit Price', 'Total Value'];
    const rows = [];
    
    allInventoryData.schools.forEach(school => {
        school.inventory.forEach(item => {
            let status = '';
            if (item.stock <= 0) status = 'Out of Stock';
            else if (item.stock <= item.minLevel) status = 'Low Stock';
            else status = 'Healthy';
            
            rows.push([
                school.name,
                school.taluka,
                item.name,
                item.category,
                item.stock,
                item.unit,
                item.minLevel,
                status,
                item.price,
                item.value
            ]);
        });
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

function formatNumber(num) {
    if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
    if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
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