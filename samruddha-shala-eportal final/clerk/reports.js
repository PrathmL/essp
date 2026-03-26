// Clerk Reports JavaScript
let stockData = [];
let consumptionData = [];
let procurementData = [];
let valuationChart, consumptionChart;

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    await loadComponents();
    await loadData();
    await loadMaterialFilters();
    setupDateRangeListeners();
    await generateStockReport();
    await generateConsumptionReport();
    await generateValuationReport();
    await generateProcurementReport();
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
    stockData = getMockStockData();
    consumptionData = getMockConsumptionData();
    procurementData = getMockProcurementData();
}

function getMockStockData() {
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

function getMockConsumptionData() {
    return [
        { date: '2024-01-15', material: 'Cement', quantity: 50, unit: 'bags', work: 'Classroom Repair' },
        { date: '2024-01-18', material: 'Steel', quantity: 200, unit: 'kg', work: 'Classroom Repair' },
        { date: '2024-01-20', material: 'Paint', quantity: 30, unit: 'liters', work: 'Classroom Repair' },
        { date: '2024-01-22', material: 'Cement', quantity: 25, unit: 'bags', work: 'Library Construction' },
        { date: '2024-01-25', material: 'Bricks', quantity: 500, unit: 'pieces', work: 'Library Construction' },
        { date: '2024-01-28', material: 'Tiles', quantity: 20, unit: 'sq ft', work: 'Toilet Renovation' },
        { date: '2024-02-01', material: 'Pipes', quantity: 15, unit: 'meters', work: 'Toilet Renovation' },
        { date: '2024-02-05', material: 'Cement', quantity: 30, unit: 'bags', work: 'Toilet Renovation' }
    ];
}

function getMockProcurementData() {
    return [
        { date: '2024-01-10', material: 'Cement', quantity: 100, unit: 'bags', supplier: 'ACC Ltd', cost: 35000, orderNo: 'PO-001' },
        { date: '2024-01-12', material: 'Steel', quantity: 500, unit: 'kg', supplier: 'Tata Steel', cost: 30000, orderNo: 'PO-002' },
        { date: '2024-01-15', material: 'Paint', quantity: 50, unit: 'liters', supplier: 'Asian Paints', cost: 12500, orderNo: 'PO-003' },
        { date: '2024-01-20', material: 'Bricks', quantity: 1000, unit: 'pieces', supplier: 'Local Supplier', cost: 8000, orderNo: 'PO-004' },
        { date: '2024-02-01', material: 'Tiles', quantity: 100, unit: 'sq ft', supplier: 'Kajaria', cost: 4500, orderNo: 'PO-005' }
    ];
}

async function loadMaterialFilters() {
    const materials = stockData.map(m => ({ id: m.id, name: m.name }));
    const consumptionSelect = document.getElementById('consumptionMaterial');
    const procurementSelect = document.getElementById('procurementMaterial');
    
    const options = '<option value="all">All Materials</option>' + 
        materials.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    
    consumptionSelect.innerHTML = options;
    procurementSelect.innerHTML = options;
}

function setupDateRangeListeners() {
    const dateRange = document.getElementById('consumptionDateRange');
    dateRange.addEventListener('change', function() {
        const isCustom = this.value === 'custom';
        document.getElementById('consumptionFromDiv').style.display = isCustom ? 'block' : 'none';
        document.getElementById('consumptionToDiv').style.display = isCustom ? 'block' : 'none';
        if (!isCustom) generateConsumptionReport();
    });
    
    document.getElementById('consumptionFromDate').addEventListener('change', generateConsumptionReport);
    document.getElementById('consumptionToDate').addEventListener('change', generateConsumptionReport);
    
    // Set default dates
    const today = new Date();
    const monthAgo = new Date();
    monthAgo.setDate(today.getDate() - 30);
    document.getElementById('consumptionFromDate').value = monthAgo.toISOString().split('T')[0];
    document.getElementById('consumptionToDate').value = today.toISOString().split('T')[0];
}

function toggleConsumptionCustomDate() {
    // Handled in setupDateRangeListeners
}

async function generateStockReport() {
    const category = document.getElementById('stockCategory').value;
    const status = document.getElementById('stockStatus').value;
    const sortBy = document.getElementById('stockSort').value;
    
    let filteredData = [...stockData];
    
    if (category !== 'all') {
        filteredData = filteredData.filter(m => m.category === category);
    }
    
    if (status !== 'all') {
        filteredData = filteredData.filter(m => m.status === status);
    }
    
    if (sortBy === 'name') {
        filteredData.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'stock') {
        filteredData.sort((a, b) => a.stock - b.stock);
    } else if (sortBy === 'value') {
        filteredData.sort((a, b) => b.value - a.value);
    }
    
    const totalValue = filteredData.reduce((sum, m) => sum + m.value, 0);
    const totalItems = filteredData.length;
    const lowStockCount = filteredData.filter(m => m.status === 'low' || m.status === 'critical').length;
    
    const container = document.getElementById('stockReportContent');
    
    container.innerHTML = `
        <div class="row mb-4">
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${totalItems}</div>
                    <div class="kpi-label">Total Materials</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">₹${formatNumber(totalValue)}</div>
                    <div class="kpi-label">Total Stock Value</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="kpi-card">
                    <div class="kpi-value">${lowStockCount}</div>
                    <div class="kpi-label">Low/Critical Stock Items</div>
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <table class="table stock-table">
                <thead>
                    <tr>
                        <th>Material Name</th>
                        <th>Category</th>
                        <th>Current Stock</th>
                        <th>Unit</th>
                        <th>Min Level</th>
                        <th>Status</th>
                        <th>Unit Price</th>
                        <th>Total Value</th>
                    </thead>
                <tbody>
                    ${filteredData.map(m => `
                        <tr>
                            <td><strong>${m.name}</strong> \\
                            <td>${m.category} \\
                            <td>${m.stock} \\
                            <td>${m.unit} \\
                            <td>${m.minLevel} \\
                            <td><span class="status-badge status-${m.status}">${getStatusText(m.status)}</span> \\
                            <td>₹${formatNumber(m.price)} \\
                            <td>₹${formatNumber(m.value)} \\
                         \\
                    `).join('')}
                </tbody>
             \\
        </div>
    `;
}

async function generateConsumptionReport() {
    const dateRange = document.getElementById('consumptionDateRange').value;
    const materialId = document.getElementById('consumptionMaterial').value;
    
    let fromDate, toDate;
    if (dateRange === 'custom') {
        fromDate = document.getElementById('consumptionFromDate').value;
        toDate = document.getElementById('consumptionToDate').value;
    } else {
        const dates = getDateRange(dateRange);
        fromDate = dates.from;
        toDate = dates.to;
    }
    
    let filteredData = [...consumptionData];
    
    filteredData = filteredData.filter(c => {
        const date = new Date(c.date);
        return date >= new Date(fromDate) && date <= new Date(toDate);
    });
    
    if (materialId !== 'all') {
        const material = stockData.find(m => m.id == materialId);
        if (material) {
            filteredData = filteredData.filter(c => c.material === material.name);
        }
    }
    
    // Aggregate by material
    const consumptionByMaterial = {};
    filteredData.forEach(c => {
        if (!consumptionByMaterial[c.material]) {
            consumptionByMaterial[c.material] = { quantity: 0, unit: c.unit };
        }
        consumptionByMaterial[c.material].quantity += c.quantity;
    });
    
    const totalQuantity = filteredData.reduce((sum, c) => sum + c.quantity, 0);
    
    const container = document.getElementById('consumptionReportContent');
    
    container.innerHTML = `
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="kpi-card">
                    <div class="kpi-value">${totalQuantity}</div>
                    <div class="kpi-label">Total Units Consumed</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="kpi-card">
                    <div class="kpi-value">${filteredData.length}</div>
                    <div class="kpi-label">Total Consumption Records</div>
                </div>
            </div>
        </div>
        
        <div class="row mb-4">
            <div class="col-lg-6">
                <canvas id="consumptionChart" height="250"></canvas>
            </div>
            <div class="col-lg-6">
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr><th>Material</th><th>Quantity Consumed</th><th>Unit</th></thead>
                        <tbody>
                            ${Object.entries(consumptionByMaterial).map(([material, data]) => `
                                缘<td><strong>${material}</strong></td><td>${data.quantity}</td><td>${data.unit}</td></tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <h6>Detailed Consumption Log</h6>
            <table class="table">
                <thead><tr><th>Date</th><th>Material</th><th>Quantity</th><th>Unit</th><th>Work</th></tr></thead>
                <tbody>
                    ${filteredData.map(c => `
                        <tr><td>${formatDate(c.date)}</td><td>${c.material}</td><td>${c.quantity}</td><td>${c.unit}</td><td>${c.work}</td></tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Initialize chart
    const ctx = document.getElementById('consumptionChart')?.getContext('2d');
    if (ctx) {
        if (consumptionChart) consumptionChart.destroy();
        consumptionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(consumptionByMaterial),
                datasets: [{
                    label: 'Quantity Consumed',
                    data: Object.values(consumptionByMaterial).map(d => d.quantity),
                    backgroundColor: '#667eea',
                    borderRadius: 8
                }]
            },
            options: { responsive: true, maintainAspectRatio: true }
        });
    }
}

async function generateValuationReport() {
    const category = document.getElementById('valuationCategory').value;
    const groupBy = document.getElementById('valuationGroup').value;
    
    let filteredData = [...stockData];
    
    if (category !== 'all') {
        filteredData = filteredData.filter(m => m.category === category);
    }
    
    const totalValue = filteredData.reduce((sum, m) => sum + m.value, 0);
    
    let groupedData = [];
    if (groupBy === 'category') {
        const categories = {};
        filteredData.forEach(m => {
            if (!categories[m.category]) categories[m.category] = 0;
            categories[m.category] += m.value;
        });
        groupedData = Object.entries(categories).map(([name, value]) => ({ name, value }));
    } else {
        const statuses = { normal: 0, low: 0, critical: 0 };
        filteredData.forEach(m => {
            statuses[m.status] += m.value;
        });
        groupedData = Object.entries(statuses).map(([name, value]) => ({ name: getStatusText(name), value }));
    }
    
    const container = document.getElementById('valuationReportContent');
    
    container.innerHTML = `
        <div class="row mb-4">
            <div class="col-md-4">
                <div class="valuation-card">
                    <div class="valuation-value">₹${formatNumber(totalValue)}</div>
                    <div class="valuation-label">Total Inventory Value</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="valuation-card">
                    <div class="valuation-value">${filteredData.length}</div>
                    <div class="valuation-label">Total Items</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="valuation-card">
                    <div class="valuation-value">₹${formatNumber(totalValue / filteredData.length)}</div>
                    <div class="valuation-label">Average Value per Item</div>
                </div>
            </div>
        </div>
        
        <div class="row">
            <div class="col-lg-6">
                <canvas id="valuationChart" height="300"></canvas>
            </div>
            <div class="col-lg-6">
                <div class="table-container">
                    <table class="table">
                        <thead><tr><th>${groupBy === 'category' ? 'Category' : 'Status'}</th><th>Value (₹)</th><th>Percentage</th></tr></thead>
                        <tbody>
                            ${groupedData.map(g => `
                                <tr>
                                    <td><strong>${g.name}</strong></td>
                                    <td>₹${formatNumber(g.value)}</td>
                                    <td>${((g.value / totalValue) * 100).toFixed(1)}%</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    const ctx = document.getElementById('valuationChart')?.getContext('2d');
    if (ctx) {
        if (valuationChart) valuationChart.destroy();
        valuationChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: groupedData.map(g => g.name),
                datasets: [{ data: groupedData.map(g => g.value), backgroundColor: ['#667eea', '#48bb78', '#ed8936', '#f56565'] }]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
        });
    }
}

async function generateProcurementReport() {
    const dateRange = document.getElementById('procurementDateRange').value;
    const materialId = document.getElementById('procurementMaterial').value;
    const supplierFilter = document.getElementById('procurementSupplier').value.toLowerCase();
    
    let filteredData = [...procurementData];
    
    if (dateRange !== 'all') {
        const dates = getDateRange(dateRange);
        filteredData = filteredData.filter(p => {
            const date = new Date(p.date);
            return date >= new Date(dates.from) && date <= new Date(dates.to);
        });
    }
    
    if (materialId !== 'all') {
        const material = stockData.find(m => m.id == materialId);
        if (material) {
            filteredData = filteredData.filter(p => p.material === material.name);
        }
    }
    
    if (supplierFilter) {
        filteredData = filteredData.filter(p => p.supplier.toLowerCase().includes(supplierFilter));
    }
    
    const totalCost = filteredData.reduce((sum, p) => sum + p.cost, 0);
    const totalOrders = filteredData.length;
    
    const container = document.getElementById('procurementReportContent');
    
    container.innerHTML = `
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="kpi-card">
                    <div class="kpi-value">₹${formatNumber(totalCost)}</div>
                    <div class="kpi-label">Total Procurement Cost</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="kpi-card">
                    <div class="kpi-value">${totalOrders}</div>
                    <div class="kpi-label">Total Orders</div>
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <table class="table">
                <thead>
                    <tr><th>Date</th><th>Order No.</th><th>Material</th><th>Quantity</th><th>Unit</th><th>Supplier</th><th>Cost (₹)</th></tr>
                </thead>
                <tbody>
                    ${filteredData.map(p => `
                        <tr>
                            <td>${formatDate(p.date)}</td>
                            <td>${p.orderNo}</td>
                            <td><strong>${p.material}</strong></td>
                            <td>${p.quantity}</td>
                            <td>${p.unit}</td>
                            <td>${p.supplier}</td>
                            <td>₹${formatNumber(p.cost)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function generateReport() {
    showToast('Generating report...', 'info');
    setTimeout(() => showToast('Report generated successfully', 'success'), 1500);
}

function exportReport(reportType, format) {
    showToast(`Exporting ${reportType} report as ${format.toUpperCase()}...`, 'info');
    setTimeout(() => showToast(`Report exported successfully`, 'success'), 1500);
}

function printReport(reportType) {
    window.print();
}

function scheduleReport() {
    const modal = new bootstrap.Modal(document.getElementById('scheduleModal'));
    modal.show();
}

function confirmSchedule() {
    const reportType = document.getElementById('scheduleReportType').value;
    const frequency = document.getElementById('scheduleFrequency').value;
    const recipients = document.getElementById('scheduleRecipients').value;
    if (!recipients) { showToast('Please enter recipient emails', 'error'); return; }
    showToast(`Report scheduled successfully. ${reportType} will be sent ${frequency}`, 'success');
    bootstrap.Modal.getInstance(document.getElementById('scheduleModal')).hide();
}

function getDateRange(range) {
    const today = new Date();
    let from = new Date();
    if (range === 'month') from.setDate(today.getDate() - 30);
    else if (range === 'quarter') from.setMonth(today.getMonth() - 3);
    else if (range === 'year') from.setFullYear(today.getFullYear() - 1);
    return { from: from.toISOString().split('T')[0], to: today.toISOString().split('T')[0] };
}

function getStatusText(status) {
    const statusMap = { 'normal': 'Normal', 'low': 'Low Stock', 'critical': 'Out of Stock' };
    return statusMap[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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
    toast.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} me-2"></i>${message}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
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