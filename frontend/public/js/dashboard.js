const API_URL = '/api';
const token = localStorage.getItem('token');
const userStr = localStorage.getItem('user');
const currentUser = userStr ? JSON.parse(userStr) : null;

// --- GLOBAL LOGOUT ENGINE (Load First) ---
window.handleLogout = function () {
    console.log("Force Logout Initiated...");
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace('/');
};

if (!token || !currentUser) {
    window.location.replace('/');
}

const views = {
    student: [
        { id: 'dash', label: 'Overview', icon: 'ph-squares-four' },
        { id: 'messages', label: 'Messages', icon: 'ph-chat-circle-text' },
        { id: 'assignments', label: 'Assignments', icon: 'ph-notebook' },
        { id: 'virtual', label: 'Virtual Class', icon: 'ph-video-camera' }
    ],
    faculty: [
        { id: 'dash', label: 'Overview', icon: 'ph-chart-pie-slice' },
        { id: 'assignments', label: 'Coursework', icon: 'ph-notebook' },
        { id: 'messages', label: 'Class Comms', icon: 'ph-megaphone' },
        { id: 'virtual', label: 'Virtual Class', icon: 'ph-video-camera' }
    ],
    admin: [
        { id: 'dash', label: 'System Health', icon: 'ph-desktop' },
        { id: 'users', label: 'User Mgmt', icon: 'ph-user-gear' }
    ]
};

let currentView = localStorage.getItem('currentView') || 'dash';
let msgInterval = null;

window.changeView = function (viewId) {
    if (msgInterval) { clearInterval(msgInterval); msgInterval = null; }
    currentView = viewId;
    localStorage.setItem('currentView', viewId);
    renderSidebar();
    renderMainContent();
};

function renderSidebar() {
    const nav = document.getElementById('navMenu');
    if (!nav) return;
    nav.innerHTML = '';

    const logoLi = document.createElement('li');
    logoLi.className = 'brand';
    logoLi.style.listStyle = 'none';
    logoLi.innerHTML = `<i class="ph ph-shield-check" style="font-size: 1.5rem; color: #fff;"></i> SecurePortal`;
    nav.appendChild(logoLi);

    const userRoleKey = (currentUser && currentUser.role) ? currentUser.role.toLowerCase() : 'student';
    const coreViews = views[userRoleKey] || views['student'];

    coreViews.forEach(item => {
        const li = document.createElement('li');
        li.className = 'nav-item';
        li.style.listStyle = 'none';
        li.innerHTML = `
            <a href="${item.id === 'messages' ? 'messages.html' : '#'}" 
               class="nav-link ${item.id === currentView ? 'active' : ''}" 
               onclick="${item.id !== 'messages' ? `event.preventDefault(); window.changeView('${item.id}')` : ''}">
                <i class="ph ${item.icon}"></i>
                <span>${item.label}</span>
            </a>
        `;
        nav.appendChild(li);
    });

    const logoutLi = document.createElement('li');
    logoutLi.className = 'nav-item';
    logoutLi.style.listStyle = 'none';
    logoutLi.innerHTML = `
        <a href="/" class="nav-link logout" 
           onclick="localStorage.clear(); sessionStorage.clear();" 
           style="margin-top: 20px; color: #ef4444 !important;">
            <i class="ph ph-sign-out"></i>
            <span style="font-weight: 700;">Logout</span>
        </a>
    `;
    nav.appendChild(logoutLi);
}

function renderMainContent() {
    const container = document.getElementById('mainContent');
    const title = document.getElementById('pageTitle');
    if (!container || !title) return;

    if (currentView === 'dash') title.innerText = 'Overview';
    else if (currentView === 'messages') title.innerText = 'Secure Messaging';
    else if (currentView === 'assignments') title.innerText = 'Assignments';
    else title.innerText = currentView.charAt(0).toUpperCase() + currentView.slice(1);

    container.innerHTML = '';
    if (currentView === 'dash') renderDashboardView(container);
    else if (currentView === 'messages') renderMessagesView(container);
    else if (currentView === 'assignments') renderAssignmentsView(container);
    else if (currentView === 'virtual') renderVirtualClassView(container);
    else renderPlaceholderView(container, currentView);
}

