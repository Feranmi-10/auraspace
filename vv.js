// ===== BLOG SYSTEM =====
class BlogSystem {
    constructor() {
        this.posts = JSON.parse(localStorage.getItem('blogPosts')) || this.getSamplePosts();
        this.categories = ['Technology', 'Programming', 'Lifestyle', 'Travel', 'Food', 'Education', 'Business', 'Health','Football','Sport'];
        this.currentUser = auth.getCurrentUser();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadPosts();
        this.loadCategories();
        this.setupImageUpload();
    }

    getSamplePosts() {
        return [
            {
                id: 'post_1',
                title: 'Getting Started with JavaScript',
                excerpt: 'Learn the basics of JavaScript programming language from scratch.',
                content: '# Getting Started with JavaScript\n\nJavaScript is a versatile programming language used for web development.',
                category: 'Programming',
                tags: ['javascript', 'beginners', 'tutorial'],
                image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                authorId: 'user_1',
                authorName: 'John Doe',
                authorUsername: 'johndoe',
                likes: 42,
                comments: [],
                views: 156,
                createdAt: '2024-01-15T10:30:00Z',
                updatedAt: '2024-01-15T10:30:00Z'
            },
            {
                id: 'post_2',
                title: 'Mastering CSS Grid Layout',
                excerpt: 'A comprehensive guide to CSS Grid for modern web layouts.',
                content: '# Mastering CSS Grid Layout\n\nCSS Grid is a powerful layout system available in CSS.',
                category: 'Technology',
                tags: ['css', 'grid', 'layout', 'responsive'],
                image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
                authorId: 'user_2',
                authorName: 'Jane Smith',
                authorUsername: 'janesmith',
                likes: 28,
                comments: [],
                views: 98,
                createdAt: '2024-01-10T14:20:00Z',
                updatedAt: '2024-01-10T14:20:00Z'
            }
        ];
    }

