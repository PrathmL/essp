// Component Loader - Updated for all roles
async function loadComponent(componentName, targetElementId) {
    try {
        const response = await fetch(`../common/components/${componentName}.html`);
        if (!response.ok) {
            throw new Error(`Failed to load ${componentName}: ${response.statusText}`);
        }
        const html = await response.text();
        const targetElement = document.getElementById(targetElementId);
        if (!targetElement) {
            console.warn(`Target element with ID '${targetElementId}' not found`);
            return;
        }
        targetElement.innerHTML = html;
        
        // After loading navbar, update user info
        if (componentName === 'navbar') {
            updateNavbarUserInfo();
        }
        
        // After loading sidebar, set active menu and user profile
        if (componentName === 'sidebar') {
            updateSidebarUserProfile();
            setActiveMenu();
        }
    } catch (error) {
        console.error(`Error loading ${componentName}:`, error);
        // Display error message in target element
        const targetElement = document.getElementById(targetElementId);
        if (targetElement) {
            targetElement.innerHTML = `<div class="alert alert-danger">Error loading ${componentName}</div>`;
        }
    }
}

function updateNavbarUserInfo() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const userNameElement = document.getElementById('userName');
    const userRoleElement = document.getElementById('userRole');
    const userAvatar = document.querySelector('.user-avatar');
    
    if (userNameElement) {
        userNameElement.textContent = currentUser.name;
    }
    
    if (userRoleElement) {
        let roleText = '';
        switch(currentUser.role) {
            case 'admin': roleText = 'District Admin'; break;
            case 'sachiv': roleText = 'Taluka Sachiv'; break;
            case 'headmaster': roleText = 'Head Master'; break;
            case 'clerk': roleText = 'Clerk'; break;
            default: roleText = 'User';
        }
        userRoleElement.textContent = roleText;
    }
    
    if (userAvatar) {
        const initial = currentUser.name.charAt(0);
        userAvatar.innerHTML = `<span>${initial}</span>`;
    }
}

function updateSidebarUserProfile() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const userNameElement = document.getElementById('sidebarUserName');
    const userRoleElement = document.getElementById('sidebarUserRole');
    const userAvatar = document.getElementById('sidebarUserAvatar');
    
    if (userNameElement) {
        userNameElement.textContent = currentUser.name;
    }
    
    if (userRoleElement) {
        let roleText = '';
        switch(currentUser.role) {
            case 'admin': roleText = 'District Admin'; break;
            case 'sachiv': roleText = `Sachiv - ${currentUser.taluka || 'Taluka'}`; break;
            case 'headmaster': roleText = `Head Master - ${currentUser.school || 'School'}`; break;
            case 'clerk': roleText = `Clerk - ${currentUser.school || 'School'}`; break;
            default: roleText = 'User';
        }
        userRoleElement.textContent = roleText;
    }
    
    if (userAvatar) {
        userAvatar.innerHTML = `<i class="fas fa-user-circle"></i>`;
    }
}

function setActiveMenu() {
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop();
    
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.closest('li').classList.add('active');
        } else {
            link.closest('li').classList.remove('active');
        }
    });
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('show');
    }
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '../index.html';
}

function getCurrentUser() {
    try {
        const user = sessionStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    } catch (error) {
        console.error('Error parsing currentUser from sessionStorage:', error);
        return null;
    }
}

function checkAuth() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        console.warn('No current user found. Redirecting to login.');
        window.location.href = '../index.html';
        return null;
    }
    return currentUser;
}