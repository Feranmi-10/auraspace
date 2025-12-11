// ===== AVATAR UPLOAD SYSTEM =====
class AvatarSystem {
    constructor() {
        this.currentUser = auth.getCurrentUser();
        this.users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        this.init();
    }

    init() {
        this.setupAvatarUpload();
        this.displayCurrentAvatar();
    }

    setupAvatarUpload() {
        const changeAvatarBtn = document.getElementById('changeAvatarBtn');
        const avatarInput = document.getElementById('avatarInput');
        
        if (changeAvatarBtn && avatarInput) {
            // Open file picker when button is clicked
            changeAvatarBtn.addEventListener('click', (e) => {
                e.preventDefault();
                avatarInput.click();
            });
            
            // Handle file selection
            avatarInput.addEventListener('change', (e) => {
                this.handleFileSelect(e);
            });
        }
    }

    displayCurrentAvatar() {
        const avatarDisplay = document.getElementById('avatarDisplay');
        const profileFullName = document.getElementById('profileFullName');
        
        if (!avatarDisplay || !profileFullName) return;
        
        // Clear existing content
        avatarDisplay.innerHTML = '';
        
        if (this.currentUser?.avatar) {
            // Show avatar image
            const img = document.createElement('img');
            img.src = this.currentUser.avatar;
            img.alt = 'Profile Picture';
            img.className = 'profile-avatar';
            img.style.display = 'block';
            avatarDisplay.appendChild(img);
        } else {
            // Show initials
            const initialsDiv = document.createElement('div');
            initialsDiv.className = 'avatar-initials';
            
            const firstName = this.currentUser?.firstName || '';
            const lastName = this.currentUser?.lastName || '';
            const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || 'U';
            
            initialsDiv.textContent = initials;
            avatarDisplay.appendChild(initialsDiv);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Validate file
        if (!this.validateImageFile(file)) {
            this.showNotification('Please select a valid image file (JPG, PNG, GIF) under 5MB', 'error');
            return;
        }
        
        // Show preview and upload modal
        this.showUploadModal(file);
    }

    validateImageFile(file) {
        // Check file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            return false;
        }
        
        // Check file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            return false;
        }
        
        return true;
    }

    showUploadModal(file) {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'avatar-upload-modal active';
        modal.innerHTML = `
            <div class="avatar-upload-content">
                <h3><i class="fas fa-camera"></i> Change Profile Picture</h3>
                
                <div class="avatar-preview" id="avatarPreviewContainer">
                    <img id="avatarPreview" alt="Preview">
                </div>
                
                <div class="avatar-upload-actions">
                    <button type="button" class="btn btn-secondary" id="cancelAvatarUpload">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                    <button type="button" class="btn btn-primary" id="saveAvatar">
                        <i class="fas fa-save"></i> Save Changes
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Preview the image
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewImg = document.getElementById('avatarPreview');
            const previewContainer = document.getElementById('avatarPreviewContainer');
            
            previewImg.src = e.target.result;
            previewContainer.style.display = 'block';
        };
        reader.readAsDataURL(file);
        
        // Setup event listeners
        modal.querySelector('#cancelAvatarUpload').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('#saveAvatar').addEventListener('click', () => {
            this.uploadAvatar(file);
            modal.remove();
        });
        
        // Close modal on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    uploadAvatar(file) {
        if (!this.currentUser) {
            this.showNotification('Please login to upload avatar', 'error');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const imageData = e.target.result;
            
            // Update user data
            const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
            if (userIndex === -1) {
                this.showNotification('User not found', 'error');
                return;
            }
            
            // Update avatar
            this.users[userIndex].avatar = imageData;
            
            // Save to localStorage
            localStorage.setItem('blogUsers', JSON.stringify(this.users));
            
            // Update current user in all storage locations
            const updatedUser = this.users[userIndex];
            const { password: _, ...userWithoutPassword } = updatedUser;
            
            // Update session storage
            if (sessionStorage.getItem('currentUser')) {
                sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            }
            
            // Update local storage
            if (localStorage.getItem('currentUser')) {
                localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
            }
            
            // Update current user reference
            this.currentUser = userWithoutPassword;
            auth.currentUser = userWithoutPassword;
            
            // Update UI
            this.displayCurrentAvatar();
            auth.updateUI();
            
            this.showNotification('Profile picture updated successfully!', 'success');
        };
        
        reader.onerror = () => {
            this.showNotification('Error reading image file', 'error');
        };
        
        reader.readAsDataURL(file);
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';
        
        notification.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
}

// Initialize avatar system
const avatarSystem = new AvatarSystem();