    setupEventListeners() {
        // Search
        const searchBtn = document.getElementById('searchBtn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.searchPosts());
        }

        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') this.searchPosts();
            });
        }

        // Filters
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.loadPosts());
        }

        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', () => this.loadPosts());
        }

        // Create post form
        const postForm = document.getElementById('postForm');
        if (postForm) {
            postForm.addEventListener('submit', (e) => this.createPost(e));
        }

        // Preview button
        const previewBtn = document.getElementById('previewBtn');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => this.showPreview());
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                window.location.href = 'dashboard.html';
            });
        }

        // Like, bookmark, and comment buttons (event delegation)
        document.addEventListener('click', (e) => {
            if (e.target.closest('.like-btn')) {
                this.handleLike(e.target.closest('.like-btn'));
            }
            
            if (e.target.closest('.bookmark-btn')) {
                this.handleBookmark(e.target.closest('.bookmark-btn'));
            }
            
            if (e.target.closest('.comment-btn')) {
                this.handleComment(e.target.closest('.comment-btn'));
            }
            
            // Edit and Delete buttons
            if (e.target.closest('.btn-edit')) {
                const postId = e.target.closest('.btn-edit').dataset.id;
                this.editPost(postId);
            }
            
            if (e.target.closest('.btn-danger')) {
                const postId = e.target.closest('.btn-danger').dataset.id;
                this.deletePost(postId);
            }
            
            // Read more buttons
            if (e.target.closest('.read-more-btn')) {
                const postId = e.target.closest('.read-more-btn').dataset.id;
                this.viewPost(postId);
            }
        });

        // Comment submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'commentForm') {
                e.preventDefault();
                const postId = e.target.closest('.post-view').dataset.postId;
                this.submitComment(e, postId);
            }
        });
    }

    setupImageUpload() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('postImage');
        
        if (uploadArea && fileInput) {
            // Click to upload
            uploadArea.addEventListener('click', () => {
                fileInput.click();
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => {
                this.previewImage(e);
            });
            
            // Drag and drop
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                
                if (e.dataTransfer.files.length) {
                    fileInput.files = e.dataTransfer.files;
                    this.previewImage({ target: fileInput });
                }
            });
        }
    }

    loadPosts() {
        const container = document.getElementById('postsContainer') || 
                         document.getElementById('myPostsContainer');
        if (!container) return;

        let filteredPosts = [...this.posts];
        
        // Filter by category
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter && categoryFilter.value !== 'all') {
            filteredPosts = filteredPosts.filter(post => post.category === categoryFilter.value);
        }

        // Filter by user (for my-posts page)
        if (window.location.pathname.includes('my-posts.html') && this.currentUser) {
            filteredPosts = filteredPosts.filter(post => post.authorId === this.currentUser.id);
        }

        // Sort posts
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            switch(sortFilter.value) {
                case 'newest':
                    filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    break;
                case 'oldest':
                    filteredPosts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                    break;
                case 'popular':
                    filteredPosts.sort((a, b) => b.likes - a.likes);
                    break;
            }
        }

        // Render posts
        if (filteredPosts.length === 0) {
            const isMyPosts = window.location.pathname.includes('my-posts.html');
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-${isMyPosts ? 'file-alt' : 'newspaper'}"></i>
                    <h3>No posts found</h3>
                    <p>${isMyPosts ? 'You haven\'t created any posts yet.' : 'Be the first to share something!'}</p>
                    ${isMyPosts ? 
                        `<a href="create-post.html" class="btn btn-primary mt-2">
                            <i class="fas fa-plus"></i> Create Your First Post
                        </a>` : 
                        `<a href="create-post.html" class="btn btn-primary mt-2">
                            <i class="fas fa-plus"></i> Create Post
                        </a>`
                    }
                </div>
            `;
        } else {
            container.innerHTML = filteredPosts.map(post => this.createPostCard(post)).join('');
        }
    }

    createPostCard(post) {
        const currentUser = this.currentUser;
        const isLiked = currentUser?.likedPosts?.includes(post.id);
        const isBookmarked = currentUser?.bookmarkedPosts?.includes(post.id);
        const isOwner = currentUser && post.authorId === currentUser.id;
        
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
                        <span class="post-date">${this.formatDate(post.createdAt)}</span>
                    </div>
                    
                    <h3 class="post-title">${post.title}</h3>
                    
                    <p class="post-excerpt">${post.excerpt}</p>
                    
                    ${post.tags && post.tags.length > 0 ? `
                        <div class="post-tags">
                            ${post.tags.slice(0, 3).map(tag => `<span class="post-tag">#${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    
                    <div class="post-actions">
                        <div class="action-buttons">
                            <button class="action-btn like-btn ${isLiked ? 'liked' : ''}" 
                                    data-id="${post.id}" 
                                    title="${isLiked ? 'Unlike' : 'Like'}">
                                <i class="fas fa-heart"></i> 
                                <span class="like-count">${post.likes || 0}</span>
                            </button>
                            <button class="action-btn bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" 
                                    data-id="${post.id}" 
                                    title="${isBookmarked ? 'Remove bookmark' : 'Bookmark'}">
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
                    ` : ''}
                </div>
            </article>
        `;
    }

    handleLike(button) {
        if (!this.currentUser) {
            auth.showMessage('Please login to like posts', 'error');
            return;
        }

        const postId = button.dataset.id;
        const postIndex = this.posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) return;

        const post = this.posts[postIndex];
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex === -1) return;

        // Initialize likedPosts array if not exists
        if (!users[userIndex].likedPosts) {
            users[userIndex].likedPosts = [];
        }

        // Check if already liked
        const likedIndex = users[userIndex].likedPosts.indexOf(postId);
        
        if (likedIndex > -1) {
            // Unlike
            users[userIndex].likedPosts.splice(likedIndex, 1);
            post.likes = Math.max(0, (post.likes || 0) - 1);
            button.classList.remove('liked');
            button.querySelector('i').className = 'fas fa-heart';
            button.title = 'Like';
            auth.showMessage('Post unliked', 'info');
        } else {
            // Like
            users[userIndex].likedPosts.push(postId);
            post.likes = (post.likes || 0) + 1;
            button.classList.add('liked');
            button.querySelector('i').className = 'fas fa-heart';
            button.title = 'Unlike';
            button.classList.add('pulse');
            setTimeout(() => button.classList.remove('pulse'), 500);
            auth.showMessage('Post liked!', 'success');
        }
        
        // Update like count
        button.querySelector('.like-count').textContent = post.likes;

        // Save changes
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
        localStorage.setItem('blogUsers', JSON.stringify(users));
        
        // Update current user data
        this.currentUser = users[userIndex];
    }

    handleBookmark(button) {
        if (!this.currentUser) {
            auth.showMessage('Please login to bookmark posts', 'error');
            return;
        }

        const postId = button.dataset.id;
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex === -1) return;

        // Initialize bookmarkedPosts array if not exists
        if (!users[userIndex].bookmarkedPosts) {
            users[userIndex].bookmarkedPosts = [];
        }
        
        const bookmarkIndex = users[userIndex].bookmarkedPosts.indexOf(postId);
        
        if (bookmarkIndex > -1) {
            // Remove bookmark
            users[userIndex].bookmarkedPosts.splice(bookmarkIndex, 1);
            button.classList.remove('bookmarked');
            button.title = 'Bookmark';
            auth.showMessage('Bookmark removed', 'info');
        } else {
            // Add bookmark
            users[userIndex].bookmarkedPosts.push(postId);
            button.classList.add('bookmarked');
            button.title = 'Remove bookmark';
            auth.showMessage('Post bookmarked!', 'success');
        }

        localStorage.setItem('blogUsers', JSON.stringify(users));
        this.currentUser = users[userIndex];
    }

    handleComment(button) {
        const postId = button.dataset.id;
        this.viewPost(postId);
    }

    editPost(postId) {
        // Store post ID to edit and redirect to create page
        sessionStorage.setItem('editPostId', postId);
        window.location.href = 'create-post.html';
    }

    deletePost(postId) {
        if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
            return;
        }

        // Find post index
        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1) return;

        // Check if user owns the post
        const post = this.posts[postIndex];
        if (post.authorId !== this.currentUser?.id) {
            auth.showMessage('You can only delete your own posts', 'error');
            return;
        }

        // Remove post
        this.posts.splice(postIndex, 1);
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
        
        // Remove from user's posts array
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex > -1) {
            const postIndexInUser = users[userIndex].posts?.indexOf(postId);
            if (postIndexInUser > -1) {
                users[userIndex].posts.splice(postIndexInUser, 1);
                localStorage.setItem('blogUsers', JSON.stringify(users));
            }
        }

        auth.showMessage('Post deleted successfully', 'success');
        
        // Reload posts
        setTimeout(() => {
            this.loadPosts();
        }, 500);
    }

    viewPost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        // Create post view modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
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
                    ` : ''}
                    
                    <div class="post-content-full">
                        ${post.content}
                    </div>
                    
                    ${post.tags && post.tags.length > 0 ? `
                        <div class="post-tags mt-3">
                            <strong>Tags:</strong>
                            ${post.tags.map(tag => `<span class="post-tag">#${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    
                    <div class="post-stats mt-3">
                        <span class="stat"><i class="fas fa-heart"></i> ${post.likes} likes</span>
                        <span class="stat"><i class="fas fa-eye"></i> ${post.views} views</span>
                        <span class="stat"><i class="fas fa-comment"></i> ${post.comments?.length || 0} comments</span>
                    </div>
                    
                    <div class="comments-section mt-4">
                        <h3><i class="fas fa-comments"></i> Comments</h3>
                        
                        <form id="commentForm" class="comment-form mt-2">
                            <textarea placeholder="Write a comment..." rows="3" required></textarea>
                            <button type="submit" class="btn btn-primary mt-2">
                                <i class="fas fa-paper-plane"></i> Post Comment
                            </button>
                        </form>
                        
                        <div class="comments-list mt-3">
                            ${post.comments && post.comments.length > 0 ? 
                                post.comments.map(comment => `
                                    <div class="comment">
                                        <div class="comment-header">
                                            <span class="comment-author">${comment.authorName}</span>
                                            <span class="comment-date">${this.formatDate(comment.createdAt)}</span>
                                        </div>
                                        <div class="comment-text">${comment.text}</div>
                                    </div>
                                `).join('') : 
                                '<p class="text-center">No comments yet. Be the first to comment!</p>'
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.7);
                display: none;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                padding: 20px;
            }
            .modal.active {
                display: flex;
                animation: fadeIn 0.3s ease;
            }
            .modal-content {
                background: white;
                border-radius: 12px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                position: relative;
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
                z-index: 1;
            }
            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #666;
            }
            .modal-body {
                padding: 20px;
            }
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
                border-bottom: 1px solid #eee;
            }
            .stat {
                display: flex;
                align-items: center;
                gap: 5px;
                color: #666;
            }
            .comment {
                background: #f8f9fa;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 10px;
            }
            .comment-header {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                font-size: 0.9rem;
            }
            .comment-author {
                font-weight: bold;
                color: var(--primary-color);
            }
            .comment-date {
                color: #888;
            }
        `;
        document.head.appendChild(style);

        // Add close functionality
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.parentNode) {
                modal.remove();
            }
        });

        document.body.appendChild(modal);

        // Increment views
        post.views = (post.views || 0) + 1;
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
    }

    submitComment(e, postId) {
        e.preventDefault();
        
        if (!this.currentUser) {
            auth.showMessage('Please login to comment', 'error');
            return;
        }

        const textarea = e.target.querySelector('textarea');
        const text = textarea.value.trim();
        
        if (!text) {
            auth.showMessage('Please enter a comment', 'error');
            return;
        }

        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1) return;

        const post = this.posts[postIndex];
        
        // Initialize comments array if not exists
        if (!post.comments) {
            post.comments = [];
        }

        const newComment = {
            id: 'comment_' + Date.now(),
            postId,
            authorId: this.currentUser.id,
            authorName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
            text,
            createdAt: new Date().toISOString()
        };

        post.comments.unshift(newComment);
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));

        // Update comment count in the post card
        const commentCountElement = document.querySelector(`.post-card[data-id="${postId}"] .comment-btn span`);
        if (commentCountElement) {
            commentCountElement.textContent = post.comments.length;
        }

        // Update the comments list in the modal
        const commentsList = document.querySelector(`.post-view[data-post-id="${postId}"] .comments-list`);
        if (commentsList) {
            const commentElement = `
                <div class="comment">
                    <div class="comment-header">
                        <span class="comment-author">${newComment.authorName}</span>
                        <span class="comment-date">Just now</span>
                    </div>
                    <div class="comment-text">${newComment.text}</div>
                </div>
            `;
            
            if (commentsList.querySelector('.text-center')) {
                commentsList.innerHTML = commentElement;
            } else {
                commentsList.insertAdjacentHTML('afterbegin', commentElement);
            }
        }

        textarea.value = '';
        auth.showMessage('Comment added successfully', 'success');
    }

    createPost(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            auth.showMessage('Please login to create posts', 'error');
            window.location.href = 'index.html';
            return;
        }

        const title = document.getElementById('postTitle').value.trim();
        const category = document.getElementById('postCategory').value;
        const tagsInput = document.getElementById('postTags').value.trim();
        const content = document.getElementById('postContent').value.trim();
        const imageInput = document.getElementById('postImage');
        
        // Validation
        if (!title || !category || !content) {
            auth.showMessage('Please fill in all required fields', 'error');
            return;
        }

        if (title.length < 5) {
            auth.showMessage('Title must be at least 5 characters', 'error');
            return;
        }

        if (content.length < 50) {
            auth.showMessage('Content must be at least 50 characters', 'error');
            return;
        }

        // Process tags
        const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

        // Process image
        let image = '';
        if (imageInput.files && imageInput.files[0]) {
            const file = imageInput.files[0];
            
            // Validate file size (5MB max)
            if (file.size > 5 * 1024 * 1024) {
                auth.showMessage('Image must be less than 5MB', 'error');
                return;
            }
            
            // Validate file type
            if (!file.type.match('image.*')) {
                auth.showMessage('Please select an image file', 'error');
                return;
            }
            
            // Convert to base64
            const reader = new FileReader();
            reader.onload = (e) => {
                image = e.target.result;
                this.savePost(title, category, tags, content, image);
            };
            reader.readAsDataURL(file);
        } else {
            this.savePost(title, category, tags, content, image);
        }
    }

    savePost(title, category, tags, content, image) {
        // Check if editing existing post
        const editPostId = sessionStorage.getItem('editPostId');
        
        if (editPostId) {
            // Update existing post
            const postIndex = this.posts.findIndex(p => p.id === editPostId);
            if (postIndex !== -1) {
                this.posts[postIndex] = {
                    ...this.posts[postIndex],
                    title,
                    category,
                    tags,
                    content,
                    excerpt: content.substring(0, 150) + (content.length > 150 ? '...' : ''),
                    image: image || this.posts[postIndex].image,
                    updatedAt: new Date().toISOString()
                };
                
                localStorage.setItem('blogPosts', JSON.stringify(this.posts));
                sessionStorage.removeItem('editPostId');
                auth.showMessage('Post updated successfully!', 'success');
            }
        } else {
            // Create new post
            const newPost = {
                id: 'post_' + Date.now(),
                title,
                excerpt: content.substring(0, 150) + (content.length > 150 ? '...' : ''),
                content,
                category,
                tags,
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
            localStorage.setItem('blogPosts', JSON.stringify(this.posts));

            // Add to user's posts
            const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
            const userIndex = users.findIndex(u => u.id === this.currentUser.id);
            if (userIndex > -1) {
                if (!users[userIndex].posts) users[userIndex].posts = [];
                users[userIndex].posts.push(newPost.id);
                localStorage.setItem('blogUsers', JSON.stringify(users));
            }

            auth.showMessage('Post published successfully!', 'success');
        }

        // Redirect after success
        setTimeout(() => {
            window.location.href = 'my-posts.html';
        }, 1500);
    }

    previewImage(e) {
        const file = e.target.files[0];
        const preview = document.getElementById('imagePreview');
        const uploadArea = document.getElementById('uploadArea');
        
        if (!file) return;

        // Validate file
        if (!file.type.match('image.*')) {
            auth.showMessage('Please select an image file', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            auth.showMessage('Image must be less than 5MB', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML = `
                <div class="image-preview-container">
                    <img src="${e.target.result}" alt="Preview">
                    <button type="button" class="remove-image" onclick="blog.removeImage()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            uploadArea.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    removeImage() {
        const preview = document.getElementById('imagePreview');
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('postImage');
        
        preview.innerHTML = '';
        uploadArea.style.display = 'flex';
        fileInput.value = '';
    }

    showPreview() {
        const title = document.getElementById('postTitle').value.trim() || 'Untitled Post';
        const content = document.getElementById('postContent').value.trim() || 'No content yet.';
        
        const previewContent = `
            <div class="post-preview">
                <h1>${title}</h1>
                <div class="preview-meta">
                    <span class="preview-date">${new Date().toLocaleDateString()}</span>
                    <span class="preview-author">By ${this.currentUser?.firstName || 'Anonymous'}</span>
                </div>
                <div class="preview-content">
                    ${content}
                </div>
            </div>
        `;
        
        // Create preview modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2><i class="fas fa-eye"></i> Post Preview</h2>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${previewContent}
                </div>
            </div>
        `;
        
        // Add close functionality
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
        document.body.appendChild(modal);
    }

    searchPosts() {
        const query = document.getElementById('searchInput').value.toLowerCase().trim();
        const container = document.getElementById('postsContainer');
        
        if (!query) {
            this.loadPosts();
            return;
        }

        const filteredPosts = this.posts.filter(post => 
            post.title.toLowerCase().includes(query) ||
            post.excerpt.toLowerCase().includes(query) ||
            post.content.toLowerCase().includes(query) ||
            post.tags.some(tag => tag.toLowerCase().includes(query)) ||
            post.authorName.toLowerCase().includes(query) ||
            post.category.toLowerCase().includes(query)
        );

        if (container) {
            if (filteredPosts.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <h3>No results found</h3>
                        <p>Try different keywords</p>
                    </div>
                `;
            } else {
                container.innerHTML = filteredPosts.map(post => this.createPostCard(post)).join('');
            }
        }
    }

    loadCategories() {
        const categoryFilter = document.getElementById('categoryFilter');
        const postCategory = document.getElementById('postCategory');
        
        const categoryOptions = `
            <option value="">Select Category</option>
            <option value="all">All Categories</option>
            ${this.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
        `;
        
        if (categoryFilter) {
            categoryFilter.innerHTML = categoryOptions;
        }
        
        if (postCategory) {
            postCategory.innerHTML = categoryOptions.replace('<option value="all">All Categories</option>', '');
            
            // Check if editing a post
            const editPostId = sessionStorage.getItem('editPostId');
            if (editPostId) {
                const post = this.posts.find(p => p.id === editPostId);
                if (post) {
                    document.getElementById('postTitle').value = post.title;
                    document.getElementById('postCategory').value = post.category;
                    document.getElementById('postTags').value = post.tags?.join(', ') || '';
                    document.getElementById('postContent').value = post.content;
                    
                    if (post.image) {
                        const preview = document.getElementById('imagePreview');
                        const uploadArea = document.getElementById('uploadArea');
                        preview.innerHTML = `
                            <div class="image-preview-container">
                                <img src="${post.image}" alt="Preview">
                                <button type="button" class="remove-image" onclick="blog.removeImage()">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        `;
                        uploadArea.style.display = 'none';
                    }
                    
                    // Update page title
                    document.querySelector('.page-header h1').innerHTML = '<i class="fas fa-edit"></i> Edit Post';
                }
            }
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: diffDays >= 365 ? 'numeric' : undefined
        });
    }
}

// Initialize blog system
const blog = new BlogSystem();