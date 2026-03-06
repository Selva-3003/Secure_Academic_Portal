const API_URL = 'http://localhost:3000/api';
const token = localStorage.getItem('token');
const currentUser = JSON.parse(localStorage.getItem('user'));

if (!token || !currentUser) window.location.replace('/');

// Global State
let activeChat = null; // { type: 'direct'|'group', id: '...', name: '...' }
let pollingInterval = null;

// DOM Elements
const chatFeed = document.getElementById('chatFeed');
const msgInput = document.getElementById('msgInput');
const contactList = document.getElementById('contactList');
const groupList = document.getElementById('groupList');
const chatHeader = document.getElementById('chatHeader');
const contactsTab = document.getElementById('contactsTab');
const groupsTab = document.getElementById('groupsTab');
const contactsPane = document.getElementById('contactsPane');
const groupsPane = document.getElementById('groupsPane');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
    loadGroups();

    // Setup tabs
    contactsTab.addEventListener('click', () => switchTab('contacts'));
    groupsTab.addEventListener('click', () => switchTab('groups'));

    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const contactItems = document.querySelectorAll('#contactsListContainer .contact-item');
            const groupItems = document.querySelectorAll('#groupsListContainer .contact-item');

            contactItems.forEach(item => {
                const name = item.querySelector('.name').innerText.toLowerCase();
                item.style.display = name.includes(query) ? 'flex' : 'none';
            });

            groupItems.forEach(item => {
                const name = item.querySelector('.name').innerText.toLowerCase();
                item.style.display = name.includes(query) ? 'flex' : 'none';
            });

            // Note: For large datasets, server-side search (API) would be better, 
            // but for this demo client-side filtering of loaded list is sufficient and faster.
        });
    }

    // Setup input
    msgInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    // Check query params for deep linking
    const urlParams = new URLSearchParams(window.location.search);
    const chatId = urlParams.get('chatId');
    const type = urlParams.get('type');
    if (chatId && type) {
        // ideally load specific chat
    }

    // Role based UI
    if (currentUser.role !== 'faculty' && currentUser.role !== 'admin') {
        const createGroupBtn = document.getElementById('createGroupBtn');
        if (createGroupBtn) createGroupBtn.style.display = 'none';
    }
});

// --- Tab Switching ---
function switchTab(tab) {
    if (tab === 'contacts') {
        contactsTab.classList.add('active');
        groupsTab.classList.remove('active');
        contactsPane.style.display = 'block';
        groupsPane.style.display = 'none';
    } else {
        contactsTab.classList.remove('active');
        groupsTab.classList.add('active');
        contactsPane.style.display = 'none';
        groupsPane.style.display = 'block';
    }
}

// --- Data Loading ---
async function loadContacts() {
    try {
        const res = await fetch(`${API_URL}/users`, { headers: { 'Authorization': `Bearer ${token}` } });
        const users = await res.json();
        const list = document.getElementById('contactsListContainer');
        list.innerHTML = '';

        users.forEach(user => {
            const el = document.createElement('div');
            el.className = 'contact-item';
            el.onclick = () => loadChat('direct', user._id, user.username);
            el.innerHTML = `
                <div class="contact-avatar">${user.username.substring(0, 2).toUpperCase()}</div>
                <div class="contact-info">
                    <span class="name">${user.username} <span class="badge ${user.role}">${user.role}</span></span>
                    <span class="last-msg">Click to start chat</span>
                </div>
            `;
            list.appendChild(el);
        });
    } catch (err) {
        console.error('Failed to load contacts', err);
        // alert('Failed to load contacts. Check if backend is running.');
    }
}

async function loadGroups() {
    try {
        const res = await fetch(`${API_URL}/groups`, { headers: { 'Authorization': `Bearer ${token}` } });
        const groups = await res.json();
        const list = document.getElementById('groupsListContainer');
        list.innerHTML = '';

        if (groups.length === 0) {
            list.innerHTML = '<div style="padding: 20px; text-align: center; color: #94a3b8;">No groups joined yet.</div>';
        }

        groups.forEach(group => {
            const el = document.createElement('div');
            el.className = 'contact-item';
            el.onclick = () => loadChat('group', group._id, group.name);
            el.innerHTML = `
                <div class="contact-avatar" style="background: #e0e7ff; color: #4338ca;">
                    <i class="ph ph-users"></i>
                </div>
                <div class="contact-info">
                    <span class="name">${group.name}</span>
                    <span class="last-msg">${group.members.length} members</span>
                </div>
            `;
            list.appendChild(el);
        });
    } catch (err) {
        console.error('Failed to load groups', err);
        // alert('Failed to load groups. Check if backend is running.');
    }
}

// --- Chat Loading ---
let currentChatInterval = null;

