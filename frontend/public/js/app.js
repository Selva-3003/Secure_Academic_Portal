// DOM Elements
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const loginBox = document.getElementById('login-box');
const registerBox = document.getElementById('register-box');

// API URL
const API_URL = '/api';

// Switch Screens
if (showRegisterBtn) {
    showRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginBox.classList.add('hidden');
        registerBox.classList.remove('hidden');
    });
}

if (showLoginBtn) {
    showLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        registerBox.classList.add('hidden');
        loginBox.classList.remove('hidden');
    });
}

// Login Handler
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const msgDiv = document.getElementById('login-message');

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                // Save Token
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                msgDiv.className = 'message success';
                msgDiv.innerText = 'Login successful! Redirecting...';

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                msgDiv.className = 'message error';
                msgDiv.innerText = data.message || 'Login failed';
            }
        } catch (err) {
            console.error(err);
            msgDiv.className = 'message error';
            msgDiv.innerText = 'Server connection error';
        }
    });
}

// Register Handler
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const role = document.getElementById('reg-role').value;
        const msgDiv = document.getElementById('reg-message');

        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, role })
            });
            const data = await res.json();

            if (res.ok) {
                msgDiv.className = 'message success';
                msgDiv.innerText = 'Registration successful! Please login.';
                registerForm.reset();
                setTimeout(() => {
                    registerBox.classList.add('hidden');
                    loginBox.classList.remove('hidden');
                }, 1500);
            } else {
                msgDiv.className = 'message error';
                msgDiv.innerText = data.message || 'Registration failed';
            }
        } catch (err) {
            console.error(err);
            msgDiv.className = 'message error';
            msgDiv.innerText = 'Server connection error';
        }
    });
}

// Dashboard Logic (Will be separate or merged later)
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}
