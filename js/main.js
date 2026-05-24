const App = {
  currentView: 'home',

  init() {
    UI.loadTheme();
    Auth.init();
    this.bindEvents();
    this.renderSidebarWidgets();
    const user = Store.getCurrentUser();
    this.renderView(user ? 'home' : 'landing');
  },

  bindEvents() {
    // Nav links
    document.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = e.currentTarget.dataset.view;
        if(view) {
          this.renderView(view);
        }
      });
    });

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', UI.toggleTheme);

    // Search
    const searchInput = document.getElementById('global-search');
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim();
      if(q.length > 2) {
         if(this.currentView !== 'home') this.renderView('home');
         document.getElementById('view-container').innerHTML = `<h2 style="margin-bottom:20px;">Search Results for "${q}"</h2>` + Blog.renderFeed(null, q);
      } else if (q.length === 0) {
         this.renderView('home');
      }
    });
  },

  renderView(view, param = null) {
    this.currentView = view;
    const container = document.getElementById('view-container');
    
    // Update active nav link
    document.querySelectorAll('.nav-item').forEach(link => {
      link.classList.remove('active');
      if(link.dataset.view === view) {
        link.classList.add('active');
      }
    });

    switch(view) {
      case 'landing':
        container.innerHTML = this.renderLanding();
        break;
      case 'home':
        container.innerHTML = `<h2 style="margin-bottom:20px;"><i class="fa-solid fa-house"></i> Home Feed</h2>` + Blog.renderFeed();
        break;
      case 'trending':
        const originalPosts = Store.getPosts();
        const trendingPosts = [...originalPosts].sort((a,b) => b.likes.length - a.likes.length);
        Store.savePosts(trendingPosts); // Trick to reuse renderFeed logic
        container.innerHTML = `<h2 style="margin-bottom:20px;"><i class="fa-solid fa-fire" style="color:var(--accent-red);"></i> Trending Now</h2>` + Blog.renderFeed();
        Store.savePosts(originalPosts); // Restore
        break;
      case 'bookmarks':
        container.innerHTML = Social.renderBookmarks();
        break;
      case 'dashboard':
        container.innerHTML = Dashboard.render();
        break;
      case 'profile':
        container.innerHTML = this.renderProfile(param || Store.getCurrentUser()?.username);
        break;
      default:
        container.innerHTML = Blog.renderFeed();
    }
    
    // Refresh sidebar to reflect any state changes
    this.renderSidebarWidgets();
  },

  renderLanding() {
    return `
      <div class="landing-hero fade-in">
        <h1 class="landing-title">NovaInk</h1>
        <p class="landing-tagline">The premier platform for futuristic writers, thinkers, and creators.</p>
        <div class="landing-buttons">
          <button class="btn-secondary" style="padding:15px 30px; font-size:1.2rem;" onclick="App.renderView('home')">Start Reading</button>
          <button class="btn-primary" style="padding:15px 30px; font-size:1.2rem;" onclick="Auth.showSignupModal()">Start Writing</button>
        </div>
        
        <div class="landing-features">
          <div class="feature-card">
            <i class="fa-solid fa-pen-fancy"></i>
            <h3>Focus Mode Editor</h3>
            <p>Write your stories in a clean, distraction-free environment designed to keep you in the flow.</p>
          </div>
          <div class="feature-card">
            <i class="fa-solid fa-moon"></i>
            <h3>Dark-Mode First</h3>
            <p>A beautiful, futuristic dark UI with neon accents that is easy on the eyes and looks stunning.</p>
          </div>
          <div class="feature-card">
            <i class="fa-solid fa-users"></i>
            <h3>Community Driven</h3>
            <p>Like, comment, and follow other authors. Build your audience and connect with other writers.</p>
          </div>
        </div>
      </div>
    `;
  },

  filterCategory(cat) {
    this.currentView = 'home';
    const container = document.getElementById('view-container');
    container.innerHTML = `<h2 style="margin-bottom:20px;">Category: ${cat}</h2>` + Blog.renderFeed(cat);
  },

  renderProfile(username) {
    if(!username) return `<div style="text-align:center; padding:50px;"><h2>User not found</h2></div>`;
    
    const users = Store.getUsers();
    let user = users.find(u => u.username === username);
    if(!user) {
      user = { username, avatar: `https://i.pravatar.cc/150?u=${username}`, bio: "No bio available.", followers: [], following: [] };
    }
    
    const posts = Store.getPosts().filter(p => p.author === username);
    const currentUser = Store.getCurrentUser();
    const isSelf = currentUser && currentUser.username === username;
    const isFollowing = currentUser && users.find(u => u.username === currentUser.username)?.following.includes(username);
    
    const originalPosts = Store.getPosts();
    Store.savePosts(posts); // temporary injection for Blog.renderFeed
    const feedHtml = Blog.renderFeed();
    Store.savePosts(originalPosts);
    
    return `
      <div class="fade-in">
        <div style="background:var(--bg-glass); border:1px solid var(--border-color); border-radius:20px; padding:30px; margin-bottom:30px; text-align:center; position:relative; overflow:hidden;">
          <div style="position:absolute; top:0; left:0; width:100%; height:100px; background:linear-gradient(90deg, var(--accent-blue), var(--accent-purple)); opacity:0.2;"></div>
          <img src="${user.avatar}" style="width:120px; height:120px; border-radius:50%; border:4px solid var(--bg-color); margin-bottom:15px; position:relative; z-index:2;">
          <h2 style="position:relative; z-index:2;">${user.username}</h2>
          <p style="color:var(--text-secondary); margin:10px 0; position:relative; z-index:2;">${user.bio}</p>
          <div style="display:flex; justify-content:center; gap:30px; margin-top:20px; position:relative; z-index:2;">
            <div style="text-align:center;"><div style="font-size:1.5rem; font-weight:800; color:var(--text-primary);">${posts.length}</div><div style="font-size:0.8rem; color:var(--text-secondary); text-transform:uppercase;">Posts</div></div>
            <div style="text-align:center;"><div style="font-size:1.5rem; font-weight:800; color:var(--text-primary);">${user.followers.length}</div><div style="font-size:0.8rem; color:var(--text-secondary); text-transform:uppercase;">Followers</div></div>
            <div style="text-align:center;"><div style="font-size:1.5rem; font-weight:800; color:var(--text-primary);">${user.following.length}</div><div style="font-size:0.8rem; color:var(--text-secondary); text-transform:uppercase;">Following</div></div>
          </div>
          ${!isSelf ? `
            <button class="${isFollowing ? 'btn-secondary' : 'btn-primary'}" style="margin-top:25px; min-width:150px; position:relative; z-index:2;" onclick="App.toggleFollow('${username}')">
              ${isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          ` : `<button class="btn-secondary" style="margin-top:25px; position:relative; z-index:2;" onclick="App.showEditProfileModal()"><i class="fa-solid fa-pen"></i> Edit Profile</button>`}
        </div>
        
        <h3>Posts by ${user.username}</h3>
        <br>
        ${feedHtml}
      </div>
    `;
  },
  showEditProfileModal() {
    const currentUser = Store.getCurrentUser();
    if(!currentUser) return;
    const users = Store.getUsers();
    const user = users.find(u => u.username === currentUser.username);
    
    const html = `
      <div class="form-group">
        <label>Profile Picture URL</label>
        <input type="text" id="edit-avatar" class="form-control" value="${user.avatar}">
      </div>
      <div class="form-group">
        <label>Bio</label>
        <textarea id="edit-bio" class="form-control" style="height:100px;">${user.bio}</textarea>
      </div>
      <button class="btn-primary" style="width:100%" onclick="App.saveProfile()">Save Changes</button>
    `;
    UI.showModal('Edit Profile', html);
  },

  saveProfile() {
    const avatarUrl = document.getElementById('edit-avatar').value.trim();
    const bioText = document.getElementById('edit-bio').value.trim();
    
    if(!avatarUrl) {
      UI.showToast('Avatar URL cannot be empty', 'error');
      return;
    }
    
    const currentUser = Store.getCurrentUser();
    const users = Store.getUsers();
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    
    if(userIndex > -1) {
      users[userIndex].avatar = avatarUrl;
      users[userIndex].bio = bioText;
      Store.saveUsers(users);
      Store.setCurrentUser({ username: currentUser.username, avatar: avatarUrl });
      
      Auth.init(); // Refresh header avatar
      
      UI.closeModal();
      UI.showToast('Profile updated successfully!', 'success');
      this.renderView('profile');
    }
  },
  
  toggleFollow(targetUsername) {
    const currentUser = Store.getCurrentUser();
    if(!currentUser) {
      UI.showToast('Please log in to follow users', 'warning');
      return;
    }
    
    const users = Store.getUsers();
    const current = users.find(u => u.username === currentUser.username);
    const target = users.find(u => u.username === targetUsername);
    
    if(!target) {
      // Mocked user fallback
      users.push({ username: targetUsername, password: 'password', avatar: `https://i.pravatar.cc/150?u=${targetUsername}`, bio: "Auto generated.", followers: [], following: [] });
      Store.saveUsers(users);
      this.toggleFollow(targetUsername); // Retry
      return;
    }
    
    const index = current.following.indexOf(targetUsername);
    if(index > -1) {
      current.following.splice(index, 1);
      target.followers.splice(target.followers.indexOf(current.username), 1);
      UI.showToast(`Unfollowed ${targetUsername}`);
    } else {
      current.following.push(targetUsername);
      target.followers.push(current.username);
      UI.showToast(`Following ${targetUsername}`, 'success');
    }
    
    Store.saveUsers(users);
    this.renderView('profile', targetUsername);
  },

  renderSidebarWidgets() {
    const posts = Store.getPosts();
    
    // Categories
    const categories = [...new Set(posts.map(p => p.category).filter(Boolean))];
    const catList = document.getElementById('categories-list');
    if(catList) {
      catList.innerHTML = categories.map(cat => `<li onclick="App.filterCategory('${cat}')">${cat}</li>`).join('');
    }
    
    // Featured Posts
    const featured = [...posts].sort((a,b) => b.likes.length - a.likes.length).slice(0, 3);
    const featuredList = document.getElementById('featured-posts-list');
    if(featuredList) {
      featuredList.innerHTML = featured.map(p => `
        <div class="featured-item" onclick="Blog.viewPost(${p.id})">
          <img src="${p.coverImg}" class="featured-img">
          <div class="featured-info">
            <div class="title">${p.title.length > 40 ? p.title.substring(0,40)+'...' : p.title}</div>
            <div class="meta">${new Date(p.timestamp).toLocaleDateString()}</div>
          </div>
        </div>
      `).join('');
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
