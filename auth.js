// ===== AUTHENTICATION SYSTEM =====
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuth();
        this.setupAuthUI();
    }
// Add this method to AuthSystem class
getCurrentUser() {
    return this.currentUser || 
           JSON.parse(localStorage.getItem('currentUser')) || 
           JSON.parse(sessionStorage.getItem('currentUser'));
}

// Also update the checkAuth method to ensure user stays logged in
checkAuth() {
    // First try to get user from session
    const user = this.getCurrentUser();
    
    if (user) {
        // Verify user still exists
        const foundUser = this.users.find(u => u.id === user.id);
        if (foundUser) {
            this.currentUser = foundUser;
            this.updateUI();
            
            // If on auth page, redirect to dashboard
            if (window.location.pathname.includes('index.html') || 
                window.location.pathname === '/' ||
                window.location.pathname.includes('auth.html')) {
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 500);
            }
        } else {
            this.logout();
        }
    } else {
        // If not logged in and on protected page, redirect to login
        const protectedPages = ['dashboard.html', 'profile.html', 'my-posts.html', 'create-post.html'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    }
}
    checkAuth() {
        // Check if user is logged in
        const sessionUser = JSON.parse(sessionStorage.getItem('currentUser'));
        const localUser = JSON.parse(localStorage.getItem('currentUser'));
        
        // Prioritize session storage over local storage
        const storedUser = sessionUser || localUser;
        
        if (storedUser) {
            // Verify user still exists in our database
            const foundUser = this.users.find(u => u.id === storedUser.id);
            
            if (foundUser) {
                this.currentUser = foundUser;
                this.updateUI();
                
                // Get current page
                const currentPage = window.location.pathname.split('/').pop();
                
                // Define protected pages (need login)
                const protectedPages = ['dashboard.html', 'profile.html', 'my-posts.html', 'create-post.html'];
                
                // Define auth pages (login/register)
                const authPages = ['index.html', 'auth.html', ''];
                
                // If on auth page and logged in, redirect to dashboard
                if (authPages.includes(currentPage)) {
                    console.log('User is logged in, redirecting to dashboard...');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1000); // 1 second delay to show login page briefly
                    return;
                }
                
                // If on protected page, user is logged in, so do nothing
                if (protectedPages.includes(currentPage)) {
                    console.log('User is logged in and on protected page');
                    return;
                }
            } else {
                // User not found in database, log them out
                console.log('User not found in database, logging out...');
                this.logout();
            }
        } else {
            // No user is logged in
            console.log('No user logged in');
            
            // Get current page
            const currentPage = window.location.pathname.split('/').pop();
            
            // Define protected pages (need login)
            const protectedPages = ['dashboard.html', 'profile.html', 'my-posts.html', 'create-post.html'];
            
            // If on a protected page, redirect to login
            if (protectedPages.includes(currentPage)) {
                console.log('User not logged in, redirecting to login...');
                window.location.href = 'index.html';
                return;
            }
            
            // If on login page, stay there
            console.log('User not logged in, staying on login page');
        }
    }
   // In AuthSystem class, add this method:

syncUserData() {
    // Sync current user data with latest from localStorage
    const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
    if (this.currentUser) {
        const updatedUser = users.find(u => u.id === this.currentUser.id);
        if (updatedUser) {
            const { password: _, ...userWithoutPassword } = updatedUser;
            this.currentUser = userWithoutPassword;
            
            // Update storage
            if (localStorage.getItem('currentUser')) {
                localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            }
            if (sessionStorage.getItem('currentUser')) {
                sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            }
        }
    }
}

