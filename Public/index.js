// ==================== CONFIGURATION ====================
let currentUser = null;

// Mock data for users, tickets, and comments
let mockUsers = JSON.parse(localStorage.getItem('users')) || [
    { id: '1', name: 'bitGain Admin', role: 'admin',email:'superadmin@bitgaintech.com',password:'Admin@1234',phone:'7004308187' },

];

let tickets = JSON.parse(localStorage.getItem('tickets')) || [
    // { id: '1', title: 'Login Issue', description: 'Users cannot log in.', priority: 'high', status: 'open', assignedTo: '2', createdBy: '1', createdAt: new Date('2024-12-01') },
    // { id: '2', title: 'PDF Upload Bug', description: 'PDF files not uploading.', priority: 'medium', status: 'in-progress', assignedTo: '3', createdBy: '2', createdAt: new Date('2024-12-02') }
];

let comments = JSON.parse(localStorage.getItem('comments')) || [
    // { id: '1', ticketId: '1', message: 'Looking into this now', postedBy: '2', createdAt: new Date('2024-12-10') },
    // { id: '2', ticketId: '2', message: 'Working on the PDF library integration', postedBy: '3', createdAt: new Date('2024-12-11') }
];

let currentTicket = null;
function ensureAdminExists() {
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Array of default users to add
    const defaultUsers = [
        {
            id: '1',
            name: 'bitGain',
            fullName:'bitGain Admin',
            role: 'admin',
            email: 'superadmin@bitgaintech.com',
            password: 'Admin@1234',
            phone: '7004308187',
            address: 'Delhi'
        },
        {
            id: '2',
            name: 'Jay',
            fullName:'Jay Raj',
            role: 'admin',
            email: 'jayraj@bitgaintech.com',
            password: 'Admin@1234',
            phone: '7004308187',
            address: 'Dwarka Delhi'
        },
        {
            id: '3',
            name: 'Dimple',
            fullName:'Dimple Ray',
            role: 'user',
            email: 'dimple@bitgaintech.com',
            password: 'Password123',
            phone: '9876543210',
            address: 'Noida'
        }
    ];

    // Add each default user if they do not already exist
    defaultUsers.forEach(u => {
        if (!users.some(existing => existing.id === u.id)) {
            users.unshift(u); // insert at beginning
        }
    });

    // Save back to localStorage
    localStorage.setItem('users', JSON.stringify(users));

    // Update mockUsers for frontend usage
    mockUsers = users;
}

function loginByName(name, password) {
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const cleanName = name.trim().toLowerCase();
    const cleanPassword = password.trim();

    const user = users.find(u =>
        u.name.trim().toLowerCase() === cleanName &&
        u.password === cleanPassword
    );

    if (!user) {
        alert('Invalid name or password');
        return false;
    }

    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('currentUserId', user.id);

    window.location.href = 'index.html';
    return true;
}

function requireLogin() {
    const loggedIn = localStorage.getItem('loggedIn') === 'true';
    const userId = localStorage.getItem('currentUserId');

    if (!loggedIn || !userId) {
        window.location.href = 'login.html';
        return;
    }
    currentUser = mockUsers.find(u => u.id === userId);
    document.getElementById('currentUserName').innerText = currentUser.name;
    applyRoleRestrictions();
}

function logout() {
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('currentUserId');
    window.location.href = 'login.html';
}
const logoutTime = 10 * 60 * 1000;

function updateActivity() {
    localStorage.setItem('lastActivity', Date.now());
}
// --
const mobileToggle = document.getElementById("mobileMenuToggle");
const sidebarPanel = document.querySelector(".container-left");

mobileToggle?.addEventListener("click", () => {
    sidebarPanel.classList.toggle("open");
});
document.querySelectorAll(".sidebar-nav a").forEach(link => {
    link.addEventListener("click", () => {
        sidebarPanel.classList.remove("open");
    });
});

function checkActivity() {
    const lastActivity = localStorage.getItem('lastActivity');
    if (lastActivity && Date.now() - lastActivity > logoutTime) {
        logout();
    }
}

// Track activity
document.onmousemove = updateActivity;
document.onkeydown = updateActivity;
document.onclick = updateActivity;
document.onscroll = updateActivity;

