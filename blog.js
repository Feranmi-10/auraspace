// ===== COMPLETE BLOG SYSTEM - ERROR-FREE =====
class BlogSystem {
    constructor() {
        console.log("🚀 BlogSystem: Starting...");
        
        // Safe initialization
        try {
            // Load data with defaults
            const storedPosts = localStorage.getItem("blogPosts");
            this.posts = storedPosts ? JSON.parse(storedPosts) : this.getSamplePosts();
            
            this.categories = [
                "Technology", "Programming", "Lifestyle", "Travel", "Food",
                "Education", "Business", "Health", "Football", "Sport"
            ];
            
            // Get user safely
            this.currentUser = this.getCurrentUser();
            
            console.log("📊 Loaded:", this.posts.length, "posts, User:", this.currentUser?.username);
            
            // Initialize after a short delay
            setTimeout(() => this.safeInit(), 100);
            
        } catch (error) {
            console.error("❌ BlogSystem constructor error:", error);
            // Emergency defaults
            this.posts = this.getSamplePosts();
            this.categories = ["General"];
            this.currentUser = null;
            setTimeout(() => this.safeInit(), 100);
        }
    }

    getCurrentUser() {
        // Try multiple sources safely
        try {
            if (typeof auth !== 'undefined' && auth.getCurrentUser) {
                return auth.getCurrentUser();
            }
            
            const localUser = localStorage.getItem("currentUser");
            const sessionUser = sessionStorage.getItem("currentUser");
            
            return localUser ? JSON.parse(localUser) : 
                   sessionUser ? JSON.parse(sessionUser) : null;
                   
        } catch (error) {
            console.error("Error getting user:", error);
            return null;
        }
    }

    safeInit() {
        console.log("🔄 BlogSystem: Safe initializing...");
        
        try {
            // Only setup what exists
            if (document.getElementById("postsContainer") || 
                document.getElementById("myPostsContainer")) {
                this.loadPosts();
            }
            
            this.setupEventListeners();
            this.loadCategories();
            this.setupImageUpload();
            this.setupSearch();
            
            console.log("✅ BlogSystem: Initialized successfully");
            
        } catch (error) {
            console.error("❌ BlogSystem init error (non-critical):", error);
        }
    }

