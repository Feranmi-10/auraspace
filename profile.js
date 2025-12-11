// ===== COMPLETE PROFILE SYSTEM =====
class ProfileSystem {
    constructor() {
        this.currentUser = this.getCurrentUser();
        this.users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        this.posts = JSON.parse(localStorage.getItem('blogPosts')) || [];
        this.maxAvatarSize = 2 * 1024 * 1024; // 2MB
        this.allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        this.init();
    }

    getCurrentUser() {
        // Get user from multiple sources with priority
        const localUser = JSON.parse(localStorage.getItem('currentUser'));
        const sessionUser = JSON.parse(sessionStorage.getItem('currentUser'));
        const authUser = auth?.currentUser;
        
        return localUser || sessionUser || authUser;
    }

    init() {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = 'index.html';
            return;
        }
        
        this.currentUser = user;
        
        this.setupEventListeners();
        this.loadProfileData();
        this.setupProfileTabs();
        this.loadActivity();
        this.loadBookmarks();
        this.setupPasswordToggle();
        this.loadAvatar();
        
        console.log('ProfileSystem initialized for:', this.currentUser.username);
    }

    setupEventListeners() {
        // Profile form submission
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.handleProfileUpdate(e));
        }

        // Bio character counter
        const bioTextarea = document.getElementById('editBio');
        if (bioTextarea) {
            bioTextarea.addEventListener('input', () => {
                const count = bioTextarea.value.length;
                const charCount = document.getElementById('bioCharCount');
                if (charCount) {
                    charCount.textContent = `${count}/250`;
                }
                if (count > 250) {
                    bioTextarea.value = bioTextarea.value.substring(0, 250);
                }
            });
            bioTextarea.dispatchEvent(new Event('input'));
        }

        // Avatar upload
        const changeAvatarBtn = document.getElementById('changeAvatarBtn');
        if (changeAvatarBtn) {
            changeAvatarBtn.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('avatarUpload').click();
            });
        }

        const avatarUpload = document.getElementById('avatarUpload');
        if (avatarUpload) {
            avatarUpload.addEventListener('change', (e) => {
                if (e.target.files && e.target.files[0]) {
                    this.handleAvatarUpload(e.target.files[0]);
                }
            });
        }

        // Remove avatar
        const removeAvatarBtn = document.getElementById('removeAvatarBtn');
        if (removeAvatarBtn) {
            removeAvatarBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeAvatar();
            });
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.loadProfileData();
                this.showNotification('Changes discarded', 'info');
            });
        }

        // Account settings
        const saveSettingsBtn = document.getElementById('saveSettingsBtn');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                this.handleSettingsUpdate();
            });
        }

        // Danger zone buttons
        const deactivateBtn = document.getElementById('deactivateBtn');
        if (deactivateBtn) {
            deactivateBtn.addEventListener('click', () => {
                this.handleDeactivate();
            });
        }

        const deleteAccountBtn = document.getElementById('deleteAccountBtn');
        if (deleteAccountBtn) {
            deleteAccountBtn.addEventListener('click', () => {
                this.handleDeleteAccount();
            });
        }

        // Clear bookmarks
        const clearBookmarksBtn = document.getElementById('clearBookmarksBtn');
        if (clearBookmarksBtn) {
            clearBookmarksBtn.addEventListener('click', () => {
                this.clearAllBookmarks();
            });
        }

        // Activity filters
        const activityFilter = document.getElementById('activityFilter');
        if (activityFilter) {
            activityFilter.addEventListener('change', () => {
                this.loadActivity();
            });
        }

        const timeFilter = document.getElementById('timeFilter');
        if (timeFilter) {
            timeFilter.addEventListener('change', () => {
                this.loadActivity();
            });
        }
    }