// Check every minute
setInterval(checkActivity, 60000);

function applyRoleRestrictions() {
    if (currentUser.role !== 'admin') {
        if (document.getElementById('menuUsers')) document.getElementById('menuUsers').style.display = 'none';
        if (document.getElementById('menuRoles')) document.getElementById('menuRoles').style.display = 'none';
        if (document.getElementById('menuRoles')) document.getElementById('menuImports').style.display = 'none';
        if (document.getElementById('menuRoles')) document.getElementById('menuExports').style.display = 'none';
        document.getElementById('btnClear')?.toggleAttribute('hidden', currentUser.role !== 'admin');
        // Remove this line: if (document.getElementById('menuReports')) document.getElementById('menuReports').style.display = 'none';
    }
}

document.getElementById('logoutssn').addEventListener('click', () => {
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('currentUserId');
    window.location.href = 'index.html';
});

// ==================== HELPER FUNCTIONS ====================
function getUserName(userId) {
    const user = mockUsers.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
}
function getTicketExportData() {
    return getFilteredTickets().map(ticket => ({
        ID: ticket.id,
        Title: ticket.title,
        Description: ticket.description,
        Priority: ticket.priority,
        Status: ticket.status,
        CreatedBy: getUserName(ticket.createdBy),
        AssignedTo: getUserName(ticket.assignedTo),
        CreatedAt: formatDate(ticket.createdAt),
        Comments: comments.filter(c => c.ticketId === ticket.id).length
    }));
}
function showTicketDetail(ticketId) {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    document.getElementById('detailCreatedBy').textContent =
        getUserName(ticket.createdBy);
}
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const data = getTicketExportData();

    if (data.length === 0) {
        alert("No tickets to export");
        return;
    }

    doc.text("Dashboard Tickets", 14, 15);

    doc.autoTable({
        startY: 20,
        head: [Object.keys(data[0])],
        body: data.map(obj => Object.values(obj)),
        styles: { fontSize: 8 },
        theme: 'grid'
    });

    doc.save("dashboard_tickets.pdf");
}
function downloadExcel() {
    const data = getTicketExportData();

    if (data.length === 0) {
        alert("No tickets to export");
        return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Tickets");
    XLSX.writeFile(workbook, "dashboard_tickets.xlsx");
}

function getPriorityClass(priority) {
    return `badge-${priority}`;
}

function getStatusClass(status) {
    return `badge-${status}`;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString();
}

function getFilteredTickets() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;
    const priorityFilter = document.getElementById('filterPriority').value;

    return tickets.filter(ticket => {
        const matchesSearch = ticket.title.toLowerCase().includes(searchTerm) ||
            ticket.description.toLowerCase().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
    });
}

// ==================== RENDERING ====================
function renderTickets() {
    const listContainer = document.getElementById('ticketsList');
    if (!listContainer) return;  // Add this check to prevent errors on pages without #ticketsList

    const filteredTickets = getFilteredTickets();
    if (filteredTickets.length === 0) {
        listContainer.innerHTML = '<div class="detail-card"><p style="text-align:center;color:#6b7280;">No tickets found</p></div>';
        return;
    }

    listContainer.innerHTML = filteredTickets.map(ticket => `
        <div class="ticket-card" onclick="showTicketDetail('${ticket.id}')">
            <div class="ticket-header">
                <div style="flex: 1;">
                    <div class="ticket-title">${ticket.title}</div>
                    <div class="ticket-description">${ticket.description}</div>
                </div>
                <span class="badge ${getPriorityClass(ticket.priority)}">${ticket.priority}</span>
            </div>
            <div class="ticket-meta">
                <span class="badge ${getStatusClass(ticket.status)}">${ticket.status}</span>
                <span>👤 ${getUserName(ticket.assignedTo)}</span>
                <span>📅 ${formatDate(ticket.createdAt)}</span>
                <span>💬 ${comments.filter(c => c.ticketId === ticket.id).length}</span>
                <span>🧑 ${getUserName(ticket.createdBy)}</span>
            </div>
        </div>
    `).join('');
}

