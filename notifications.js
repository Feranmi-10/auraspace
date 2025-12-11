// ===== SIMPLE NOTIFICATION SYSTEM =====
class NotificationSystem {
    constructor() {
        console.log("🔔 NotificationSystem: Starting...");
        
        // Wait a bit for everything to load
        setTimeout(() => this.init(), 500);
    }

    init() {
        try {
            // Get user
            let user = null;
            
            if (typeof auth !== 'undefined' && auth.getCurrentUser) {
                user = auth.getCurrentUser();
            } else {
                user = JSON.parse(localStorage.getItem('currentUser'));
            }
            
            if (!user) {
                console.log("ℹ️ No user, skipping notifications");
                return;
            }
            
            this.currentUser = user;
            this.users = JSON.parse(localStorage.getItem('blogUsers')) || [];
            
            console.log("👤 User:", user.username);
            
            this.setupBell();
            this.updateNotificationCount();
            
        } catch (error) {
            console.error("NotificationSystem init error:", error);
        }
    }

    setupBell() {
        const bell = document.getElementById('notificationBell');
        if (!bell) {
            console.log("ℹ️ No notification bell found");
            return;
        }
        
        bell.addEventListener('click', () => {
            this.showNotifications();
        });
    }

    createNotification(type, targetUserId, data) {
        console.log(`📨 Creating ${type} notification...`);
        
        // Get users
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        const targetIndex = users.findIndex(u => u.id === targetUserId);
        
        if (targetIndex === -1) {
            console.error("Target user not found");
            return;
        }
        
        // Get current user
        let currentUser = this.currentUser;
        if (!currentUser && typeof auth !== 'undefined') {
            currentUser = auth.getCurrentUser();
        }
        
        if (!currentUser) {
            console.error("Current user not available");
            return;
        }
        
        // Create notification
        let message = '';
        if (type === 'like') {
            message = `${currentUser.firstName} liked your post "${data.postTitle}"`;
        } else if (type === 'bookmark') {
            message = `${currentUser.firstName} bookmarked your post "${data.postTitle}"`;
        }
        
        const notification = {
            id: 'notif_' + Date.now(),
            type: type,
            message: message,
            timestamp: new Date().toISOString(),
            isRead: false
        };
        
        // Add to user
        if (!users[targetIndex].notifications) {
            users[targetIndex].notifications = [];
        }
        
        users[targetIndex].notifications.unshift(notification);
        localStorage.setItem('blogUsers', JSON.stringify(users));
        
        console.log("✅ Notification saved");
        
        // Update UI if it's the current user
        if (targetUserId === currentUser.id) {
            this.updateNotificationCount();
        }
        
        return notification;
    }

    updateNotificationCount() {
        const user = this.getCurrentUserWithNotifications();
        if (!user) return;
        
        const unread = user.notifications?.filter(n => !n.isRead).length || 0;
        const badge = document.getElementById('notificationCount');
        
        if (badge) {
            badge.textContent = unread;
            badge.style.display = unread > 0 ? 'flex' : 'none';
        }
        
        console.log(`🔢 ${unread} unread notifications`);
    }

    getCurrentUserWithNotifications() {
        if (!this.currentUser) return null;
        
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        const user = users.find(u => u.id === this.currentUser.id);
        
        if (user && !user.notifications) {
            user.notifications = [];
        }
        
        return user;
    }

    showNotifications() {
        const user = this.getCurrentUserWithNotifications();
        if (!user || !user.notifications || user.notifications.length === 0) {
            alert("No notifications yet");
            return;
        }
        
        // Simple alert for now
        const messages = user.notifications
            .slice(0, 5)
            .map(n => `• ${n.message}`)
            .join('\n');
        
        alert(`📬 Notifications:\n\n${messages}`);
    }
}

// Initialize
let notifications = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log("🔔 Starting notification system...");
    notifications = new NotificationSystem();
    window.notifications = notifications;
});