// In setupPasswordToggle method, replace with this:
setupPasswordToggle() {
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const button = e.target.closest('.toggle-password');
            const input = button.parentElement.querySelector('input');
            const icon = button.querySelector('i');
            
            // Toggle password visibility
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
                button.setAttribute('aria-label', 'Hide password');
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
                button.setAttribute('aria-label', 'Show password');
            }
            
            // Focus back on input for better UX
            input.focus();
        });
    });
}

    setupProfileTabs() {
        const tabs = document.querySelectorAll('.profile-tab');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active class from all tabs and contents
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab
                tab.classList.add('active');
                
                // Show corresponding content
                const tabId = tab.getAttribute('data-tab');
                const tabContent = document.getElementById(`${tabId}-tab`);
                if (tabContent) {
                    tabContent.classList.add('active');
                }
            });
        });
        
        // Activate first tab by default
        if (tabs.length > 0 && !tabs[0].classList.contains('active')) {
            tabs[0].click();
        }
    }

    loadProfileData() {
        // Update profile header
        const profileFullName = document.getElementById('profileFullName');
        const profileUsername = document.getElementById('profileUsername');
        const userBio = document.getElementById('userBio');
        
        if (profileFullName) {
            profileFullName.textContent = 
                `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }
        
        if (profileUsername) {
            profileUsername.textContent = `@${this.currentUser.username}`;
        }
        
        if (userBio) {
            userBio.textContent = this.currentUser.bio || 'No bio yet.';
        }
        
        // Update form fields
        const editFirstName = document.getElementById('editFirstName');
        const editLastName = document.getElementById('editLastName');
        const editUsername = document.getElementById('editUsername');
        const editBio = document.getElementById('editBio');
        const currentEmail = document.getElementById('currentEmail');
        
        if (editFirstName) editFirstName.value = this.currentUser.firstName || '';
        if (editLastName) editLastName.value = this.currentUser.lastName || '';
        if (editUsername) editUsername.value = this.currentUser.username || '';
        if (editBio) editBio.value = this.currentUser.bio || '';
        if (currentEmail) currentEmail.value = this.currentUser.email || '';
        
        // Social links
        if (this.currentUser.socialLinks) {
            const twitterUrl = document.getElementById('twitterUrl');
            const githubUrl = document.getElementById('githubUrl');
            const linkedinUrl = document.getElementById('linkedinUrl');
            const websiteUrl = document.getElementById('websiteUrl');
            
            if (twitterUrl) twitterUrl.value = this.currentUser.socialLinks.twitter || '';
            if (githubUrl) githubUrl.value = this.currentUser.socialLinks.github || '';
            if (linkedinUrl) linkedinUrl.value = this.currentUser.socialLinks.linkedin || '';
            if (websiteUrl) websiteUrl.value = this.currentUser.socialLinks.website || '';
        }
        
        // Location
        if (this.currentUser.location) {
            const country = document.getElementById('country');
            const city = document.getElementById('city');
            
            if (country) country.value = this.currentUser.location.country || '';
            if (city) city.value = this.currentUser.location.city || '';
        }
        
        // Calculate stats
        this.updateProfileStats();
    }

    loadAvatar() {
        const avatarImage = document.getElementById('avatarImage');
        const avatarInitials = document.getElementById('avatarInitials');
        const removeBtn = document.getElementById('removeAvatarBtn');
        const avatarContainer = document.getElementById('profileAvatar');
        
        if (!avatarImage || !avatarInitials) return;
        
        // Check if user has avatar
        if (this.currentUser.avatar && this.currentUser.avatar.startsWith('data:image')) {
            // User has uploaded an avatar
            avatarImage.src = this.currentUser.avatar;
            avatarImage.style.display = 'block';
            avatarInitials.style.display = 'none';
            if (removeBtn) removeBtn.style.display = 'flex';
            
            // Update background
            if (avatarContainer) {
                avatarContainer.style.background = 'var(--white)';
            }
        } else {
            // Use initials avatar
            avatarImage.style.display = 'none';
            avatarInitials.style.display = 'block';
            if (removeBtn) removeBtn.style.display = 'none';
            
            // Set color
            const color = this.currentUser.avatarColor || this.generateColorFromUsername();
            if (avatarContainer) {
                avatarContainer.style.background = 
                    `linear-gradient(135deg, ${color}, ${this.darkenColor(color, 20)})`;
            }
        }
        
        // Update avatar initials
        const initials = (this.currentUser.firstName?.charAt(0) || '') + 
                       (this.currentUser.lastName?.charAt(0) || '');
        avatarInitials.textContent = initials || 'U';
        
        // Update navigation avatar
        this.updateNavigationAvatar();
    }

    generateColorFromUsername() {
        const username = this.currentUser.username || 'user';
        let hash = 0;
        for (let i = 0; i < username.length; i++) {
            hash = username.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const colors = [
            '#4361ee', '#3a0ca3', '#7209b7', '#f72585',
            '#4cc9f0', '#2ecc71', '#f39c12', '#e74c3c',
            '#9b59b6', '#1abc9c', '#d35400', '#c0392b'
        ];
        
        return colors[Math.abs(hash) % colors.length];
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }

    updateProfileStats() {
        // Calculate user posts
        const userPosts = this.posts.filter(post => post.authorId === this.currentUser.id);
        const postsCount = document.getElementById('postsCount');
        if (postsCount) postsCount.textContent = userPosts.length;
        
        // Calculate total likes received
        const totalLikes = userPosts.reduce((sum, post) => sum + (post.likes || 0), 0);
        const totalLikesEl = document.getElementById('totalLikes');
        if (totalLikesEl) totalLikesEl.textContent = totalLikes;
        
        // Followers and following
        const followersCount = document.getElementById('followersCount');
        const followingCount = document.getElementById('followingCount');
        
        if (followersCount) {
            followersCount.textContent = this.currentUser.followers?.length || 0;
        }
        if (followingCount) {
            followingCount.textContent = this.currentUser.following?.length || 0;
        }
    }

    handleAvatarUpload(file) {
        if (!file) return;
        
        // Validate file type
        if (!this.allowedTypes.includes(file.type)) {
            this.showNotification('Please select a valid image (JPEG, PNG, GIF, WebP)', 'error');
            return;
        }
        
        // Validate file size
        if (file.size > this.maxAvatarSize) {
            this.showNotification('Image must be less than 2MB', 'error');
            return;
        }
        
        // Preview and crop
        this.previewAndCropAvatar(file);
    }

    previewAndCropAvatar(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            // Create preview modal
            const modal = document.createElement('div');
            modal.className = 'avatar-preview active';
            modal.innerHTML = `
                <div class="avatar-preview-content">
                    <h3><i class="fas fa-crop-alt"></i> Adjust Your Profile Picture</h3>
                    <div class="avatar-cropper">
                        <img src="${e.target.result}" id="avatarCropImage" alt="Crop Preview" style="max-width: 100%; cursor: move;">
                    </div>
                    <p>Drag the image to position it</p>
                    <div class="crop-controls">
                        <button id="cancelCropBtn" class="btn btn-secondary">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                        <button id="saveAvatarBtn" class="btn btn-primary">
                            <i class="fas fa-check"></i> Use This Photo
                        </button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Simple draggable functionality
            const img = document.getElementById('avatarCropImage');
            let isDragging = false;
            let startX, startY, startLeft, startTop;
            
            img.style.position = 'relative';
            img.style.left = '0px';
            img.style.top = '0px';
            
            img.addEventListener('mousedown', (dragStart) => {
                isDragging = true;
                startX = dragStart.clientX;
                startY = dragStart.clientY;
                startLeft = parseInt(img.style.left) || 0;
                startTop = parseInt(img.style.top) || 0;
                dragStart.preventDefault();
            });
            
            document.addEventListener('mousemove', (dragMove) => {
                if (!isDragging) return;
                
                const dx = dragMove.clientX - startX;
                const dy = dragMove.clientY - startY;
                
                img.style.left = (startLeft + dx) + 'px';
                img.style.top = (startTop + dy) + 'px';
            });
            
            document.addEventListener('mouseup', () => {
                isDragging = false;
            });
            
            // Button events
            document.getElementById('cancelCropBtn').addEventListener('click', () => {
                modal.remove();
                document.getElementById('avatarUpload').value = '';
            });
            
            document.getElementById('saveAvatarBtn').addEventListener('click', () => {
                this.saveAvatar(e.target.result);
                modal.remove();
            });
        };
        
        reader.readAsDataURL(file);
    }

    saveAvatar(dataUrl) {
        this.resizeImage(dataUrl, 400, 400, (resizedDataUrl) => {
            // Update in users array
            const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
            
            if (userIndex !== -1) {
                this.users[userIndex].avatar = resizedDataUrl;
                localStorage.setItem('blogUsers', JSON.stringify(this.users));
                
                // Update current user object
                this.currentUser.avatar = resizedDataUrl;
                
                // Update all storage locations
                this.updateUserInAllStorage({
                    avatar: resizedDataUrl
                });
                
                // Update UI
                this.loadAvatar();
                
                this.showNotification('Profile picture updated successfully!', 'success');
            }
        });
    }

    resizeImage(dataUrl, maxWidth, maxHeight, callback) {
        const img = new Image();
        img.src = dataUrl;
        
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            let width = img.width;
            let height = img.height;
            
            // Calculate new dimensions
            if (width > height) {
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Draw and resize
            ctx.drawImage(img, 0, 0, width, height);
            
            // Convert to JPEG with quality 0.8
            callback(canvas.toDataURL('image/jpeg', 0.8));
        };
    }

    updateUserInAllStorage(updates) {
        // Update localStorage currentUser
        let localCurrentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (localCurrentUser) {
            localCurrentUser = { ...localCurrentUser, ...updates };
            localStorage.setItem('currentUser', JSON.stringify(localCurrentUser));
        }
        
        // Update sessionStorage currentUser
        let sessionCurrentUser = JSON.parse(sessionStorage.getItem('currentUser'));
        if (sessionCurrentUser) {
            sessionCurrentUser = { ...sessionCurrentUser, ...updates };
            sessionStorage.setItem('currentUser', JSON.stringify(sessionCurrentUser));
        }
        
        // Update auth.currentUser
        if (auth && auth.currentUser) {
            auth.currentUser = { ...auth.currentUser, ...updates };
        }
    }

    removeAvatar() {
        if (!confirm('Remove your profile picture?')) return;
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            delete this.users[userIndex].avatar;
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            
            // Update current user
            delete this.currentUser.avatar;
            
            // Update all storage
            this.updateUserInAllStorage({ avatar: null });
            
            // Update UI
            this.loadAvatar();
            
            this.showNotification('Profile picture removed', 'info');
        }
    }

    updateNavigationAvatar() {
        // Update avatar in navigation
        const navAvatars = document.querySelectorAll('.avatar-initials');
        
        navAvatars.forEach(avatar => {
            if (this.currentUser.avatar && this.currentUser.avatar.startsWith('data:image')) {
                // Use image
                avatar.innerHTML = '';
                avatar.style.background = 'transparent';
                
                const img = document.createElement('img');
                img.src = this.currentUser.avatar;
                img.alt = 'Profile';
                img.style.width = '100%';
                img.style.height = '100%';
                img.style.borderRadius = '50%';
                img.style.objectFit = 'cover';
                
                avatar.appendChild(img);
            } else {
                // Use initials
                const initials = (this.currentUser.firstName?.charAt(0) || '') + 
                               (this.currentUser.lastName?.charAt(0) || '');
                avatar.innerHTML = initials || 'U';
                
                // Set color
                const color = this.currentUser.avatarColor || this.generateColorFromUsername();
                avatar.style.background = color;
            }
        });
        
        // Update username in navigation
        const navUserNames = document.querySelectorAll('#userName');
        navUserNames.forEach(element => {
            element.textContent = this.currentUser.firstName || 'User';
        });
    }

    handleProfileUpdate(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('editFirstName').value.trim();
        const lastName = document.getElementById('editLastName').value.trim();
        const username = document.getElementById('editUsername').value.trim();
        const bio = document.getElementById('editBio').value.trim();
        const twitter = document.getElementById('twitterUrl')?.value.trim() || '';
        const github = document.getElementById('githubUrl')?.value.trim() || '';
        const linkedin = document.getElementById('linkedinUrl')?.value.trim() || '';
        const website = document.getElementById('websiteUrl')?.value.trim() || '';
        const country = document.getElementById('country')?.value || '';
        const city = document.getElementById('city')?.value.trim() || '';
        
        // Validation
        if (!firstName || !lastName || !username) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        // Check if username is taken by another user
        const usernameExists = this.users.some(user => 
            user.id !== this.currentUser.id && user.username === username
        );
        
        if (usernameExists) {
            this.showNotification('Username already taken', 'error');
            return;
        }
        
        // Update user data
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            // Preserve existing data
            const updates = {
                firstName,
                lastName,
                username,
                bio,
                socialLinks: {
                    twitter,
                    github,
                    linkedin,
                    website
                },
                location: {
                    country,
                    city
                }
            };
            
            // Preserve avatar and avatarColor
            if (this.users[userIndex].avatar) {
                updates.avatar = this.users[userIndex].avatar;
            }
            if (this.users[userIndex].avatarColor) {
                updates.avatarColor = this.users[userIndex].avatarColor;
            }
            
            // Update users array
            this.users[userIndex] = { ...this.users[userIndex], ...updates };
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            
            // Update current user
            this.currentUser = { ...this.currentUser, ...updates };
            
            // Update all storage
            this.updateUserInAllStorage(updates);
            
            // Update UI
            this.loadProfileData();
            this.updateNavigationAvatar();
            
            this.showNotification('Profile updated successfully!', 'success');
        }
    }

   handleSettingsUpdate() {
    const newEmail = document.getElementById('newEmail')?.value.trim() || '';
    const currentPassword = document.getElementById('currentPassword')?.value || '';
    const newPassword = document.getElementById('newPassword')?.value || '';
    const confirmPassword = document.getElementById('confirmNewPassword')?.value || '';
    const emailNotifications = document.getElementById('emailNotifications')?.checked || false;
    const postNotifications = document.getElementById('postNotifications')?.checked || false;
    
    console.log('Password validation:', { 
        hasCurrentPassword: !!currentPassword, 
        hasNewPassword: !!newPassword,
        userIndex: this.users.findIndex(u => u.id === this.currentUser.id)
    });
    
    const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
    
    if (userIndex === -1) {
        this.showNotification('User not found', 'error');
        return;
    }
    
    let hasChanges = false;
    const updates = {};
    
    // Update email if provided and different
    if (newEmail && newEmail !== this.currentUser.email) {
        // Check if email is already taken
        const emailExists = this.users.some(user => 
            user.id !== this.currentUser.id && user.email === newEmail
        );
        
        if (emailExists) {
            this.showNotification('Email already registered', 'error');
            return;
        }
        
        updates.email = newEmail;
        hasChanges = true;
    }
    
    // Update password if provided
    if (currentPassword && newPassword) {
        console.log('Validating password change...');
        
        // Get the actual user with password from users array
        const actualUser = this.users.find(u => u.id === this.currentUser.id);
        
        if (!actualUser) {
            this.showNotification('User data not found', 'error');
            return;
        }
        
        // Debug: Show what we're comparing
        console.log('Comparing:', {
            input: currentPassword,
            stored: actualUser.password ? '***' : 'EMPTY',
            length: currentPassword.length
        });
        
        // Verify current password - Compare with actual stored password
        if (actualUser.password !== currentPassword) {
            console.log('Password mismatch:', {
                inputLength: currentPassword.length,
                storedLength: actualUser.password?.length || 0
            });
            this.showNotification('Current password is incorrect', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            this.showNotification('New password must be at least 6 characters', 'error');
            return;
        }
        
        // Also check if new password is same as old
        if (newPassword === currentPassword) {
            this.showNotification('New password must be different from current password', 'error');
            return;
        }
        
        updates.password = newPassword;
        hasChanges = true;
        console.log('Password update approved');
    }
    
    // Update notification preferences
    if (this.currentUser.emailNotifications !== emailNotifications || 
        this.currentUser.postNotifications !== postNotifications) {
        updates.emailNotifications = emailNotifications;
        updates.postNotifications = postNotifications;
        hasChanges = true;
    }
    
    if (hasChanges) {
        console.log('Saving updates:', Object.keys(updates));
        
        // Update users array
        this.users[userIndex] = { 
            ...this.users[userIndex], 
            ...updates 
        };
        
        // Save to localStorage
        localStorage.setItem('blogUsers', JSON.stringify(this.users));
        
        // Update current user object (without password for security)
        const { password: _, ...updatesWithoutPassword } = updates;
        this.currentUser = { 
            ...this.currentUser, 
            ...updatesWithoutPassword 
        };
        
        // Update all storage without password
        this.updateUserInAllStorage(updatesWithoutPassword);
        
        // Clear password fields
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
        document.getElementById('newEmail').value = '';
        
        // Reset password visibility icons
        document.querySelectorAll('.toggle-password i').forEach(icon => {
            icon.className = 'fas fa-eye';
        });
        document.querySelectorAll('.toggle-password + input[type="text"]').forEach(input => {
            input.type = 'password';
        });
        
        this.showNotification('Settings updated successfully!', 'success');
        
        // Refresh the page after 2 seconds
        setTimeout(() => {
            location.reload();
        }, 2000);
    } else {
        this.showNotification('No changes made', 'info');
    }
}

    handleDeactivate() {
        if (!confirm('Are you sure you want to deactivate your account? Your posts will be hidden but can be restored when you reactivate.')) {
            return;
        }
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            this.users[userIndex].isActive = false;
            this.users[userIndex].deactivatedAt = new Date().toISOString();
            
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            
            this.showNotification('Account deactivated successfully', 'success');
            
            setTimeout(() => {
                auth.handleLogout();
            }, 1500);
        }
    }

    handleDeleteAccount() {
        if (!confirm('WARNING: This will permanently delete your account and all your data. This action cannot be undone. Are you absolutely sure?')) {
            return;
        }
        
        const confirmation = prompt('Please type "DELETE" to confirm account deletion:');
        if (confirmation !== 'DELETE') {
            this.showNotification('Account deletion cancelled', 'warning');
            return;
        }
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            // Remove user from users array
            this.users.splice(userIndex, 1);
            
            // Remove user's posts
            const updatedPosts = this.posts.filter(post => post.authorId !== this.currentUser.id);
            
            // Save changes
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            localStorage.setItem('blogPosts', JSON.stringify(updatedPosts));
            
            // Clear user storage
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
            
            this.showNotification('Account deleted successfully', 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    }

    loadActivity() {
        const activityList = document.getElementById('activityList');
        if (!activityList) return;
        
        // Get user's posts
        const userPosts = this.posts.filter(post => post.authorId === this.currentUser.id);
        
        // Create activity items based on user's posts and interactions
        const activities = [];
        
        // Add user's posts as activities
        userPosts.slice(0, 5).forEach(post => {
            activities.push({
                type: 'post',
                title: `Published "${post.title}"`,
                date: this.formatActivityDate(post.createdAt),
                icon: 'fa-file-alt',
                color: 'var(--primary)'
            });
        });
        
        // Add likes received
        const totalLikes = userPosts.reduce((sum, post) => sum + (post.likes || 0), 0);
        if (totalLikes > 0) {
            activities.push({
                type: 'like',
                title: `Received ${totalLikes} likes on your posts`,
                date: 'Recently',
                icon: 'fa-heart',
                color: 'var(--danger)'
            });
        }
        
        // Add bookmarks if any
        if (this.currentUser.bookmarkedPosts && this.currentUser.bookmarkedPosts.length > 0) {
            activities.push({
                type: 'bookmark',
                title: `Bookmarked ${this.currentUser.bookmarkedPosts.length} posts`,
                date: 'Recently',
                icon: 'fa-bookmark',
                color: 'var(--warning)'
            });
        }
        
        // Add profile update activity
        activities.push({
            type: 'profile',
            title: 'Updated profile information',
            date: 'Today',
            icon: 'fa-user-edit',
            color: 'var(--info)'
        });
        
        // Filter activities based on selected filter
        const filter = document.getElementById('activityFilter')?.value || 'all';
        let filteredActivities = activities;
        
        if (filter !== 'all') {
            filteredActivities = activities.filter(activity => activity.type === filter);
        }
        
        // Display activities
        if (filteredActivities.length === 0) {
            activityList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-line"></i>
                    <h3>No Activity Found</h3>
                    <p>No activity matches your selected filters.</p>
                </div>
            `;
        } else {
            activityList.innerHTML = filteredActivities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon" style="background-color: ${activity.color}">
                        <i class="fas ${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <h4>${activity.title}</h4>
                        <p class="activity-time">${activity.date}</p>
                    </div>
                </div>
            `).join('');
        }
    }

    formatActivityDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        
        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffHours < 168) return `${Math.floor(diffHours / 24)} days ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
    }

    loadBookmarks() {
        const bookmarksContainer = document.getElementById('bookmarksContainer');
        if (!bookmarksContainer) return;
        
        // Get bookmarked post IDs from user data
        const bookmarkedPostIds = this.currentUser.bookmarkedPosts || [];
        
        if (bookmarkedPostIds.length === 0) {
            bookmarksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bookmark"></i>
                    <h3>No Bookmarks Yet</h3>
                    <p>Bookmark posts you want to read later by clicking the bookmark icon.</p>
                </div>
            `;
            return;
        }
        
        // Get bookmarked posts
        const bookmarkedPosts = this.posts.filter(post => 
            bookmarkedPostIds.includes(post.id)
        );
        
        if (bookmarkedPosts.length === 0) {
            bookmarksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bookmark"></i>
                    <h3>No Bookmarks Found</h3>
                    <p>Your bookmarked posts may have been deleted.</p>
                </div>
            `;
            return;
        }
        
        // Display bookmarked posts
        bookmarksContainer.innerHTML = bookmarkedPosts.map(post => {
            const isBookmarked = true;
            const isLiked = this.currentUser.likedPosts?.includes(post.id);
            
            return `
                <article class="post-card" data-id="${post.id}">
                    ${post.image ? `
                        <div class="post-image">
                            <img src="${post.image}" alt="${post.title}" onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
                        </div>
                    ` : ''}
                    
                    <div class="post-content">
                        <div class="post-meta">
                            <span class="post-category">${post.category}</span>
                            <span class="post-date">${this.formatActivityDate(post.createdAt)}</span>
                        </div>
                        
                        <h3 class="post-title">${post.title}</h3>
                        
                        <p class="post-excerpt">${post.excerpt}</p>
                        
                        <div class="post-actions">
                            <div class="action-buttons">
                                <button class="action-btn like-btn ${isLiked ? 'liked' : ''}" 
                                        data-id="${post.id}" 
                                        title="${isLiked ? 'Unlike' : 'Like'}">
                                    <i class="fas fa-heart"></i> 
                                    <span class="like-count">${post.likes || 0}</span>
                                </button>
                                <button class="action-btn bookmark-btn bookmarked" 
                                        data-id="${post.id}" 
                                        title="Remove bookmark">
                                    <i class="fas fa-bookmark"></i>
                                </button>
                            </div>
                            
                            <button class="btn btn-secondary read-more-btn" data-id="${post.id}">
                                <i class="fas fa-book-open"></i> Read More
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    clearAllBookmarks() {
        if (!confirm('Are you sure you want to clear all bookmarks?')) {
            return;
        }
        
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            this.users[userIndex].bookmarkedPosts = [];
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            
            // Update current user
            this.currentUser.bookmarkedPosts = [];
            
            // Update all storage
            this.updateUserInAllStorage({ bookmarkedPosts: [] });
            
            // Reload bookmarks
            this.loadBookmarks();
            
            this.showNotification('All bookmarks cleared', 'success');
        }
    }

    showNotification(message, type = 'info') {
        if (typeof auth !== 'undefined' && auth.showNotification) {
            auth.showNotification(message, type);
        } else {
            // Simple fallback notification
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            `;
            
            document.body.appendChild(notification);
            
            // Auto remove
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    }
}

// Initialize profile system
let profile;
document.addEventListener('DOMContentLoaded', () => {
    profile = new ProfileSystem();
});