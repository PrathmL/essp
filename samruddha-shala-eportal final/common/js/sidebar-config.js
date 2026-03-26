// Sidebar Configuration for Different Roles
const sidebarConfig = {
    admin: {
        menuItems: [
            { icon: 'fas fa-tachometer-alt', label: 'Dashboard', link: 'dashboard.html' },
            { icon: 'fas fa-users', label: 'User Management', link: 'users.html' },
            { icon: 'fas fa-clipboard-list', label: 'Work Requests', link: 'work-requests.html' },
            { icon: 'fas fa-plus-circle', label: 'Work Creation', link: 'work-creation.html' },
            { icon: 'fas fa-chart-line', label: 'Work Monitoring', link: 'work-monitoring.html' },
            { icon: 'fas fa-exclamation-triangle', label: 'Blocker Management', link: 'blocker-management.html' },
            { icon: 'fas fa-boxes', label: 'Inventory Overview', link: 'inventory.html' },
            { icon: 'fas fa-bell', label: 'Alerts', link: 'alerts.html' },
            { icon: 'fas fa-file-alt', label: 'Reports', link: 'reports.html' }
        ]
    },
    sachiv: {
        menuItems: [
            { icon: 'fas fa-tachometer-alt', label: 'Dashboard', link: 'dashboard.html' },
            { icon: 'fas fa-chart-line', label: 'Work Monitoring', link: 'work-monitoring.html' },
            { icon: 'fas fa-exclamation-triangle', label: 'Blocker Management', link: 'blocker-management.html' },
            { icon: 'fas fa-check-circle', label: 'Work Verification', link: 'work-verification.html' },
            { icon: 'fas fa-school', label: 'School Performance', link: 'school-performance.html' },
            { icon: 'fas fa-clipboard-list', label: 'Work Requests', link: 'work-requests.html' },
            { icon: 'fas fa-bell', label: 'Alerts', link: 'alerts.html' },
            { icon: 'fas fa-file-alt', label: 'Reports', link: 'reports.html' }
        ]
    },
    clerk: {
        menuItems: [
            { icon: 'fas fa-tachometer-alt', label: 'Dashboard', link: 'dashboard.html' },
            { icon: 'fas fa-boxes', label: 'Inventory Management', link: 'inventory.html' },
            { icon: 'fas fa-clipboard-list', label: 'Work Requests', link: 'work-requests.html' },
            { icon: 'fas fa-tools', label: 'Work Support', link: 'work-support.html' },
            { icon: 'fas fa-bell', label: 'Alerts', link: 'alerts.html' },
            { icon: 'fas fa-file-alt', label: 'Reports', link: 'reports.html' }
        ]
    },
    headmaster: {
        menuItems: [
            { icon: 'fas fa-tachometer-alt', label: 'Dashboard', link: 'dashboard.html' },
            { icon: 'fas fa-plus-circle', label: 'Work Requests', link: 'work-requests.html' },
            { icon: 'fas fa-tasks', label: 'Work Execution', link: 'work-execution.html' },
            { icon: 'fas fa-exclamation-triangle', label: 'Blocker Management', link: 'blocker-management.html' },
            { icon: 'fas fa-check-double', label: 'Work Completion', link: 'work-completion.html' },
            { icon: 'fas fa-bell', label: 'Alerts', link: 'alerts.html' },
            { icon: 'fas fa-file-alt', label: 'Reports', link: 'reports.html' }
        ]
    }
};

function getSidebarMenu(role) {
    return sidebarConfig[role] || sidebarConfig.admin;
}

function generateSidebarHTML(role) {
    const config = getSidebarMenu(role);
    let html = `
        <div class="sidebar">
            <div class="sidebar-header">
                <div class="logo">
                    <i class="fas fa-school"></i>
                    <h4>Samruddhi Shala</h4>
                </div>
                <div class="user-profile">
                    <div class="avatar" id="sidebarUserAvatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <h6 id="sidebarUserName">Loading...</h6>
                    <p id="sidebarUserRole">Loading...</p>
                </div>
            </div>
            <ul class="sidebar-menu">
    `;
    
    config.menuItems.forEach(item => {
        html += `
                <li>
                    <a href="${item.link}">
                        <i class="${item.icon}"></i>
                        <span>${item.label}</span>
                    </a>
                </li>
        `;
    });
    
    html += `
                <li>
                    <a href="#" onclick="logout()">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>Logout</span>
                    </a>
                </li>
            </ul>
        </div>
    `;
    
    return html;
}