function renderPlaceholderView(container, id) {
    container.innerHTML = `
        <div class="glass-card animate-slide" style="text-align: center; padding: 60px;">
            <h2 style="margin-bottom: 20px; color: #0f172a;">${id.toUpperCase()} Module</h2>
            <p style="color: #64748b;">Secure encryption in progress. This module is under development.</p>
        </div>
    `;
}

// --- VIEWS ---
async function renderDashboardView(container) {
    container.innerHTML = `
        <div class="animate-slide">
            <div class="grid-dashboard">
                <div class="glass-card" style="border: 2px solid #3b82f6;">
                    <h1 style="font-size: 2.25rem; font-weight: 700; margin-bottom: 8px;">Hello, ${currentUser ? currentUser.username : 'User'}! 👋</h1>
                    <p style="color: #64748b; font-size: 1.1rem; margin-bottom: 40px;">Your security status is <span style="color: #10b981; font-weight: 700;">ACTIVE</span>. You have 3 tasks for today.</p>
                    <div style="display: flex; gap: 48px;">
                        <div><div style="font-size: 1.75rem; font-weight: 800;">A-</div><div style="font-size: 0.7rem; color: #94a3b8; font-weight: 700;">CURRENT GRADE</div></div>
                        <div><div style="font-size: 1.75rem; font-weight: 800;">14</div><div style="font-size: 0.7rem; color: #94a3b8; font-weight: 700;">SUBMISSIONS</div></div>
                        <div><div style="font-size: 1.75rem; font-weight: 800;">98%</div><div style="font-size: 0.7rem; color: #94a3b8; font-weight: 700;">UPTIME</div></div>
                    </div>
                </div>
                <div class="glass-card" style="text-align: center;">
                    <h4 style="font-size: 1rem; font-weight: 700; margin-bottom: 24px;">Trust Core Score</h4>
                    <div style="position: relative; width: 140px; height: 140px; margin: 0 auto 20px;">
                        <svg viewBox="0 0 36 36" style="width: 100%; height: 100%; transform: rotate(-90deg);"><path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f1f5f9" stroke-width="3" /><path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3b82f6" stroke-width="3" stroke-dasharray="50, 100" /></svg>
                        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);"><div style="font-size: 1.75rem; font-weight: 800;">50</div><div style="font-size: 0.65rem; color: #64748b; font-weight: 700;">STABLE</div></div>
                    </div>
                    <p style="font-size: 0.85rem; color: #64748b;">Privacy verification passed.</p>
                </div>
                <div class="glass-card"><h4 style="font-size: 1rem; font-weight: 700; margin-bottom: 20px;">Schedule</h4>
                    <div style="background: #f8fafc; padding: 16px; border-radius: 12px; margin-bottom: 12px; border: 1px solid #f1f5f9;"><div style="font-size: 0.95rem; font-weight: 700;">Adv. Encryption</div><div style="font-size: 0.75rem; color: #64748b;">10:30 AM • Hall 2</div></div>
                    <div style="background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #f1f5f9;"><div style="font-size: 0.95rem; font-weight: 700;">Cyber Ethics</div><div style="font-size: 0.75rem; color: #64748b;">02:00 PM • Virtual</div></div>
                </div>
                <div class="glass-card"><div class="flex-between" style="margin-bottom: 16px;"><h4 style="font-size: 1rem; font-weight: 700;">Portals Updates</h4><button class="btn-primary" style="padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; background: #1e293b;">Dismiss</button></div>
                    <p style="font-size: 0.95rem; color: #64748b; line-height: 1.6;">The new <span style="color: #3b82f6; font-weight: 600;">Secure Messaging</span> protocol is now active. All communications are E2E encrypted by default.</p>
                </div>
            </div>
        </div>
    `;
}

