// Authentication Module - Updated with all roles
const users = {
    admin: {
        mobile: '9876543210',
        password: 'admin123',
        role: 'admin',
        name: 'Rajesh Kumar',
        redirect: 'admin/dashboard.html'
    },
    sachiv: {
        mobile: '9876543211',
        password: 'sachiv123',
        role: 'sachiv',
        name: 'Amit Sharma',
        taluka: 'Pune Taluka',
        redirect: 'sachiv/dashboard.html'
    },
    headmaster: {
        mobile: '9876543212',
        password: 'hm123',
        role: 'headmaster',
        name: 'Suresh Patil',
        school: 'ZP School Pune',
        redirect: 'headmaster/dashboard.html'
    },
    clerk: {
        mobile: '9876543213',
        password: 'clerk123',
        role: 'clerk',
        name: 'Ramesh Joshi',
        school: 'ZP School Pune',
        redirect: 'clerk/dashboard.html'
    }
};

// Store current user in session storage
function setCurrentUser(userData) {
    sessionStorage.setItem('currentUser', JSON.stringify(userData));
}

// Get current user from session storage
function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Check if user is authenticated
function checkAuth() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = '../index.html';
        return null;
    }
    return currentUser;
}

// Logout function
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '../index.html';
}

// Handle login
function handleLogin(event) {
    if (event) event.preventDefault();
    
    const mobileInput = document.getElementById('mobileNumber');
    const passwordInput = document.getElementById('password');
    
    const mobile = mobileInput ? mobileInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value.trim() : '';
    
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Mobile:', mobile);
    console.log('Password:', password);
    console.log('Available users:', Object.keys(users));
    
    if (!mobile || !password) {
        showToast('Please fill all fields', 'error');
        return false;
    }
    
    // Find user by matching mobile and password against all roles
    let user = null;
    let selectedRole = null;
    
    for (const [role, userData] of Object.entries(users)) {
        if (userData.mobile === mobile && userData.password === password) {
            user = userData;
            selectedRole = role;
            break;
        }
    }
    
    console.log('Login attempt - Mobile:', mobile, 'Password:', password);
    console.log('Matched user:', user);
    console.log('Detected role:', selectedRole);
    
    if (user && selectedRole) {
        const userData = {
            name: user.name,
            role: user.role,
            mobile: user.mobile,
            taluka: user.taluka || null,
            school: user.school || null
        };
        
        console.log('Login successful, userData:', userData);
        setCurrentUser(userData);
        showToast(`Welcome ${user.name}! Redirecting...`, 'success');
        
        setTimeout(() => {
            window.location.href = user.redirect;
        }, 1000);
        return true;
    } else {
        console.log('Login failed - no matching credentials found');
        showToast('Invalid mobile number or password. Please check and try again.', 'error');
        return false;
    }
}

// Toast notification function
function showToast(message, type) {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : type === 'success' ? 'success' : 'info'} border-0 show`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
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
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

// Initialize login form when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Toggle password visibility
    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            if (passwordInput) {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                this.querySelector('i').classList.toggle('fa-eye');
                this.querySelector('i').classList.toggle('fa-eye-slash');
            }
        });
    }
});