function renderComments() {
    const container = document.getElementById('commentsList');
    const ticketComments = comments.filter(c => c.ticketId === currentTicket.id);
    if (ticketComments.length === 0) {
        container.innerHTML = '<p style="color:#6b7280;">No comments yet</p>';
        return;
    }

    container.innerHTML = ticketComments.map(comment => `
        <div class="comment">
            <div class="comment-header">
                <span class="comment-author">${getUserName(comment.postedBy)}</span>
                <span class="comment-time">${formatDate(comment.createdAt)}</span>
            </div>
            <div>${comment.message}</div>
        </div>
    `).join('');
}

function populateAssigneeDropdown() {
    const select = document.getElementById('ticketAssignee');
    select.innerHTML = '<option value="">Unassigned</option>';
    mockUsers.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.name} (${user.role})`;
        select.appendChild(option);
    });
}

function updateDetailView() {
    document.getElementById('detailTitle').textContent = currentTicket.title;
    document.getElementById('detailDescription').textContent = currentTicket.description;
    document.getElementById('detailCreatedBy').textContent = getUserName(currentTicket.createdBy);
    document.getElementById('detailAssignedTo').textContent = getUserName(currentTicket.assignedTo) || 'Unassigned';
    document.getElementById('detailCreatedAt').textContent = formatDate(currentTicket.createdAt);

    const priorityBadge = document.getElementById('detailPriority');
    priorityBadge.className = `badge ${getPriorityClass(currentTicket.priority)}`;
    priorityBadge.textContent = currentTicket.priority;

    const statusBadge = document.getElementById('detailStatus');
    statusBadge.className = `badge ${getStatusClass(currentTicket.status)}`;
    statusBadge.textContent = currentTicket.status;

    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.status === currentTicket.status);
    });
}
// ==================USER MANAGEMENT=================
function renderUsers() {
    const container = document.getElementById('usersList');
    if (!container) return;

    container.innerHTML = mockUsers.map(user => `
        <div class="user-item" style="
            padding: 0.75rem;
            border-bottom: 1px solid #e5e7eb;
        ">
            <div id="user-text-${user.id}">
                <strong>${user.name}</strong> (${user.role})<br>
                ${user.fullName || ''}<br>
                📧 ${user.email}<br>
                📞 ${user.phone}<br>
                🏠 ${user.address}
            </div>

            <div class="user-actions mt-2">
                <button class="btn btn-secondary btn-sm"
                    onclick="editUser('${user.id}')">✏️</button>

                <button class="btn btn-danger btn-sm ms-2"
                    onclick="deleteUser('${user.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

function renderReports() {
    const container = document.getElementById('reportsList');
    if (!container) return;
    container.innerHTML = '<p>Reports coming soon...</p>';
}

function renderRoles() {
    const container = document.getElementById('rolesList');
    if (!container) return;
    container.innerHTML = '<p>Roles management coming soon...</p>';
}
function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    if (currentUser && currentUser.id === userId) {
        alert('You cannot delete your own account.');
        return;
    }

    mockUsers = mockUsers.filter(user => user.id !== userId);

    tickets = tickets.map(ticket => {
        if (ticket.assignedTo === userId) {
            ticket.assignedTo = '';
        }
        return ticket;
    });

    localStorage.setItem('users', JSON.stringify(mockUsers));
    localStorage.setItem('tickets', JSON.stringify(tickets));

    renderUsers();
    renderTickets();
    populateAssigneeDropdown();
}

function editUser(userId) {
    const user = mockUsers.find(u => u.id === userId);
    if (!user) return;

    const userText = document.getElementById(`user-text-${userId}`);

    userText.innerHTML = `
        <input id="edit-name-${userId}" class="form-control mb-1"
            value="${user.name}" placeholder="Name">
            
        <input id="edit-fullname-${userId}" class="form-control mb-1"
            value="${user.fullName || ''}" placeholder="Full Name">

        <input id="edit-email-${userId}" class="form-control mb-1"
            value="${user.email}" placeholder="Email">

        <input id="edit-phone-${userId}" class="form-control mb-1"
            value="${user.phone}" placeholder="Phone">

        <input id="edit-address-${userId}" class="form-control mb-1"
            value="${user.address}" placeholder="Address">

        <select id="edit-role-${userId}" class="form-control mb-2">
            <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
        </select>

        <button class="btn btn-success btn-sm"
            onclick="saveUser('${userId}')">Save</button>
    `;
}