    getSamplePosts() {
        return [
            {
                id: "post_1",
                title: "Welcome to Your Blog!",
                excerpt: "This is your first post. Edit or delete it to get started.",
                content: "# Welcome!\n\nThis is your new blog platform. You can create posts, add images, and interact with other users.",
                category: "General",
                tags: ["welcome", "introduction"],
                image: "",
                authorId: "admin_1",
                authorName: "Admin",
                authorUsername: "admin",
                likes: 5,
                comments: [],
                views: 10,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
    }

    // ===== EVENT LISTENERS =====
    setupEventListeners() {
        console.log("🔗 Setting up event listeners...");
        
        // Use event delegation for ALL buttons
        document.addEventListener("click", (e) => {
            const target = e.target;
            
            // Like button
            if (target.closest(".like-btn")) {
                const button = target.closest(".like-btn");
                this.handleLike(button);
                return;
            }
            
            // Bookmark button
            if (target.closest(".bookmark-btn")) {
                const button = target.closest(".bookmark-btn");
                this.handleBookmark(button);
                return;
            }
            
            // Read more button
            if (target.closest(".read-more-btn")) {
                const button = target.closest(".read-more-btn");
                const postId = button.dataset.id;
                this.viewPost(postId);
                return;
            }
            
            // Edit button
            if (target.closest(".btn-edit")) {
                const button = target.closest(".btn-edit");
                const postId = button.dataset.id;
                this.editPost(postId);
                return;
            }
            
            // Delete button
            if (target.closest(".btn-danger")) {
                const button = target.closest(".btn-danger");
                const postId = button.dataset.id;
                this.deletePost(postId);
                return;
            }
            
            // Comment button
            if (target.closest(".comment-btn")) {
                const button = target.closest(".comment-btn");
                const postId = button.dataset.id;
                this.viewPost(postId);
                return;
            }
        });
        
        // Search button
        const searchBtn = document.getElementById("searchBtn");
        if (searchBtn) {
            searchBtn.addEventListener("click", () => {
                const searchInput = document.getElementById("globalSearch") || 
                                   document.getElementById("searchInput");
                if (searchInput) {
                    this.searchPosts(searchInput.value);
                }
            });
        }
        
        // Search on Enter
        const searchInput = document.getElementById("globalSearch") || 
                           document.getElementById("searchInput");
        if (searchInput) {
            searchInput.addEventListener("keyup", (e) => {
                if (e.key === "Enter") {
                    this.searchPosts(e.target.value);
                }
            });
        }
        
        // Filters
        const categoryFilter = document.getElementById("categoryFilter");
        if (categoryFilter) {
            categoryFilter.addEventListener("change", () => this.loadPosts());
        }
        
        const sortFilter = document.getElementById("sortFilter");
        if (sortFilter) {
            sortFilter.addEventListener("change", () => this.loadPosts());
        }
        
        // Create post form
        const postForm = document.getElementById("postForm");
        if (postForm) {
            postForm.addEventListener("submit", (e) => this.createPost(e));
        }
        
        console.log("✅ Event listeners setup complete");
    }

    // ===== SEARCH SYSTEM =====
    setupSearch() {
        console.log("🔍 Setting up search...");
        
        const searchInput = document.getElementById("globalSearch") || 
                           document.getElementById("searchInput");
        const searchBtn = document.getElementById("searchBtn");
        
        if (!searchInput || !searchBtn) {
            console.log("ℹ️ Search not available on this page");
            return;
        }
        
        // Simple search on button click
        searchBtn.addEventListener("click", () => {
            this.searchPosts(searchInput.value);
        });
        
        // Search on Enter
        searchInput.addEventListener("keyup", (e) => {
            if (e.key === "Enter") {
                this.searchPosts(e.target.value);
            }
        });
        
        console.log("✅ Search setup complete");
    }

    searchPosts(query) {
        console.log("🔎 Searching for:", query);
        
        // Get container
        const container = document.getElementById("postsContainer") || 
                         document.getElementById("myPostsContainer");
        
        if (!container) {
            console.log("ℹ️ No posts container found");
            return;
        }
        
        // If empty query, show all posts
        if (!query || query.trim() === "") {
            this.loadPosts();
            return;
        }
        
        query = query.toLowerCase().trim();
        
        // Filter posts
        const filteredPosts = this.posts.filter(post => {
            if (!post) return false;
            
            return (
                (post.title && post.title.toLowerCase().includes(query)) ||
                (post.excerpt && post.excerpt.toLowerCase().includes(query)) ||
                (post.content && post.content.toLowerCase().includes(query)) ||
                (post.tags && post.tags.some(tag => tag.toLowerCase().includes(query))) ||
                (post.authorName && post.authorName.toLowerCase().includes(query)) ||
                (post.category && post.category.toLowerCase().includes(query))
            );
        });
        
        // Display results
        if (filteredPosts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No results found</h3>
                    <p>Try different keywords</p>
                </div>
            `;
        } else {
            container.innerHTML = filteredPosts
                .map(post => this.createPostCard(post))
                .join("");
        }
        
        console.log(`✅ Found ${filteredPosts.length} results`);
    }

    // ===== POST DISPLAY =====
    loadPosts() {
        console.log("📄 Loading posts...");
        
        const container = document.getElementById("postsContainer") || 
                         document.getElementById("myPostsContainer");
        
        if (!container) {
            console.log("ℹ️ No posts container on this page");
            return;
        }
        
        let filteredPosts = [...this.posts];
        
        // Filter by category
        const categoryFilter = document.getElementById("categoryFilter");
        if (categoryFilter && categoryFilter.value !== "all") {
            filteredPosts = filteredPosts.filter(
                post => post.category === categoryFilter.value
            );
        }
        
        // Filter by user (for my-posts page)
        if (window.location.pathname.includes("my-posts.html") && this.currentUser) {
            filteredPosts = filteredPosts.filter(
                post => post.authorId === this.currentUser.id
            );
        }
        
        // Sort posts
        const sortFilter = document.getElementById("sortFilter");
        if (sortFilter) {
            switch (sortFilter.value) {
                case "newest":
                    filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    break;
                case "oldest":
                    filteredPosts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                    break;
                case "popular":
                    filteredPosts.sort((a, b) => b.likes - a.likes);
                    break;
            }
        }
        
        // Display
        if (filteredPosts.length === 0) {
            const isMyPosts = window.location.pathname.includes("my-posts.html");
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-${isMyPosts ? "file-alt" : "newspaper"}"></i>
                    <h3>No posts found</h3>
                    <p>${isMyPosts ? 
                        "You haven't created any posts yet." : 
                        "Be the first to share something!"}</p>
                    ${isMyPosts ? 
                        `<a href="create-post.html" class="btn btn-primary mt-2">
                            <i class="fas fa-plus"></i> Create Your First Post
                        </a>` :
                        `<a href="create-post.html" class="btn btn-primary mt-2">
                            <i class="fas fa-plus"></i> Create Post
                        </a>`}
                </div>
            `;
        } else {
            container.innerHTML = filteredPosts
                .map(post => this.createPostCard(post))
                .join("");
        }
        
        console.log(`✅ Loaded ${filteredPosts.length} posts`);
    }

    createPostCard(post) {
        if (!post) return "";
        
        const currentUser = this.currentUser;
        const isLiked = currentUser?.likedPosts?.includes(post.id);
        const isBookmarked = currentUser?.bookmarkedPosts?.includes(post.id);
        const isOwner = currentUser && post.authorId === currentUser.id;
        
        return `
            <article class="post-card" data-id="${post.id}">
                ${post.image ? `
                    <div class="post-image">
                        <img src="${post.image}" alt="${post.title}" 
                             onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
                    </div>
                ` : ''}
                
                <div class="post-content">
                    <div class="post-meta">
                        <span class="post-category">${post.category || "General"}</span>
                        <span class="post-date">${this.formatDate(post.createdAt)}</span>
                    </div>
                    
                    <h3 class="post-title">${post.title}</h3>
                    
                    <p class="post-excerpt">${post.excerpt}</p>
                    
                    ${post.tags && post.tags.length > 0 ? `
                        <div class="post-tags">
                            ${post.tags.slice(0, 3)
                                .map(tag => `<span class="post-tag">#${tag}</span>`)
                                .join("")}
                        </div>
                    ` : ""}
                    
                    <div class="post-actions">
                        <div class="action-buttons">
                            <button class="action-btn like-btn ${isLiked ? "liked" : ""}" 
                                    data-id="${post.id}" 
                                    title="${isLiked ? "Unlike" : "Like"}">
                                <i class="fas fa-heart"></i> 
                                <span class="like-count">${post.likes || 0}</span>
                            </button>
                            
                            <button class="action-btn bookmark-btn ${isBookmarked ? "bookmarked" : ""}" 
                                    data-id="${post.id}" 
                                    title="${isBookmarked ? "Remove bookmark" : "Bookmark"}">
                                <i class="fas fa-bookmark"></i>
                            </button>
                            
                            <button class="action-btn comment-btn" data-id="${post.id}" title="Comments">
                                <i class="fas fa-comment"></i> 
                                <span>${post.comments?.length || 0}</span>
                            </button>
                        </div>
                        
                        <button class="btn btn-secondary read-more-btn" data-id="${post.id}">
                            <i class="fas fa-book-open"></i> Read More
                        </button>
                    </div>
                    
                    ${isOwner ? `
                        <div class="post-owner-actions mt-2">
                            <button class="btn btn-sm btn-edit" data-id="${post.id}">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn btn-sm btn-danger" data-id="${post.id}">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    ` : ""}
                </div>
            </article>
        `;
    }

    // ===== LIKE SYSTEM WITH NOTIFICATIONS =====
    handleLike(button) {
        console.log("❤️ Handling like...");
        
        if (!this.currentUser) {
            this.showMessage("Please login to like posts", "error");
            return;
        }
        
        const postId = button.dataset.id;
        const postIndex = this.posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) {
            console.error("❌ Post not found:", postId);
            return;
        }
        
        const post = this.posts[postIndex];
        const users = JSON.parse(localStorage.getItem("blogUsers")) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex === -1) {
            console.error("❌ User not found");
            return;
        }
        
        // Initialize likedPosts if needed
        if (!users[userIndex].likedPosts) {
            users[userIndex].likedPosts = [];
        }
        
        const likedIndex = users[userIndex].likedPosts.indexOf(postId);
        
        if (likedIndex > -1) {
            // Unlike
            users[userIndex].likedPosts.splice(likedIndex, 1);
            post.likes = Math.max(0, (post.likes || 0) - 1);
            button.classList.remove("liked");
            button.querySelector("i").className = "fas fa-heart";
            button.title = "Like";
            this.showMessage("Post unliked", "info");
        } else {
            // Like
            users[userIndex].likedPosts.push(postId);
            post.likes = (post.likes || 0) + 1;
            button.classList.add("liked");
            button.querySelector("i").className = "fas fa-heart";
            button.title = "Unlike";
            
            // Animation
            button.classList.add("pulse");
            setTimeout(() => button.classList.remove("pulse"), 500);
            
            // ===== NOTIFICATION =====
            if (post.authorId !== this.currentUser.id) {
                console.log("🔔 Creating like notification...");
                
                // Method 1: Use notifications system if available
                if (typeof notifications !== 'undefined' && notifications.createNotification) {
                    notifications.createNotification('like', post.authorId, {
                        postId: post.id,
                        postTitle: post.title
                    });
                } 
                // Method 2: Create notification directly
                else {
                    this.createNotificationDirectly('like', post.authorId, {
                        postId: post.id,
                        postTitle: post.title
                    });
                }
                
                // Visual feedback
                const postElement = button.closest('.post-card');
                if (postElement) {
                    const heart = document.createElement('div');
                    heart.className = 'like-animation';
                    heart.innerHTML = '<i class="fas fa-heart"></i>';
                    postElement.appendChild(heart);
                    setTimeout(() => heart.remove(), 1000);
                }
            }
            
            this.showMessage("Post liked!", "success");
        }
        
        // Update count
        const likeCount = button.querySelector(".like-count");
        if (likeCount) {
            likeCount.textContent = post.likes;
        }
        
        // Save
        localStorage.setItem("blogPosts", JSON.stringify(this.posts));
        localStorage.setItem("blogUsers", JSON.stringify(users));
        
        // Update current user
        this.currentUser = users[userIndex];
    }

    // ===== BOOKMARK SYSTEM =====
    handleBookmark(button) {
        console.log("🔖 Handling bookmark...");
        
        if (!this.currentUser) {
            this.showMessage("Please login to bookmark posts", "error");
            return;
        }
        
        const postId = button.dataset.id;
        const post = this.posts.find(p => p.id === postId);
        
        if (!post) {
            console.error("❌ Post not found:", postId);
            return;
        }
        
        const users = JSON.parse(localStorage.getItem("blogUsers")) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex === -1) {
            console.error("❌ User not found");
            return;
        }
        
        // Initialize bookmarkedPosts if needed
        if (!users[userIndex].bookmarkedPosts) {
            users[userIndex].bookmarkedPosts = [];
        }
        
        const bookmarkIndex = users[userIndex].bookmarkedPosts.indexOf(postId);
        
        if (bookmarkIndex > -1) {
            // Remove bookmark
            users[userIndex].bookmarkedPosts.splice(bookmarkIndex, 1);
            button.classList.remove("bookmarked");
            button.title = "Bookmark";
            this.showMessage("Bookmark removed", "info");
        } else {
            // Add bookmark
            users[userIndex].bookmarkedPosts.push(postId);
            button.classList.add("bookmarked");
            button.title = "Remove bookmark";
            
            // ===== NOTIFICATION =====
            if (post.authorId !== this.currentUser.id) {
                console.log("🔔 Creating bookmark notification...");
                
                if (typeof notifications !== 'undefined' && notifications.createNotification) {
                    notifications.createNotification('bookmark', post.authorId, {
                        postId: post.id,
                        postTitle: post.title
                    });
                } else {
                    this.createNotificationDirectly('bookmark', post.authorId, {
                        postId: post.id,
                        postTitle: post.title
                    });
                }
            }
            
            this.showMessage("Post bookmarked!", "success");
        }
        
        localStorage.setItem("blogUsers", JSON.stringify(users));
        this.currentUser = users[userIndex];
    }

    // ===== NOTIFICATION HELPER =====
    createNotificationDirectly(type, targetUserId, data) {
        console.log(`📨 Creating ${type} notification directly...`);
        
        const users = JSON.parse(localStorage.getItem("blogUsers")) || [];
        const targetIndex = users.findIndex(u => u.id === targetUserId);
        
        if (targetIndex === -1) {
            console.error("❌ Target user not found");
            return;
        }
        
        if (!users[targetIndex].notifications) {
            users[targetIndex].notifications = [];
        }
        
        const currentUser = this.currentUser;
        if (!currentUser) return;
        
        let message = '';
        if (type === 'like') {
            message = `<strong>${currentUser.firstName}</strong> liked your post "${data.postTitle}"`;
        } else if (type === 'bookmark') {
            message = `<strong>${currentUser.firstName}</strong> bookmarked your post "${data.postTitle}"`;
        }
        
        const notification = {
            id: 'notif_' + Date.now(),
            type: type,
            userId: currentUser.id,
            userName: currentUser.firstName + ' ' + currentUser.lastName,
            postId: data.postId,
            postTitle: data.postTitle,
            message: message,
            timestamp: new Date().toISOString(),
            isRead: false
        };
        
        users[targetIndex].notifications.unshift(notification);
        localStorage.setItem("blogUsers", JSON.stringify(users));
        
        console.log(`✅ Notification saved for: ${users[targetIndex].username}`);
        
        // Trigger UI update if it's the current user
        if (targetUserId === currentUser.id) {
            setTimeout(() => {
                if (typeof notifications !== 'undefined' && notifications.updateNotificationCount) {
                    notifications.updateNotificationCount();
                }
            }, 100);
        }
    }

    // ===== IMAGE UPLOAD =====
    setupImageUpload() {
        const uploadArea = document.getElementById("uploadArea");
        const fileInput = document.getElementById("postImage");
        
        if (!uploadArea || !fileInput) return;
        
        uploadArea.addEventListener("click", () => fileInput.click());
        
        fileInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            if (!file.type.match("image.*")) {
                this.showMessage("Please select an image file", "error");
                return;
            }
            
            if (file.size > 5 * 1024 * 1024) {
                this.showMessage("Image must be less than 5MB", "error");
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById("imagePreview");
                const uploadArea = document.getElementById("uploadArea");
                
                if (preview && uploadArea) {
                    preview.innerHTML = `
                        <div class="image-preview-container">
                            <img src="${e.target.result}" alt="Preview">
                            <button type="button" class="remove-image" onclick="blog.removeImage()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `;
                    uploadArea.style.display = "none";
                }
            };
            reader.readAsDataURL(file);
        });
    }

    removeImage() {
        const preview = document.getElementById("imagePreview");
        const uploadArea = document.getElementById("uploadArea");
        const fileInput = document.getElementById("postImage");
        
        if (preview) preview.innerHTML = "";
        if (uploadArea) uploadArea.style.display = "flex";
        if (fileInput) fileInput.value = "";
    }

    // ===== POST MANAGEMENT =====
    viewPost(postId) {
        console.log("👀 Viewing post:", postId);
        
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;
        
        // Create modal
        const modal = document.createElement("div");
        modal.className = "modal active";
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2><i class="fas fa-file-alt"></i> ${post.title}</h2>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body post-view" data-post-id="${post.id}">
                    <div class="post-meta">
                        <span class="post-category">${post.category}</span>
                        <span class="post-date">${this.formatDate(post.createdAt)}</span>
                        <span class="post-author">By ${post.authorName}</span>
                    </div>
                    
                    ${post.image ? `
                        <div class="post-image-large">
                            <img src="${post.image}" alt="${post.title}">
                        </div>
                    ` : ""}
                    
                    <div class="post-content-full">
                        ${post.content.replace(/\n/g, '<br>')}
                    </div>
                    
                    <div class="post-stats mt-3">
                        <span class="stat"><i class="fas fa-heart"></i> ${post.likes} likes</span>
                        <span class="stat"><i class="fas fa-eye"></i> ${post.views || 0} views</span>
                    </div>
                </div>
            </div>
        `;
        
        // Add styles
        if (!document.querySelector('#modal-styles')) {
            const style = document.createElement('style');
            style.id = 'modal-styles';
            style.textContent = `
                .modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 2000;
                    padding: 20px;
                }
                .modal.active { display: flex; }
                .modal-content {
                    background: white;
                    border-radius: 12px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                }
                .modal-header {
                    padding: 20px;
                    border-bottom: 1px solid #eee;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: sticky;
                    top: 0;
                    background: white;
                }
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                }
                .modal-body { padding: 20px; }
                .post-image-large img {
                    width: 100%;
                    max-height: 400px;
                    object-fit: cover;
                    border-radius: 8px;
                    margin: 15px 0;
                }
                .post-content-full {
                    line-height: 1.8;
                    font-size: 1.1rem;
                }
                .post-stats {
                    display: flex;
                    gap: 20px;
                    padding: 15px 0;
                    border-top: 1px solid #eee;
                }
                .stat {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    color: #666;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Close functionality
        modal.querySelector(".modal-close").addEventListener("click", () => {
            modal.remove();
        });
        
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        document.body.appendChild(modal);
        
        // Increment views
        post.views = (post.views || 0) + 1;
        localStorage.setItem("blogPosts", JSON.stringify(this.posts));
    }

    editPost(postId) {
        sessionStorage.setItem("editPostId", postId);
        window.location.href = "create-post.html";
    }

    deletePost(postId) {
        if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
            return;
        }
        
        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1) return;
        
        const post = this.posts[postIndex];
        
        // Check ownership
        if (post.authorId !== this.currentUser?.id) {
            this.showMessage("You can only delete your own posts", "error");
            return;
        }
        
        // Remove
        this.posts.splice(postIndex, 1);
        localStorage.setItem("blogPosts", JSON.stringify(this.posts));
        
        this.showMessage("Post deleted successfully", "success");
        
        // Reload
        setTimeout(() => this.loadPosts(), 500);
    }

    createPost(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            this.showMessage("Please login to create posts", "error");
            window.location.href = "index.html";
            return;
        }
        
        const title = document.getElementById("postTitle")?.value.trim() || "";
        const category = document.getElementById("postCategory")?.value || "";
        const content = document.getElementById("postContent")?.value.trim() || "";
        
        if (!title || !category || !content) {
            this.showMessage("Please fill in all required fields", "error");
            return;
        }
        
        // Get image
        let image = "";
        const imageInput = document.getElementById("postImage");
        if (imageInput?.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                image = e.target.result;
                this.savePostToStorage(title, category, content, image);
            };
            reader.readAsDataURL(imageInput.files[0]);
        } else {
            this.savePostToStorage(title, category, content, image);
        }
    }

    savePostToStorage(title, category, content, image) {
        const editPostId = sessionStorage.getItem("editPostId");
        
        if (editPostId) {
            // Update
            const postIndex = this.posts.findIndex(p => p.id === editPostId);
            if (postIndex !== -1) {
                this.posts[postIndex] = {
                    ...this.posts[postIndex],
                    title,
                    category,
                    content,
                    image: image || this.posts[postIndex].image,
                    updatedAt: new Date().toISOString()
                };
                
                localStorage.setItem("blogPosts", JSON.stringify(this.posts));
                sessionStorage.removeItem("editPostId");
                this.showMessage("Post updated successfully!", "success");
            }
        } else {
            // Create new
            const newPost = {
                id: "post_" + Date.now(),
                title,
                excerpt: content.substring(0, 150) + (content.length > 150 ? "..." : ""),
                content,
                category,
                tags: [],
                image,
                authorId: this.currentUser.id,
                authorName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
                authorUsername: this.currentUser.username,
                likes: 0,
                comments: [],
                views: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            this.posts.unshift(newPost);
            localStorage.setItem("blogPosts", JSON.stringify(this.posts));
            this.showMessage("Post published successfully!", "success");
        }
        
        setTimeout(() => {
            window.location.href = "my-posts.html";
        }, 1500);
    }

    // ===== CATEGORIES =====
    loadCategories() {
        const categoryFilter = document.getElementById("categoryFilter");
        const postCategory = document.getElementById("postCategory");
        
        const options = this.categories
            .map(cat => `<option value="${cat}">${cat}</option>`)
            .join("");
        
        if (categoryFilter) {
            categoryFilter.innerHTML = `<option value="all">All Categories</option>${options}`;
        }
        
        if (postCategory) {
            postCategory.innerHTML = `<option value="">Select Category</option>${options}`;
        }
    }

    // ===== UTILITIES =====
    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diff = now - date;
            const minutes = Math.floor(diff / 60000);
            const hours = Math.floor(diff / 3600000);
            const days = Math.floor(diff / 86400000);
            
            if (minutes < 1) return "Just now";
            if (minutes < 60) return `${minutes}m ago`;
            if (hours < 24) return `${hours}h ago`;
            if (days < 7) return `${days}d ago`;
            
            return date.toLocaleDateString();
        } catch {
            return "Recently";
        }
    }

    showMessage(message, type = "info") {
        console.log(`${type}: ${message}`);
        
        // Try auth system first
        if (typeof auth !== 'undefined' && auth.showMessage) {
            auth.showMessage(message, type);
        } 
        // Try notifications system
        else if (typeof auth !== 'undefined' && auth.showNotification) {
            auth.showNotification(message, type);
        }
        // Fallback
        else {
            alert(`${type}: ${message}`);
        }
    }
}

// ===== INITIALIZATION =====
let blog = null;

// Wait for everything to load
window.addEventListener('load', function() {
    console.log("🌐 Page fully loaded, starting BlogSystem...");
    
    try {
        blog = new BlogSystem();
        window.blog = blog;
        console.log("🎉 BlogSystem ready!");
    } catch (error) {
        console.error("💥 Critical BlogSystem error:", error);
        
        // Emergency blog object
        window.blog = {
            posts: [],
            loadPosts: function() {
                const container = document.getElementById('postsContainer');
                if (container) {
                    container.innerHTML = '<div class="empty-state"><h3>Blog is loading...</h3></div>';
                }
            }
        };
    }
});

// Make sure blog is available globally
if (typeof blog === 'undefined') {
    window.blog = {
        removeImage: function() {
            console.log("removeImage called");
        }
    };
}