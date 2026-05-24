const Dashboard = {
  currentTab: 'write',

  render() {
    const user = Store.getCurrentUser();
    if(!user) {
      return `<div style="text-align:center; padding:50px;"><h2>Please log in to view the dashboard</h2></div>`;
    }
    
    const allPosts = Store.getPosts();
    const userPosts = allPosts.filter(p => p.author === user.username);
    const totalLikes = userPosts.reduce((acc, post) => acc + post.likes.length, 0);
    const totalComments = userPosts.reduce((acc, post) => acc + post.comments.length, 0);
    
    return `
      <div class="fade-in">
        <div class="writer-dashboard-header">
          <h1>Writer Dashboard</h1>
          <p>Create, edit, and manage your stories with a beautiful writing experience.</p>
        </div>
        
        <div class="dashboard-stats">
          <div class="stat-card">
            <i class="fa-solid fa-pen-nib"></i>
            <div class="value">${userPosts.length}</div>
            <div class="label">Total Posts</div>
          </div>
          <div class="stat-card">
            <i class="fa-solid fa-comments"></i>
            <div class="value">${totalComments}</div>
            <div class="label">Total Comments</div>
          </div>
          <div class="stat-card">
            <i class="fa-solid fa-heart"></i>
            <div class="value">${totalLikes}</div>
            <div class="label">Total Likes</div>
          </div>
        </div>
        
        <!-- Tab Navigation -->
        <div class="dashboard-tabs">
          <button class="tab-btn ${this.currentTab === 'write' ? 'active' : ''}" onclick="Dashboard.switchTab('write')">
            <i class="fa-solid fa-feather"></i> Write a Story
          </button>
          <button class="tab-btn ${this.currentTab === 'manage' ? 'active' : ''}" onclick="Dashboard.switchTab('manage')">
            <i class="fa-solid fa-layer-group"></i> Manage Stories
          </button>
        </div>
        
        <!-- Tab Content Area -->
        <div id="dash-tab-content">
          ${this.currentTab === 'write' ? this.renderWriteTab() : this.renderManageTab(userPosts)}
        </div>
      </div>
    `;
  },

  switchTab(tab) {
    this.currentTab = tab;
    App.renderView('dashboard'); // Re-render the dashboard to show the new tab
  },

  renderWriteTab() {
    return `
      <div class="tab-content active fade-in">
        <div class="create-story-panel" style="width: 100%; max-width: 1200px; margin: 0 auto;">
          <h2><i class="fa-solid fa-leaf"></i> Write a New Story</h2>
          
          <div class="form-group">
            <label>Story Title</label>
            <input type="text" id="dash-post-title" class="form-control" placeholder="Enter an engaging title">
          </div>
          
          <div class="form-group">
            <label>Category</label>
            <select id="dash-post-category" class="form-control">
              <option value="Technology">Technology</option>
              <option value="Design">Design</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Coding">Coding</option>
              <option value="AI & Machine Learning">AI & Machine Learning</option>
              <option value="Web Development">Web Development</option>
              <option value="Mobile Development">Mobile Development</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Business">Business</option>
              <option value="Productivity">Productivity</option>
              <option value="Gaming">Gaming</option>
              <option value="Science">Science</option>
              <option value="Health & Fitness">Health & Fitness</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Featured Image URL (Optional)</label>
            <input type="text" id="dash-post-cover" class="form-control" placeholder="https://...">
          </div>
          
          <div class="form-group">
            <label>Story Content (HTML allowed)</label>
            <textarea id="dash-post-content" class="form-control" style="height:600px; font-size:1.1rem; line-height:1.6;" placeholder="Write your story here..."></textarea>
          </div>
          
          <button class="btn-primary" style="width:100%; margin-top:10px; font-size:1.1rem; padding:15px;" onclick="Dashboard.createPost()">
            Publish Story <i class="fa-solid fa-paper-plane" style="margin-left:5px;"></i>
          </button>
        </div>
      </div>
    `;
  },

  renderManageTab(userPosts) {
    if(userPosts.length === 0) {
      return `
        <div class="tab-content active fade-in">
          <div class="stories-panel">
            <div class="empty-state">
              <i class="fa-solid fa-feather"></i>
              <h3>No Stories Published Yet</h3>
              <p>Switch to the "Write a Story" tab to create your first post.</p>
              <button class="btn-primary" style="margin-top:20px;" onclick="Dashboard.switchTab('write')">Start Writing</button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="tab-content active fade-in">
        <div class="stories-panel">
          <h2><i class="fa-solid fa-book-open"></i> Your Published Stories</h2>
          
          <div class="dash-story-list" style="margin-top:20px;">
            ${userPosts.sort((a,b)=>b.timestamp-a.timestamp).map(p => `
              <div class="dash-story-item">
                <div style="cursor:pointer;" onclick="Blog.viewPost(${p.id})">
                  <div style="font-weight:600; font-size:1.2rem; color:var(--accent-blue); margin-bottom:5px;">${p.title}</div>
                  <div style="font-size:0.9rem; color:var(--text-secondary);">
                    ${new Date(p.timestamp).toLocaleDateString()} • 
                    <span style="display:inline-block; margin-left:10px;"><i class="fa-solid fa-heart" style="color:var(--accent-red);"></i> ${p.likes.length} Likes</span> • 
                    <span style="display:inline-block; margin-left:10px;"><i class="fa-solid fa-comment"></i> ${p.comments.length} Comments</span>
                  </div>
                </div>
                <button class="btn-icon" style="color:var(--accent-red); width:40px; height:40px;" onclick="Dashboard.deletePost(${p.id})" title="Delete">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },
  
  createPost() {
    const title = document.getElementById('dash-post-title').value.trim();
    const category = document.getElementById('dash-post-category').value;
    const coverImg = document.getElementById('dash-post-cover').value.trim();
    const content = document.getElementById('dash-post-content').value.trim();
    
    if(!title || !content) {
      UI.showToast('Title and content are required', 'error');
      return;
    }
    
    const user = Store.getCurrentUser();
    const newPost = {
      id: Date.now(),
      title,
      category,
      coverImg: coverImg || `https://source.unsplash.com/random/800x600/?${category.toLowerCase()}`,
      content: content.replace(/\n/g, '<br>'),
      author: user.username,
      authorAvatar: user.avatar,
      tags: [category],
      likes: [],
      dislikes: [],
      comments: [],
      timestamp: Date.now()
    };
    
    const posts = Store.getPosts();
    posts.unshift(newPost);
    Store.savePosts(posts);
    
    UI.showToast('Story published successfully!', 'success');
    this.switchTab('manage'); // Switch to manage tab so they can see their new post
  },
  
  deletePost(id) {
    if(confirm('Are you sure you want to delete this story? This action cannot be undone.')) {
      let posts = Store.getPosts();
      posts = posts.filter(p => p.id !== id);
      Store.savePosts(posts);
      UI.showToast('Story deleted', 'success');
      App.renderView('dashboard'); // Refresh dashboard
    }
  }
};
