// User Management JavaScript
let sachivTable, headmasterTable, clerkTable, talukaTable, schoolTable;

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Load components
    await loadComponents();
    
    // Load all data
    await loadAllData();
    
    // Setup user type change handler
    document.getElementById('userType').addEventListener('change', handleUserTypeChange);
    
    // Load taluka dropdowns
    loadTalukaDropdowns();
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

async function loadAllData() {
    loadSachivData();
    loadHeadmasterData();
    loadClerkData();
    loadTalukaData();
    loadSchoolData();
}

function loadSachivData() {
    const sachivData = getSachivList();
    const tbody = document.getElementById('sachivTableBody');
    
    if (sachivData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No Sachiv found</td></tr>';
        return;
    }
    
    tbody.innerHTML = sachivData.map(sachiv => `
        <tr>
            <td>${sachiv.id}</td>
            <td>${sachiv.name}</td>
            <td>${sachiv.mobile}</td>
            <td>${sachiv.email}</td>
            <td>${sachiv.talukaName || 'N/A'}</td>
            <td><span class="status-badge status-${sachiv.status}">${sachiv.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-sm btn-outline-primary" onclick="editUser(${sachiv.id}, 'sachiv')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="toggleUserStatus(${sachiv.id}, 'sachiv')">
                    <i class="fas ${sachiv.status === 'active' ? 'fa-ban' : 'fa-check-circle'}"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadHeadmasterData() {
    const hmData = getHeadmasterList();
    const tbody = document.getElementById('headmasterTableBody');
    
    if (hmData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No Head Masters found</td></tr>';
        return;
    }
    
    tbody.innerHTML = hmData.map(hm => `
        <tr>
            <td>${hm.id}</td>
            <td>${hm.name}</td>
            <td>${hm.mobile}</td>
            <td>${hm.email}</td>
            <td>${hm.schoolName || 'N/A'}</td>
            <td>${hm.talukaName || 'N/A'}</td>
            <td><span class="status-badge status-${hm.status}">${hm.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-sm btn-outline-primary" onclick="editUser(${hm.id}, 'headmaster')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="toggleUserStatus(${hm.id}, 'headmaster')">
                    <i class="fas ${hm.status === 'active' ? 'fa-ban' : 'fa-check-circle'}"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadClerkData() {
    const clerkData = getClerkList();
    const tbody = document.getElementById('clerkTableBody');
    
    if (clerkData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No Clerks found</td></tr>';
        return;
    }
    
    tbody.innerHTML = clerkData.map(clerk => `
        <tr>
            <td>${clerk.id}</td>
            <td>${clerk.name}</td>
            <td>${clerk.mobile}</td>
            <td>${clerk.email}</td>
            <td>${clerk.schoolName || 'N/A'}</td>
            <td>${clerk.talukaName || 'N/A'}</td>
            <td><span class="status-badge status-${clerk.status}">${clerk.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-sm btn-outline-primary" onclick="editUser(${clerk.id}, 'clerk')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="toggleUserStatus(${clerk.id}, 'clerk')">
                    <i class="fas ${clerk.status === 'active' ? 'fa-ban' : 'fa-check-circle'}"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadTalukaData() {
    const talukaData = getTalukaList();
    const tbody = document.getElementById('talukaTableBody');
    
    if (talukaData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No Talukas found</td></tr>';
        return;
    }
    
    tbody.innerHTML = talukaData.map(taluka => `
        <tr>
            <td>${taluka.id}</td>
            <td>${taluka.name}</td>
            <td>${taluka.code}</td>
            <td>${taluka.schools || 0}</td>
            <td><span class="status-badge status-${taluka.status}">${taluka.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-sm btn-outline-primary" onclick="editTaluka(${taluka.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTaluka(${taluka.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function loadSchoolData() {
    const schoolData = getSchoolList();
    const tbody = document.getElementById('schoolTableBody');
    
    if (schoolData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No Schools found</td></tr>';
        return;
    }
    
    tbody.innerHTML = schoolData.map(school => `
        <tr>
            <td>${school.id}</td>
            <td>${school.name}</td>
            <td>${school.code}</td>
            <td>${school.talukaName || 'N/A'}</td>
            <td>${school.headMaster || 'Not Assigned'}</td>
            <td>${school.clerk || 'Not Assigned'}</td>
            <td><span class="status-badge status-${school.status}">${school.status}</span></td>
            <td class="action-btns">
                <button class="btn btn-sm btn-outline-primary" onclick="editSchool(${school.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteSchool(${school.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function handleUserTypeChange() {
    const userType = document.getElementById('userType').value;
    const talukaDiv = document.getElementById('talukaSelectDiv');
    const schoolDiv = document.getElementById('schoolSelectDiv');
    
    if (userType === 'sachiv') {
        talukaDiv.style.display = 'block';
        schoolDiv.style.display = 'none';
        document.getElementById('userSchool').required = false;
        document.getElementById('userTaluka').required = true;
    } else if (userType === 'headmaster' || userType === 'clerk') {
        talukaDiv.style.display = 'block';
        schoolDiv.style.display = 'block';
        document.getElementById('userTaluka').required = true;
        document.getElementById('userSchool').required = true;
        
        // Load schools based on selected taluka
        document.getElementById('userTaluka').addEventListener('change', loadSchoolsByTaluka);
    } else {
        talukaDiv.style.display = 'none';
        schoolDiv.style.display = 'none';
    }
}

function loadTalukaDropdowns() {
    const talukas = getTalukaList();
    const talukaSelect = document.getElementById('userTaluka');
    const schoolTalukaSelect = document.getElementById('schoolTaluka');
    
    talukaSelect.innerHTML = '<option value="">Select Taluka</option>' + 
        talukas.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
    
    schoolTalukaSelect.innerHTML = '<option value="">Select Taluka</option>' + 
        talukas.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
}

function loadSchoolsByTaluka() {
    const talukaId = document.getElementById('userTaluka').value;
    const schools = getSchoolsByTalukaId(parseInt(talukaId));
    const schoolSelect = document.getElementById('userSchool');
    
    schoolSelect.innerHTML = '<option value="">Select School</option>' + 
        schools.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function addUser() {
    const userType = document.getElementById('userType').value;
    const name = document.getElementById('userName').value;
    const mobile = document.getElementById('userMobile').value;
    const email = document.getElementById('userEmail').value;
    const password = document.getElementById('userPassword').value;
    const talukaId = document.getElementById('userTaluka').value;
    const schoolId = document.getElementById('userSchool').value;
    
    if (!userType || !name || !mobile || !email || !password) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    if (userType === 'sachiv' && !talukaId) {
        showToast('Please select a taluka', 'error');
        return;
    }
    
    if ((userType === 'headmaster' || userType === 'clerk') && (!talukaId || !schoolId)) {
        showToast('Please select taluka and school', 'error');
        return;
    }
    
    // Add user logic here
    const newUser = {
        id: Date.now(),
        name,
        mobile,
        email,
        talukaId: parseInt(talukaId),
        schoolId: schoolId ? parseInt(schoolId) : null,
        status: 'active'
    };
    
    // Save to localStorage or mock data
    saveUser(newUser, userType);
    
    showToast(`${userType} added successfully!`, 'success');
    
    // Close modal and reset form
    const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
    modal.hide();
    document.getElementById('addUserForm').reset();
    
    // Reload data
    loadAllData();
}

function addTaluka() {
    const name = document.getElementById('talukaName').value;
    const code = document.getElementById('talukaCode').value;
    
    if (!name || !code) {
        showToast('Please fill all fields', 'error');
        return;
    }
    
    const newTaluka = {
        id: Date.now(),
        name,
        code,
        schools: 0,
        status: 'active'
    };
    
    saveTaluka(newTaluka);
    showToast('Taluka added successfully!', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('addTalukaModal'));
    modal.hide();
    document.getElementById('addTalukaForm').reset();
    
    loadTalukaData();
    loadTalukaDropdowns();
}

function addSchool() {
    const name = document.getElementById('schoolName').value;
    const code = document.getElementById('schoolCode').value;
    const talukaId = document.getElementById('schoolTaluka').value;
    const address = document.getElementById('schoolAddress').value;
    
    if (!name || !code || !talukaId) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    const newSchool = {
        id: Date.now(),
        name,
        code,
        talukaId: parseInt(talukaId),
        address,
        status: 'active'
    };
    
    saveSchool(newSchool);
    showToast('School added successfully!', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('addSchoolModal'));
    modal.hide();
    document.getElementById('addSchoolForm').reset();
    
    loadSchoolData();
}

function editUser(id, type) {
    let user;
    if (type === 'sachiv') user = getSachivById(id);
    else if (type === 'headmaster') user = getHeadmasterById(id);
    else user = getClerkById(id);
    
    if (user) {
        document.getElementById('editUserId').value = user.id;
        document.getElementById('editUserType').value = type;
        document.getElementById('editUserName').value = user.name;
        document.getElementById('editUserMobile').value = user.mobile;
        document.getElementById('editUserEmail').value = user.email;
        document.getElementById('editUserStatus').value = user.status;
        
        const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
        modal.show();
    }
}

function updateUser() {
    const id = parseInt(document.getElementById('editUserId').value);
    const type = document.getElementById('editUserType').value;
    const name = document.getElementById('editUserName').value;
    const mobile = document.getElementById('editUserMobile').value;
    const email = document.getElementById('editUserEmail').value;
    const status = document.getElementById('editUserStatus').value;
    
    const updatedUser = { id, name, mobile, email, status };
    
    updateUserData(updatedUser, type);
    showToast('User updated successfully!', 'success');
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
    modal.hide();
    
    loadAllData();
}

function toggleUserStatus(id, type) {
    let user;
    if (type === 'sachiv') user = getSachivById(id);
    else if (type === 'headmaster') user = getHeadmasterById(id);
    else user = getClerkById(id);
    
    if (user) {
        const newStatus = user.status === 'active' ? 'inactive' : 'active';
        updateUserStatus(id, type, newStatus);
        showToast(`User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`, 'success');
        loadAllData();
    }
}

// Helper functions to get data (mock)
function getSachivList() {
    return [
        { id: 1, name: 'Amit Sharma', mobile: '9876543211', email: 'amit@taluka.gov.in', talukaName: 'Pune Taluka', status: 'active' },
        { id: 2, name: 'Priya Mehta', mobile: '9876543214', email: 'priya@taluka.gov.in', talukaName: 'Mumbai Taluka', status: 'active' }
    ];
}

function getHeadmasterList() {
    return [
        { id: 3, name: 'Suresh Patil', mobile: '9876543212', email: 'suresh@school.edu', schoolName: 'ZP School Pune', talukaName: 'Pune Taluka', status: 'active' },
        { id: 4, name: 'Anita Desai', mobile: '9876543215', email: 'anita@school.edu', schoolName: 'Municipal School', talukaName: 'Mumbai Taluka', status: 'active' }
    ];
}

function getClerkList() {
    return [
        { id: 5, name: 'Ramesh Joshi', mobile: '9876543213', email: 'ramesh@school.edu', schoolName: 'ZP School Pune', talukaName: 'Pune Taluka', status: 'active' },
        { id: 6, name: 'Rajesh More', mobile: '9876543216', email: 'rajesh@school.edu', schoolName: 'Municipal School', talukaName: 'Mumbai Taluka', status: 'active' }
    ];
}

function getTalukaList() {
    return [
        { id: 1, name: 'Pune Taluka', code: 'PUN001', schools: 25, status: 'active' },
        { id: 2, name: 'Mumbai Taluka', code: 'MUM001', schools: 30, status: 'active' },
        { id: 3, name: 'Nagpur Taluka', code: 'NAG001', schools: 20, status: 'active' }
    ];
}

function getSchoolList() {
    return [
        { id: 1, name: 'ZP School Pune', code: 'ZPP001', talukaName: 'Pune Taluka', headMaster: 'Suresh Patil', clerk: 'Ramesh Joshi', status: 'active' },
        { id: 2, name: 'Municipal School Mumbai', code: 'MSM001', talukaName: 'Mumbai Taluka', headMaster: 'Anita Desai', clerk: 'Rajesh More', status: 'active' }
    ];
}

function getSchoolsByTalukaId(talukaId) {
    return [
        { id: 1, name: 'ZP School Pune' },
        { id: 2, name: 'Girls High School Pune' }
    ];
}

function getSachivById(id) {
    return { id: 1, name: 'Amit Sharma', mobile: '9876543211', email: 'amit@taluka.gov.in', status: 'active' };
}

function getHeadmasterById(id) {
    return { id: 3, name: 'Suresh Patil', mobile: '9876543212', email: 'suresh@school.edu', status: 'active' };
}

function getClerkById(id) {
    return { id: 5, name: 'Ramesh Joshi', mobile: '9876543213', email: 'ramesh@school.edu', status: 'active' };
}

function saveUser(user, type) {
    console.log('Saving user:', user, type);
    // In real app, save to API/localStorage
}

function saveTaluka(taluka) {
    console.log('Saving taluka:', taluka);
}

function saveSchool(school) {
    console.log('Saving school:', school);
}

function updateUserData(user, type) {
    console.log('Updating user:', user, type);
}

function updateUserStatus(id, type, status) {
    console.log('Updating status:', id, type, status);
}

function editTaluka(id) {
    showToast('Edit functionality coming soon', 'info');
}

function deleteTaluka(id) {
    if (confirm('Are you sure you want to delete this taluka?')) {
        showToast('Taluka deleted successfully!', 'success');
        loadTalukaData();
    }
}

function editSchool(id) {
    showToast('Edit functionality coming soon', 'info');
}

function deleteSchool(id) {
    if (confirm('Are you sure you want to delete this school?')) {
        showToast('School deleted successfully!', 'success');
        loadSchoolData();
    }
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