const Social = {
  toggleLike(postId, isSingleView = false) {
    const user = Store.getCurrentUser();
    if(!user) {
      UI.showToast('Please log in to like posts', 'warning');
      return;
    }
    
    const posts = Store.getPosts();
    const postIndex = posts.findIndex(p => p.id === postId);
    if(postIndex === -1) return;
    
    const post = posts[postIndex];
    const userIndex = post.likes.indexOf(user.username);
    
    if(userIndex > -1) {
      post.likes.splice(userIndex, 1);
    } else {
      post.likes.push(user.username);
    }
    
    Store.savePosts(posts);
    
    if(isSingleView) {
      Blog.viewPost(postId);
    } else {
      App.renderView(App.currentView);
    }
  },
  
  addComment(postId) {
    const user = Store.getCurrentUser();
    if(!user) {
      UI.showToast('Please log in to comment', 'warning');
      return;
    }
    
    const input = document.getElementById(`new-comment-${postId}`);
    const text = input.value.trim();
    if(!text) return;
    
    const posts = Store.getPosts();
    const post = posts.find(p => p.id === postId);
    if(!post) return;
    
    post.comments.push({
      id: Date.now(),
      user: user.username,
      text: text,
      timestamp: Date.now()
    });
    
    Store.savePosts(posts);
    UI.showToast('Comment added', 'success');
    Blog.viewPost(postId);
  },
  
  isBookmarked(postId) {
    const user = Store.getCurrentUser();
    if(!user) return false;
    const bookmarks = Store.getBookmarks();
    return bookmarks[user.username] && bookmarks[user.username].includes(postId);
  },
  
  toggleBookmark(postId, isSingleView = false) {
    const user = Store.getCurrentUser();
    if(!user) {
      UI.showToast('Please log in to bookmark', 'warning');
      return;
    }
    
    const bookmarks = Store.getBookmarks();
    if(!bookmarks[user.username]) bookmarks[user.username] = [];
    
    const userBookmarks = bookmarks[user.username];
    const index = userBookmarks.indexOf(postId);
    
    if(index > -1) {
      userBookmarks.splice(index, 1);
      UI.showToast('Removed from bookmarks');
    } else {
      userBookmarks.push(postId);
      UI.showToast('Added to bookmarks', 'success');
    }
    
    Store.saveBookmarks(bookmarks);
    
    if(isSingleView) {
      Blog.viewPost(postId);
    } else {
      App.renderView(App.currentView);
    }
  },

  renderBookmarks() {
    const user = Store.getCurrentUser();
    if(!user) {
      return `<div style="text-align:center; padding:50px;"><h2>Please log in to view bookmarks</h2></div>`;
    }

    const bookmarks = Store.getBookmarks()[user.username] || [];
    const allPosts = Store.getPosts();
    const bookmarkedPosts = allPosts.filter(p => bookmarks.includes(p.id));

    if(bookmarkedPosts.length === 0) {
      return `<div style="text-align:center; padding:50px; color:var(--text-secondary);"><h2>No bookmarks yet.</h2><p>Save posts to read them later!</p></div>`;
    }

    // Reuse Blog rendering logic
    const originalPosts = Store.getPosts();
    Store.savePosts(bookmarkedPosts); // Temporary trick for Blog.renderFeed
    const html = `<h2>Your Bookmarks</h2><br>` + Blog.renderFeed();
    Store.savePosts(originalPosts); // Restore

    return html;
  }
};