async function renderMessagesView(container) {
    container.innerHTML = `
        <div class="glass-card animate-slide" style="height: calc(100vh - 120px); display: flex; flex-direction: column; overflow: hidden; padding: 0;">
            <div style="padding: 24px; border-bottom: 1px solid #e2e8f0; background: white; display: flex; align-items: center; gap: 12px;">
                <div style="width: 10px; height: 10px; background: #10b981; border-radius: 50%;"></div>
                <div style="font-weight: 700; font-size: 1.15rem;">Dr. Emily Smith (Faculty)</div>
                <span class="badge" style="background: #ecfdf5; color: #067647; font-size: 0.65rem;">VERIFIED</span>
            </div>
            <div style="flex: 1; padding: 24px; overflow-y: auto; background: white;">
                <div style="max-width: 60%; padding: 16px; background: #f1f5f9; border-radius: 12px; border-bottom-left-radius: 2px; font-size: 0.95rem; line-height: 1.5; color: #1e293b;">
                    Hello Alex, regarding your assignment submission...
                    <div style="font-size: 0.7rem; color: #94a3b8; margin-top: 8px;"><i class="ph ph-clock"></i> 10:30 AM</div>
                </div>
            </div>
            <div style="padding: 24px; background: white; border-top: 1px solid #e2e8f0;">
                <div style="display: flex; gap: 16px;">
                    <input type="text" placeholder="Type a secure message..." style="flex: 1; padding: 14px 20px; border: 1px solid #e2e8f0; border-radius: 12px; outline: none;">
                    <button class="btn-primary" style="padding: 12px 24px; border-radius: 12px; background: #101828;"><i class="ph ph-paper-plane-right"></i> Send</button>
                </div>
            </div>
        </div>
    `;
}

async function renderAssignmentsView(container) {
    container.innerHTML = `
        <div class="animate-slide">
            <div class="glass-card" style="padding: 32px;">
                <div class="flex-between" style="margin-bottom: 32px;">
                    <h3 style="font-size: 1.5rem; font-weight: 700;">Active Assignments</h3>
                    <button class="btn-primary" style="background: #101828; border-radius: 12px; padding: 10px 24px;">View All</button>
                </div>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead><tr style="border-bottom: 2px solid #f1f5f9; text-align: left; color: #64748b; font-size: 0.9rem;"><th style="padding: 16px 0;">Subject</th><th style="padding: 16px 0;">Topic</th><th style="padding: 16px 0;">Deadline</th><th style="padding: 16px 0;">Status</th><th style="padding: 16px 0;">Action</th></tr></thead>
                    <tbody style="font-size: 0.95rem;">
                        <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 24px 0; font-weight: 500;">CS301</td><td>Research Paper</td><td style="color: #ef4444;">Oct 24, 2:00 PM</td><td><span class="badge" style="background: #fff7ed; color: #9a3412;">PENDING</span></td><td><button class="btn-outline" style="padding: 6px 20px; border-radius: 8px;">Upload</button></td></tr>
                        <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 24px 0; font-weight: 500;">ENG101</td><td>Essay Draft</td><td style="color: #64748b;">Oct 28, 11:59 PM</td><td><span class="badge" style="background: #ecfdf5; color: #065f46;">SUBMITTED</span></td><td><button class="btn-outline" style="padding: 6px 20px; border-radius: 8px;">View</button></td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

async function renderVirtualClassView(container) {
    container.innerHTML = `
        <div class="animate-slide">
            <div id="virtualClassStatus" class="glass-card" style="padding: 32px; text-align: center;">
                <h3 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 16px;">Virtual Class Mode</h3>
                <div id="classActionArea">
                    <p style="color: #64748b; margin-bottom: 24px;">Loading class information...</p>
                </div>
            </div>
            <div id="jitsiContainer" style="height: 600px; width: 100%; display: none; margin-top: 24px;"></div>
        </div>
    `;

    const actionArea = document.getElementById('classActionArea');
    const isFaculty = currentUser.role === 'faculty' || currentUser.role === 'admin';

    try {
        const groupsRes = await fetch(`${API_URL}/groups`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const groups = await groupsRes.json();

        if (isFaculty) {
            renderFacultyClassControls(actionArea, groups);
        } else {
            renderStudentClassControls(actionArea, groups);
        }
    } catch (error) {
        console.error('Error loading virtual class data:', error);
        actionArea.innerHTML = `<p style="color: #ef4444;">Error loading groups. Please try again.</p>`;
    }
}

function renderFacultyClassControls(container, groups) {
    if (groups.length === 0) {
        container.innerHTML = `<p style="color: #64748b;">You are not a member of any groups. Create a group to start a virtual class.</p>`;
        return;
    }

    container.innerHTML = `
        <p style="color: #64748b; margin-bottom: 24px;">Select a group to start a secure virtual class session.</p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
            <select id="groupSelect" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border); font-size: 0.95rem; min-width: 200px;">
                ${groups.map(g => `<option value="${g._id}">${g.name}</option>`).join('')}
            </select>
            <button id="startClassBtn" class="btn-primary" style="padding: 10px 24px;">
                <i class="ph ph-video-camera"></i> Start Class
            </button>
        </div>
    `;

    document.getElementById('startClassBtn').onclick = async () => {
        const groupId = document.getElementById('groupSelect').value;
        const groupName = groups.find(g => g._id === groupId).name;

        try {
            const res = await fetch(`${API_URL}/virtual-class/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ groupId })
            });
            const session = await res.json();
            startJitsiSession(session.roomName, groupName);
        } catch (error) {
            alert('Failed to start class session');
        }
    };
}

