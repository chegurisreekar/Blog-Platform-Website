const INITIAL_POSTS = [
  {
    id: 1,
    title: "The Future of Web Development in 2026",
    content: "The web is evolving rapidly. From WebAssembly to advanced CSS features, the way we build applications is changing. In this post, we'll explore the top trends defining the future. Micro-frontends, edge computing, and AI-assisted development are no longer buzzwords, they are the standard. <br><br> Building for the web today means building for performance, accessibility, and dynamic user experiences.",
    author: "TechGuru",
    authorAvatar: "https://i.pravatar.cc/150?img=11",
    coverImg: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    category: "Technology",
    tags: ["Web", "Future", "Programming"],
    likes: ["user1", "user2"],
    dislikes: [],
    comments: [
      { id: 101, user: "user1", text: "Great insights!", timestamp: Date.now() - 3600000 }
    ],
    timestamp: Date.now() - 86400000
  },
  {
    id: 2,
    title: "Understanding Glassmorphism in Modern UI",
    content: "Glassmorphism is a trend that has taken over UI design. It's characterized by a frosted glass effect, vivid background colors, and light borders. <br><br> To achieve this in CSS, you primarily use the `backdrop-filter: blur()` property along with semi-transparent backgrounds.",
    author: "DesignPro",
    authorAvatar: "https://i.pravatar.cc/150?img=5",
    coverImg: "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=600&q=80",
    category: "Design",
    tags: ["CSS", "UI/UX", "Design"],
    likes: ["TechGuru"],
    dislikes: [],
    comments: [],
    timestamp: Date.now() - 172800000
  },
  {
    id: 3,
    title: "How to Use the New Writer Dashboard",
    content: "Welcome to the new Writer Dashboard! <br><br> As an author, you now have a dedicated space to manage your content. You can write your stories inline on the left panel, and instantly see them appear in your published stories list on the right. <br><br> Give it a try by logging in and navigating to the Dashboard in the sidebar!",
    author: "TechGuru",
    authorAvatar: "https://i.pravatar.cc/150?img=11",
    coverImg: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80",
    category: "Productivity",
    tags: ["Dashboard", "Writing", "Tips"],
    likes: ["user1"],
    dislikes: [],
    comments: [],
    timestamp: Date.now() - 5000000
  }
];

const INITIAL_USERS = [
  {
    username: "TechGuru",
    password: "password", // In a real app, this should be hashed
    avatar: "https://i.pravatar.cc/150?img=11",
    bio: "Full stack developer and tech enthusiast.",
    followers: ["DesignPro"],
    following: []
  },
  {
    username: "DesignPro",
    password: "password",
    avatar: "https://i.pravatar.cc/150?img=5",
    bio: "UI/UX Designer who loves clean and futuristic interfaces.",
    followers: [],
    following: ["TechGuru"]
  }
];

const Store = {
  getUsers() { 
    let users = JSON.parse(localStorage.getItem('users'));
    if (!users || users.length === 0) {
      users = INITIAL_USERS;
      this.saveUsers(users);
    }
    return users;
  },
  saveUsers(users) { localStorage.setItem('users', JSON.stringify(users)); },
  
  getCurrentUser() { return JSON.parse(localStorage.getItem('currentUser')) || null; },
  setCurrentUser(user) { localStorage.setItem('currentUser', JSON.stringify(user)); },
  logout() { localStorage.removeItem('currentUser'); },
  
  getPosts() {
    let posts = JSON.parse(localStorage.getItem('posts'));
    if (!posts || posts.length === 0) {
      posts = INITIAL_POSTS;
      this.savePosts(posts);
    }
    return posts;
  },
  savePosts(posts) { localStorage.setItem('posts', JSON.stringify(posts)); },
  
  // Bookmarks: { "username": [postId1, postId2] }
  getBookmarks() { return JSON.parse(localStorage.getItem('bookmarks')) || {}; },
  saveBookmarks(bookmarks) { localStorage.setItem('bookmarks', JSON.stringify(bookmarks)); },
  
  // Notifications: { "username": [{id, message, read, timestamp}] }
  getNotifications() { return JSON.parse(localStorage.getItem('notifications')) || {}; },
  saveNotifications(notifs) { localStorage.setItem('notifications', JSON.stringify(notifs)); }
};
