const Blog = {
  renderFeed(filterCategory = null, searchQuery = null) {
    let posts = Store.getPosts();
    
    if (filterCategory) {
      posts = posts.filter(p => p.category === filterCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      posts = posts.filter(p => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)));
    }
    
    posts.sort((a, b) => b.timestamp - a.timestamp);
    
    let html = `<div class="post-grid">`;
    if (posts.length === 0) {
      html += `<p style="grid-column: 1/-1; text-align:center; color:var(--text-secondary); margin-top:50px;">No posts found.</p>`;
    }
    
    posts.forEach(post => {
      html += `
        <article class="post-card">
          <img src="${post.coverImg || 'https://via.placeholder.com/600x300'}" alt="Cover" class="post-cover" onclick="Blog.viewPost(${post.id})" style="cursor:pointer;">
          <div class="post-content-wrap">
            <span class="post-category" onclick="App.filterCategory('${post.category}')" style="cursor:pointer;">${post.category || 'General'}</span>
            <h3 class="post-title" onclick="Blog.viewPost(${post.id})">${post.title}</h3>
            <p class="post-excerpt">${post.content.substring(0, 120).replace(/<[^>]+>/g, '')}...</p>
            <div class="post-meta">
              <div class="post-author" onclick="App.renderView('profile', '${post.author}')" style="cursor:pointer;">
                <img src="${post.authorAvatar}" class="post-author-img">
                <span style="font-size:0.9rem; font-weight:600;">${post.author}</span>
              </div>
              <div class="post-stats">
                <div class="stat-item" onclick="Social.toggleLike(${post.id})">
                  <i class="fa-${post.likes.includes(Store.getCurrentUser()?.username) ? 'solid' : 'regular'} fa-heart" style="color:${post.likes.includes(Store.getCurrentUser()?.username) ? 'var(--accent-red)' : ''}"></i> ${post.likes.length}
                </div>
                <div class="stat-item" onclick="Blog.viewPost(${post.id})">
                  <i class="fa-regular fa-comment"></i> ${post.comments.length}
                </div>
                <div class="stat-item" onclick="Social.toggleBookmark(${post.id})">
                  <i class="fa-${Social.isBookmarked(post.id) ? 'solid' : 'regular'} fa-bookmark" style="color:${Social.isBookmarked(post.id) ? 'var(--accent-purple)' : ''}"></i>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    });
    
    html += `</div>`;
    return html;
  },

  viewPost(id) {
    const post = Store.getPosts().find(p => p.id === id);
    if(!post) return;
    
    const isLiked = post.likes.includes(Store.getCurrentUser()?.username);
    const isBookmarked = Social.isBookmarked(id);
    
    const html = `
      <div class="single-post-view fade-in">
        <img src="${post.coverImg || 'https://via.placeholder.com/800x400'}" class="post-header-img">
        <span class="post-category" onclick="App.filterCategory('${post.category}')" style="cursor:pointer;">${post.category || 'General'}</span>
        <h1 class="single-post-title">${post.title}</h1>
        <div class="single-post-meta">
          <div class="post-author" onclick="App.renderView('profile', '${post.author}')" style="cursor:pointer;">
            <img src="${post.authorAvatar}" class="post-author-img">
            <strong>${post.author}</strong>
          </div>
          <span>•</span>
          <span>${new Date(post.timestamp).toLocaleDateString()}</span>
          <span>•</span>
          <div class="stat-item" onclick="Social.toggleLike(${post.id}, true)">
            <i class="fa-${isLiked ? 'solid' : 'regular'} fa-heart" style="color:${isLiked ? 'var(--accent-red)' : ''}"></i> ${post.likes.length}
          </div>
          <div class="stat-item" onclick="Social.toggleBookmark(${post.id}, true)">
            <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark" style="color:${isBookmarked ? 'var(--accent-purple)' : ''}"></i>
          </div>
          ${Store.getCurrentUser()?.username === post.author ? `<div class="stat-item" onclick="Blog.deletePost(${post.id})" style="margin-left:auto; color:var(--accent-red)"><i class="fa-solid fa-trash"></i> Delete</div>` : ''}
        </div>
        
        <div class="single-post-body">
          ${post.content}
        </div>
        
        <div class="comments-section">
          <h3>Comments (${post.comments.length})</h3>
          <div class="comment-input-area" style="margin-top:20px;">
            <textarea id="new-comment-${post.id}" placeholder="What are your thoughts?"></textarea>
            <button class="btn-primary" style="align-self:flex-end;" onclick="Social.addComment(${post.id})">Post Comment</button>
          </div>
          <div class="comment-list">
            ${post.comments.sort((a,b)=>b.timestamp-a.timestamp).map(c => `
              <div class="comment-item">
                <div class="comment-header">
                  <div class="comment-author" onclick="App.renderView('profile', '${c.user}')" style="cursor:pointer;">
                    <i class="fa-solid fa-user-circle"></i> ${c.user}
                  </div>
                  <small style="color:var(--text-secondary)">${new Date(c.timestamp).toLocaleString()}</small>
                </div>
                <div class="comment-body">${c.text}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('view-container').innerHTML = html;
    window.scrollTo(0,0);
  },
  
  showCreatePostModal() {
    const html = `
      <div class="form-group">
        <label>Title</label>
        <input type="text" id="post-title" class="form-control" placeholder="Post Title">
      </div>
      <div class="form-group">
        <label>Category</label>
        <select id="post-category" class="form-control">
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
        <label>Cover Image URL (Optional)</label>
        <input type="text" id="post-cover" class="form-control" placeholder="https://images.unsplash.com/...">
      </div>
      <div class="form-group">
        <label>Content (HTML tags allowed)</label>
        <textarea id="post-content" class="form-control" style="height:200px;" placeholder="Write your thoughts here..."></textarea>
      </div>
      <button class="btn-primary" style="width:100%; margin-top:10px;" onclick="Blog.createPost()">Publish Post <i class="fa-solid fa-paper-plane"></i></button>
    `;
    UI.showModal('Create New Post', html);
  },
  
  createPost() {
    const title = document.getElementById('post-title').value.trim();
    const category = document.getElementById('post-category').value;
    const coverImg = document.getElementById('post-cover').value.trim();
    const content = document.getElementById('post-content').value.trim();
    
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
      content: content.replace(/\n/g, '<br>'), // Simple newline to HTML break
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
    
    UI.closeModal();
    UI.showToast('Post published successfully!', 'success');
    App.renderView('home');
  },
  
  deletePost(id) {
    if(confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      let posts = Store.getPosts();
      posts = posts.filter(p => p.id !== id);
      Store.savePosts(posts);
      UI.showToast('Post deleted', 'success');
      App.renderView('home');
    }
  }
};