function saveUser(userId) {
    const user = mockUsers.find(u => u.id === userId);
    if (!user) return;

    const name = document.getElementById(`edit-name-${userId}`).value.trim();
    const fullName = document.getElementById(`edit-fullname-${userId}`).value.trim();
    const email = document.getElementById(`edit-email-${userId}`).value.trim();
    const phone = document.getElementById(`edit-phone-${userId}`).value.trim();
    const address = document.getElementById(`edit-address-${userId}`).value.trim();
    const role = document.getElementById(`edit-role-${userId}`).value;

    if (!name || !email || !phone || !address) {
        alert('All fields are required');
        return;
    }

    user.name = name;
    user.fullName = fullName;
    user.email = email;
    user.phone = phone;
    user.address = address;
    user.role = role;

    localStorage.setItem('users', JSON.stringify(mockUsers));

    renderUsers();
    populateAssigneeDropdown();
}


// ==================== VIEW MANAGEMENT ====================
function showView(viewName) {
    const createUserBtn = document.getElementById('createUserBtn');

    // Hide all views (added rolesView and reportsView)
    const views = ['listView', 'createView', 'detailView', 'usersView', 'rolesView', 'reportsView'];
    views.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    // Hide Create User button by default (Dashboard)
    if (createUserBtn) createUserBtn.classList.add('hidden');

    // Reset nav active state
    document.querySelectorAll('.nav-buttons .btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (viewName === 'list') {
        const listView = document.getElementById('listView');
        if (listView) listView.classList.remove('hidden');
        const btnAllTickets = document.getElementById('btnAllTickets');
        if (btnAllTickets) btnAllTickets.classList.add('active');

    } else if (viewName === 'create') {
        const createView = document.getElementById('createView');
        if (createView) createView.classList.remove('hidden');
        const btnNewTicket = document.getElementById('btnNewTicket');
        if (btnNewTicket) btnNewTicket.classList.add('active');

    } else if (viewName === 'detail') {
        const detailView = document.getElementById('detailView');
        if (detailView) detailView.classList.remove('hidden');

    } else if (viewName === 'users') {
        if (currentUser.role === 'admin') {
            const usersView = document.getElementById('usersView');
            if (usersView) usersView.classList.remove('hidden');
            if (createUserBtn) createUserBtn.classList.remove('hidden');
            renderUsers();
        } else {
            alert('Access denied: Admin only.');
            window.location.href = 'index.html';
        }

    } else if (viewName === 'roles') {
        if (currentUser.role === 'admin') {
            const rolesView = document.getElementById('rolesView');
            if (rolesView) {
                rolesView.classList.remove('hidden');
                renderRoles();  // Assumes renderRoles() exists; add if needed
            }
        } else {
            alert('Access denied: Admin only.');
            window.location.href = 'index.html';
        }

    } else if (viewName === 'reports') {
        // Accessible for all roles (no restriction)
        const reportsView = document.getElementById('reportsView');
        if (reportsView) {
            reportsView.classList.remove('hidden');
            renderReports();  // Assumes renderReports() exists; add if needed
        }
    }
}


function showTicketDetail(ticketId) {
    currentTicket = tickets.find(t => t.id === ticketId);
    if (currentTicket) {
        updateDetailView();
        renderComments();
        showView('detail');
    }
}