async function renderStudentClassControls(container, groups) {
    container.innerHTML = `<p style="color: #64748b; margin-bottom: 24px;">Checking for active classes in your groups...</p>`;

    let activeSessionsFound = 0;
    const sessionsList = document.createElement('div');
    sessionsList.style.display = 'flex';
    sessionsList.style.flexDirection = 'column';
    sessionsList.style.gap = '12px';

    for (const group of groups) {
        try {
            const res = await fetch(`${API_URL}/virtual-class/active/${group._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const session = await res.json();
                activeSessionsFound++;
                const sessionEl = document.createElement('div');
                sessionEl.className = 'glass-card';
                sessionEl.style.display = 'flex';
                sessionEl.style.justifyContent = 'space-between';
                sessionEl.style.alignItems = 'center';
                sessionEl.style.padding = '16px 24px';
                sessionEl.style.margin = '0';
                sessionEl.innerHTML = `
                    <div style="text-align: left;">
                        <div style="font-weight: 700; color: #1e293b;">${group.name}</div>
                        <div style="font-size: 0.85rem; color: #64748b;">Led by ${session.facultyId.username}</div>
                    </div>
                    <button class="btn-primary join-btn" data-room="${session.roomName}" data-group="${group.name}">
                        Join Now
                    </button>
                `;
                sessionsList.appendChild(sessionEl);
            }
        } catch (e) { }
    }

    if (activeSessionsFound === 0) {
        container.innerHTML = `
            <i class="ph ph-video-camera-slash" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 16px; display: block;"></i>
            <p style="color: #64748b;">No active virtual classes found in your groups right now.</p>
        `;
    } else {
        container.innerHTML = `<h4 style="margin-bottom: 16px; font-weight: 600;">Active Sessions</h4>`;
        container.appendChild(sessionsList);

        container.querySelectorAll('.join-btn').forEach(btn => {
            btn.onclick = () => startJitsiSession(btn.dataset.room, btn.dataset.group);
        });
    }
}

function startJitsiSession(roomName, groupName) {
    const statusCard = document.getElementById('virtualClassStatus');
    const jitsiContainer = document.getElementById('jitsiContainer');

    statusCard.style.display = 'none';
    jitsiContainer.style.display = 'block';

    const domain = 'meet.jit.si';
    const options = {
        roomName: roomName,
        width: '100%',
        height: 600,
        parentNode: jitsiContainer,
        userInfo: {
            displayName: currentUser.username
        },
        interfaceConfigOverwrite: {
            // Customize UI if needed
            TOOLBAR_BUTTONS: [
                'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
                'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                'security'
            ],
        }
    };

    const api = new JitsiMeetExternalAPI(domain, options);

    api.addEventListener('videoConferenceLeft', () => {
        jitsiContainer.innerHTML = '';
        jitsiContainer.style.display = 'none';
        statusCard.style.display = 'block';
        renderVirtualClassView(document.getElementById('mainContent'));
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Check for direct view deep-link
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get('view');
    if (viewParam) {
        currentView = viewParam;
        localStorage.setItem('currentView', viewParam);
    } else if (localStorage.getItem('currentView')) {
        currentView = localStorage.getItem('currentView');
    }

    const nameEl = document.getElementById('userName');
    const roleEl = document.getElementById('userRole');
    if (nameEl && currentUser) nameEl.innerText = currentUser.username;
    if (roleEl && currentUser) roleEl.innerText = currentUser.role;

    renderSidebar();
    renderMainContent();
});