// Update the init method to call syncUserData:
init() {
    this.checkAuth();
    this.setupEventListeners();
    this.setupAuthUI();
    this.syncUserData(); // Add this line
} 

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
            console.log('Login form event listener added');
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
            console.log('Register form event listener added');
        }

        // Logout buttons
        document.querySelectorAll('#logoutBtn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleLogout(e));
        });

        // Auth tabs
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const formType = e.target.closest('.auth-tab').dataset.form;
                this.switchAuthForm(formType);
            });
        });

        // Password visibility toggle
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const button = e.target.closest('.toggle-password');
                const input = button.parentElement.querySelector('input');
                const icon = button.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.className = 'fas fa-eye-slash';
                } else {
                    input.type = 'password';
                    icon.className = 'fas fa-eye';
                }
            });
        });

        // Password strength
        const registerPassword = document.getElementById('registerPassword');
        if (registerPassword) {
            registerPassword.addEventListener('input', (e) => {
                this.checkPasswordStrength(e.target.value);
            });
        }

        // Terms links
        document.getElementById('termsLink')?.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Terms of Service will be shown here.');
        });

        document.getElementById('privacyLink')?.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Privacy Policy will be shown here.');
        });

        // Forgot password
        document.getElementById('forgotPassword')?.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Password reset functionality would be implemented here.');
        });
    }

    setupAuthUI() {
        console.log('Setting up auth UI...');
        
        // Only update UI if we're not on an auth page
        const currentPage = window.location.pathname.split('/').pop();
        const authPages = ['index.html', 'auth.html', ''];
        
        if (!authPages.includes(currentPage) && this.currentUser) {
            this.updateUI();
        }
    }

    switchAuthForm(formType) {
        console.log('Switching to form:', formType);
        
        // Update tabs
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.form === formType) {
                tab.classList.add('active');
            }
        });

        // Update forms
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
            if (form.id === formType + 'Form') {
                form.classList.add('active');
            }
        });
    }

    handleLogin(e) {
        e.preventDefault();
        console.log('Login form submitted');
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;

        if (!email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        console.log('Looking for user with email:', email);
        const user = this.users.find(u => u.email === email && u.password === password);

        if (user) {
            console.log('User found:', user.email);
            
            // Remove password from session
            const { password: _, ...userWithoutPassword } = user;
            
            if (rememberMe) {
                localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
                console.log('Saved to localStorage');
            } else {
                sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
                console.log('Saved to sessionStorage');
            }

            this.currentUser = userWithoutPassword;
            this.showMessage('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            console.log('User not found or incorrect password');
            this.showMessage('Invalid email or password', 'error');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        console.log('Register form submitted');
        
        
        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const email = document.getElementById('registerEmail').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms')?.checked || false;

        console.log('Form data:', { firstName, lastName, email, username, password: '***' });

        // Validation
        if (!firstName || !lastName || !email || !username || !password || !confirmPassword) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (!agreeTerms) {
            this.showMessage('Please agree to the terms and conditions', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showMessage('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('Password must be at least 6 characters', 'error');
            return;
        }

        // Check if user exists
        if (this.users.some(u => u.email === email)) {
            this.showMessage('Email already registered', 'error');
            return;
        }

        if (this.users.some(u => u.username === username)) {
            this.showMessage('Username already taken', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: 'user_' + Date.now(),
            firstName,
            lastName,
            email,
            username,
            password, // Note: In production, hash this!
            avatar: '',
            bio: '',
            createdAt: new Date().toISOString(),
            posts: [],
            likedPosts: [],
            bookmarkedPosts: [],
            followers: [],
            following: [],
             likedReels: [],     // Track liked reels
             reels: [], 
        };

        console.log('New user created:', newUser);
        // In handleRegister method, add these properties:
        this.users.push(newUser);
        localStorage.setItem('blogUsers', JSON.stringify(this.users));
        console.log('Users saved to localStorage, total:', this.users.length);

        // Auto login
        const { password: _, ...userWithoutPassword } = newUser;
        sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        this.currentUser = userWithoutPassword;
        
        this.showMessage('Account created successfully! Redirecting...', 'success');
        
        // Redirect to dashboard after 1.5 seconds
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }

    handleLogout(e) {
        if (e) e.preventDefault();
        console.log('Logging out...');
        
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        this.currentUser = null;
        
        this.showMessage('Logged out successfully', 'success');
        
        // Redirect to login after 1 second
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    checkPasswordStrength(password) {
        const bars = document.querySelectorAll('.strength-bar');
        let strength = 0;
        
        // Reset bars
        bars.forEach(bar => {
            bar.style.backgroundColor = 'var(--border-color)';
        });
        
        // Check criteria
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        // Update bars
        for (let i = 0; i < strength; i++) {
            let color;
            if (strength === 1) color = '#e74c3c'; // Red
            else if (strength === 2) color = '#f39c12'; // Orange
            else if (strength === 3) color = '#f1c40f'; // Yellow
            else color = '#2ecc71'; // Green
            
            bars[i].style.backgroundColor = color;
        }
    }

    updateUI() {
        console.log('Updating UI for user:', this.currentUser?.email);
        
        // Update user info in navigation
        const userNameElements = document.querySelectorAll('#userName');
        const userAvatarElements = document.querySelectorAll('#userAvatar');
        const profileFullName = document.getElementById('profileFullName');
        const profileUsername = document.getElementById('profileUsername');
        
        if (this.currentUser) {
            // Update navigation
            userNameElements.forEach(element => {
                element.textContent = this.currentUser.firstName || 'User';
            });
            
            userAvatarElements.forEach(element => {
                if (this.currentUser.avatar) {
                    element.src = this.currentUser.avatar;
                    element.style.display = 'block';
                } else {
                    // Show initials if no avatar
                    const initials = (this.currentUser.firstName?.charAt(0) || '') + 
                                   (this.currentUser.lastName?.charAt(0) || '');
                    element.style.display = 'none';
                    
                    // Remove existing initials
                    const existingInitials = element.parentElement.querySelector('.avatar-initials');
                    if (existingInitials) {
                        existingInitials.remove();
                    }
                    
                    // Add new initials
                    const initialsDiv = document.createElement('div');
                    initialsDiv.className = 'avatar-initials';
                    initialsDiv.textContent = initials;
                    element.parentElement.appendChild(initialsDiv);
                }
            });
            
            // Update profile page
            if (profileFullName) {
                profileFullName.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            }
            
            if (profileUsername) {
                profileUsername.textContent = `@${this.currentUser.username}`;
            }
        }
    }

    showMessage(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // Remove existing messages
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';
        
        messageDiv.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
            <button class="message-close">&times;</button>
        `;

        // Add styles if not already added
        if (!document.getElementById('message-styles')) {
            const style = document.createElement('style');
            style.id = 'message-styles';
            style.textContent = `
                .message {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    z-index: 10000;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    animation: slideIn 0.3s ease;
                    max-width: 400px;
                }
                .message-success {
                    background-color: #2ecc71;
                    color: white;
                }
                .message-error {
                    background-color: #e74c3c;
                    color: white;
                }
                .message-warning {
                    background-color: #f39c12;
                    color: white;
                }
                .message-info {
                    background-color: #3498db;
                    color: white;
                }
                .message-close {
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    font-size: 1.5rem;
                    margin-left: 10px;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
                .avatar-initials {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: var(--primary-color);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 16px;
                }
            `;
            document.head.appendChild(style);
        }

        // Add close button event
        messageDiv.querySelector('.message-close').addEventListener('click', () => {
            messageDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        });

        document.body.appendChild(messageDiv);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => messageDiv.remove(), 300);
            }
        }, 5000);
    }

    // Helper method to get current user
    getCurrentUser() {
        const sessionUser = JSON.parse(sessionStorage.getItem('currentUser'));
        const localUser = JSON.parse(localStorage.getItem('currentUser'));
        return sessionUser || localUser || null;
    }
    
    // Clear all authentication data (for testing)
    clearAuthData() {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        localStorage.removeItem('blogUsers');
        this.currentUser = null;
        this.users = [];
        console.log('All auth data cleared');
    }
}

// Initialize auth system
const auth = new AuthSystem();