// ==================== EVENT LISTENERS ====================
if (document.getElementById('btnAllTickets')) {
    document.getElementById('btnAllTickets').addEventListener('click', () => showView('list'));
}
if (document.getElementById('btnNewTicket')) {
    document.getElementById('btnNewTicket').addEventListener('click', () => showView('create'));
}
if (document.getElementById('btnBackToList')) {
    document.getElementById('btnBackToList').addEventListener('click', (e) => {
        e.preventDefault();
        showView('list');
    });
}
if (document.getElementById('btnCancelCreate')) {
    document.getElementById('btnCancelCreate').addEventListener('click', () => showView('list'));
}
if (document.getElementById('searchInput')) {
    document.getElementById('searchInput').addEventListener('input', renderTickets);
}
if (document.getElementById('filterStatus')) {
    document.getElementById('filterStatus').addEventListener('change', renderTickets);
}
if (document.getElementById('filterPriority')) {
    document.getElementById('filterPriority').addEventListener('change', renderTickets);
}
if (document.getElementById('createTicketForm')) {
    document.getElementById('createTicketForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const newTicket = {
            id: String(Date.now()),
            title: document.getElementById('ticketTitle').value,
            description: document.getElementById('ticketDescription').value,
            priority: document.getElementById('ticketPriority').value,
            status: 'open',
            assignedTo: document.getElementById('ticketAssignee').value,
            createdBy: currentUser.id,
            createdAt: new Date()
        };
        tickets.unshift(newTicket);
        localStorage.setItem('tickets', JSON.stringify(tickets));
        e.target.reset();
        renderTickets();
        showView('list');
    });
}
if (document.getElementById('commentForm')) {
    document.getElementById('commentForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const message = document.getElementById('commentText').value.trim();
        if (!message) return;
        const newComment = {
            id: String(Date.now()),
            ticketId: currentTicket.id,
            message: message,
            postedBy: currentUser.id,
            createdAt: new Date()
        };
        comments.push(newComment);
        localStorage.setItem('comments', JSON.stringify(comments));
        document.getElementById('commentText').value = '';
        renderComments();
    });
}
document.querySelectorAll('.status-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const newStatus = btn.dataset.status;
        currentTicket.status = newStatus;
        currentTicket.updatedAt = new Date();
        localStorage.setItem('tickets', JSON.stringify(tickets));
        updateDetailView();
        renderTickets();
    });
});
if (document.getElementById('menuUsers')) {
    document.getElementById('menuUsers')
        .addEventListener('click', () => showView('users'));
}

if (document.getElementById('addUserForm')) {
    document.addEventListener('submit', (e) => {
        if (e.target.id !== 'addUserForm') return;

        e.preventDefault();

        const name = newUserName.value.trim();
        const fullName = document.getElementById('newName').value.trim();
        const email = newUserEmail.value.trim();
        const phone = newUserPhone.value.trim();
        const address = newUserAddress.value.trim();
        const password = newUserPassword.value;
        const role = newUserRole.value;

        if (!name || !email || !phone || !address || !password) return;

        mockUsers.push({
            id: String(Date.now()),
            name,
            fullName,
            email,
            phone,
            address,
            password,
            role
        });

        localStorage.setItem('users', JSON.stringify(mockUsers));
        e.target.reset();

        renderUsers();
        populateAssigneeDropdown();

        bootstrap.Modal.getInstance(
            document.getElementById('createUserModal')
        ).hide();
    });

}


const loginBtn = document.getElementById('loginBtn');

if (loginBtn) {
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const nameEl = document.getElementById('loginName');
        const passEl = document.getElementById('password');

        const name = nameEl ? nameEl.value.trim() : '';
        const password = passEl ? passEl.value : '';

        loginByName(name, password);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnClear').addEventListener('click', () => {
        if (confirm('Delete all tickets and comments?')) {
            localStorage.setItem('tickets', JSON.stringify([]));
            localStorage.setItem('comments', JSON.stringify([]));
            location.reload();
        }
    });
});
// ==================== INITIALIZATION ====================
async function init() {
    ensureAdminExists();  // Ensure admin exists
    requireLogin();      // Check login and apply restrictions
    populateAssigneeDropdown();  // Populate assignee dropdown for tickets

    // Detect current page and show default view
    const path = window.location.pathname.toLowerCase();
    if (path.includes('users.html')) {
        if (currentUser.role === 'admin') {
            showView('users');
        } else {
            window.location.href = 'index.html';  // Redirect non-admins
        }
    } else if (path.includes('roles.html')) {
        if (currentUser.role === 'admin') {
            showView('roles');
        } else {
            window.location.href = 'index.html';  // Redirect non-admins
        }
    } else if (path.includes('reports.html')) {
        showView('reports');  // Accessible to all
    } else {
        // Default to dashboard (index.html or similar)
        renderTickets();  // Render tickets for all users
        showView('list');  // Show ticket list
    }
}
init();