async function loadChat(type, id, name) {
    if (currentChatInterval) clearInterval(currentChatInterval);
    activeChat = { type, id, name };

    // Update Header
    document.getElementById('chatTargetName').innerText = name;
    document.getElementById('chatMembersCount').style.display = type === 'group' ? 'block' : 'none';

    // Highlight active item
    document.querySelectorAll('.contact-item').forEach(el => el.classList.remove('active'));
    // (Optimization: add ID to elements to easily highlight)

    // Load Messages
    fetchMessages();
    currentChatInterval = setInterval(fetchMessages, 3000); // Poll every 3s
}

async function fetchMessages() {
    if (!activeChat) return;

    let url = activeChat.type === 'direct'
        ? `${API_URL}/messages` // This fetches ALL messages, need filtering? 
        // Wait, standard getMessages fetches all 1:1 messages. We need to filter by partner.
        // The backend `getMessages` returns all user keys. We'll filter client side for now or fix backend.
        // For efficiency, let's filter client side as per current backend logic.
        : `${API_URL}/groups/${activeChat.id}/messages`;

    try {
        const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
        const messages = await res.json();

        renderMessages(messages);
    } catch (err) {
        console.error('Error loading messages', err);
    }
}

function renderMessages(messages) {
    chatFeed.innerHTML = '';

    // Filter generic 1:1 messages if needed
    let chatMsgs = messages;
    if (activeChat.type === 'direct') {
        chatMsgs = messages.filter(m =>
            (m.recipient === activeChat.name && m.sender === currentUser.username) || // Outgoing
            (m.sender === activeChat.name && m.recipient === currentUser.username) || // Incoming non-anon
            (m.recipient === currentUser.username && m.sender === 'Anonymous') // Anonymous incoming (how to know who it is? tricky without ID)
            // Note: The backend logic for filtering needs 'partnerId'. 
            // Current backend getMessages() returns flattened list. 
            // Better to use sender/recipient IDs in backend response.
            // For now, let's stick to username matching assuming unique usernames.
        );
    }

    if (chatMsgs.length === 0) {
        chatFeed.innerHTML = '<div style="text-align: center; margin-top: 40px; color: #94a3b8;">No messages yet. Say hello! 👋</div>';
        return;
    }

    chatMsgs.forEach(msg => {
        const isMe = msg.sender === currentUser.username; // Or check ID if available
        const div = document.createElement('div');
        div.className = `msg-bubble ${isMe ? 'msg-out' : 'msg-in'}`;

        const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        div.innerHTML = `
            ${(!isMe && activeChat.type === 'group') ? `<div class="msg-sender">${msg.sender}</div>` : ''}
            ${msg.content}
            <div class="msg-meta">
                ${time}
                ${msg.isAnonymous ? '<span title="Anonymous"><i class="ph ph-mask-happy"></i></span>' : ''}
                <i class="ph ph-lock-key msg-lock"></i>
            </div>
        `;
        chatFeed.appendChild(div);
    });
    chatFeed.scrollTop = chatFeed.scrollHeight;
}

// --- Sending Messages ---
async function handleSend() {
    const text = msgInput.value.trim();
    if (!text || !activeChat) return;

    const isAnon = document.getElementById('anonToggle').classList.contains('active');
    const isDestruct = document.getElementById('destructToggle').classList.contains('active');

    const payload = {
        content: text,
        isAnonymous: isAnon,
        selfDestructInMinutes: isDestruct ? 5 : null
    };

    let url;
    if (activeChat.type === 'direct') {
        url = `${API_URL}/messages`;
        payload.recipientId = activeChat.id; // Or recipientUsername
    } else {
        url = `${API_URL}/groups/${activeChat.id}/messages`;
    }

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            msgInput.value = '';
            fetchMessages(); // Refresh immediately
        } else {
            alert('Failed to send message');
        }
    } catch (err) {
        console.error('Error sending message', err);
        alert('Failed to send message. Please try again.');
    }
}

// --- Group Creation (Faculty) ---
async function createGroup() {
    const name = document.getElementById('newGroupName').value;
    const desc = document.getElementById('newGroupDesc').value;

    // For demo, we are not implementing the multi-select member UI yet, 
    // just creating empty group or adding first few users?
    // Let's just create empty group.

    if (!name) return alert('Group name required');

    try {
        const res = await fetch(`${API_URL}/groups`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name, description: desc })
        });

        if (res.ok) {
            closeModal('createGroupModal');
            loadGroups();
            switchTab('groups');
        }
    } catch (err) {
        console.error('Error creating group', err);
        alert('Failed to create group.');
    }
}

// Modal Helpers
window.openModal = (id) => document.getElementById(id).style.display = 'flex';
window.closeModal = (id) => document.getElementById(id).style.display = 'none';
