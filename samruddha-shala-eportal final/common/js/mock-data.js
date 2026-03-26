// Mock Data for the entire application

// Talukas Data
const talukas = [
    { id: 1, name: 'Pune Taluka', code: 'PUN001', schools: 25, status: 'active' },
    { id: 2, name: 'Mumbai Taluka', code: 'MUM001', schools: 30, status: 'active' },
    { id: 3, name: 'Nagpur Taluka', code: 'NAG001', schools: 20, status: 'active' },
    { id: 4, name: 'Nashik Taluka', code: 'NAS001', schools: 22, status: 'active' }
];

// Schools Data
const schools = [
    { id: 1, name: 'ZP School Pune', code: 'ZPP001', talukaId: 1, address: 'Pune', hm: 'Suresh Patil', clerk: 'Ramesh Joshi' },
    { id: 2, name: 'Municipal School Mumbai', code: 'MSM001', talukaId: 2, address: 'Mumbai', hm: 'Anita Desai', clerk: 'Rajesh More' },
    { id: 3, name: 'Girls High School Nagpur', code: 'GHS001', talukaId: 3, address: 'Nagpur', hm: 'Priya Sharma', clerk: 'Vikas Thakur' },
    { id: 4, name: 'Primary School Nashik', code: 'PSN001', talukaId: 4, address: 'Nashik', hm: 'Sanjay Patil', clerk: 'Nitin Kale' }
];

// Users Data
const users = {
    admin: [
        { id: 1, name: 'Rajesh Kumar', mobile: '9876543210', email: 'admin@samruddha.gov.in', role: 'admin', status: 'active' }
    ],
    sachiv: [
        { id: 2, name: 'Amit Sharma', mobile: '9876543211', email: 'amit.s@taluka.gov.in', talukaId: 1, status: 'active' },
        { id: 3, name: 'Priya Mehta', mobile: '9876543214', email: 'priya.m@taluka.gov.in', talukaId: 2, status: 'active' }
    ],
    headmaster: [
        { id: 4, name: 'Suresh Patil', mobile: '9876543212', email: 'suresh.p@school.edu', schoolId: 1, status: 'active' },
        { id: 5, name: 'Anita Desai', mobile: '9876543215', email: 'anita.d@school.edu', schoolId: 2, status: 'active' }
    ],
    clerk: [
        { id: 6, name: 'Ramesh Joshi', mobile: '9876543213', email: 'ramesh.j@school.edu', schoolId: 1, status: 'active' },
        { id: 7, name: 'Rajesh More', mobile: '9876543216', email: 'rajesh.m@school.edu', schoolId: 2, status: 'active' }
    ]
};

// Work Requests Data
const workRequests = [
    {
        id: 'WR001',
        title: 'Classroom Repair',
        description: 'Need to repair 3 classrooms with damaged walls and flooring',
        type: 'Repair',
        priority: 'High',
        schoolId: 1,
        hmId: 4,
        clerkId: 6,
        photos: ['photo1.jpg', 'photo2.jpg'],
        status: 'pending_at_clerk',
        createdAt: '2024-01-10',
        quotation: null
    },
    {
        id: 'WR002',
        title: 'New Library Construction',
        description: 'Construction of new library building with capacity for 100 students',
        type: 'New Construction',
        priority: 'Medium',
        schoolId: 2,
        hmId: 5,
        clerkId: 7,
        photos: ['photo3.jpg'],
        status: 'pending_at_admin',
        createdAt: '2024-01-05',
        quotation: {
            materialCost: 500000,
            laborCost: 200000,
            additionalCost: 50000,
            total: 750000,
            materials: [
                { name: 'Cement', quantity: 500, unit: 'bags', cost: 250000 },
                { name: 'Steel', quantity: 2000, unit: 'kg', cost: 150000 }
            ]
        }
    }
];

// Works Data
const works = [
    {
        id: 'W001',
        code: 'SAM-2024-001',
        title: 'Classroom Repair - ZP School',
        description: 'Repair of 3 classrooms',
        schoolId: 1,
        talukaId: 1,
        status: 'in_progress',
        progress: 45,
        stages: [
            { name: 'Demolition', weightage: 10, completed: true },
            { name: 'Flooring', weightage: 30, completed: true },
            { name: 'Wall Repair', weightage: 30, completed: false },
            { name: 'Painting', weightage: 20, completed: false },
            { name: 'Finishing', weightage: 10, completed: false }
        ],
        fundAllocated: 500000,
        fundUtilized: 225000,
        startDate: '2024-01-15',
        lastUpdateDate: '2024-01-25'
    }
];

// Inventory Data
const inventory = [
    {
        id: 1,
        schoolId: 1,
        materials: [
            { id: 1, name: 'Cement', category: 'Construction', unit: 'bags', stock: 150, minLevel: 50, price: 350 },
            { id: 2, name: 'Steel', category: 'Construction', unit: 'kg', stock: 500, minLevel: 200, price: 60 },
            { id: 3, name: 'Paint', category: 'Paint', unit: 'liters', stock: 80, minLevel: 40, price: 250 },
            { id: 4, name: 'Bricks', category: 'Construction', unit: 'pieces', stock: 2000, minLevel: 500, price: 8 }
        ]
    },
    {
        id: 2,
        schoolId: 2,
        materials: [
            { id: 5, name: 'Cement', category: 'Construction', unit: 'bags', stock: 200, minLevel: 50, price: 350 },
            { id: 6, name: 'Steel', category: 'Construction', unit: 'kg', stock: 800, minLevel: 200, price: 60 }
        ]
    }
];

// Blockers Data
const blockers = [
    {
        id: 'B001',
        workId: 'W001',
        workCode: 'SAM-2024-001',
        schoolId: 1,
        title: 'Material Shortage',
        description: 'Cement supply delayed by 1 week',
        type: 'Material Shortage',
        priority: 'High',
        status: 'in_progress',
        reportedBy: 'headmaster',
        reportedById: 4,
        reportedDate: '2024-01-20',
        escalatedToAdmin: false,
        comments: [
            { user: 'Sachiv', message: 'Coordinating with supplier', date: '2024-01-22' }
        ]
    }
];

// Alerts Data
const alerts = [
    {
        id: 'A001',
        type: 'warning',
        title: 'No Update Warning',
        message: 'Work SAM-2024-001 has no update for 15 days',
        workId: 'W001',
        createdAt: '2024-01-28',
        status: 'active'
    },
    {
        id: 'A002',
        type: 'critical',
        title: 'Over Budget Alert',
        message: 'Work SAM-2024-001 has exceeded budget by 15%',
        workId: 'W001',
        createdAt: '2024-01-27',
        status: 'active'
    }
];

// Helper Functions
function getTalukaById(id) {
    return talukas.find(t => t.id === id);
}

function getSchoolById(id) {
    return schools.find(s => s.id === id);
}

function getUserById(id) {
    const allUsers = [...users.admin, ...users.sachiv, ...users.headmaster, ...users.clerk];
    return allUsers.find(u => u.id === id);
}

function getWorksBySchoolId(schoolId) {
    return works.filter(w => w.schoolId === schoolId);
}

function getInventoryBySchoolId(schoolId) {
    return inventory.find(i => i.schoolId === schoolId);
}

function getBlockersByWorkId(workId) {
    return blockers.filter(b => b.workId === workId);
}