const Auth = {
  init() {
    this.renderHeaderAuth();
    this.updateNavLinks();
  },

  renderHeaderAuth() {
    const authSection = document.getElementById('auth-section');
    const user = Store.getCurrentUser();

    if (user) {
      authSection.innerHTML = `
        <button class="btn-primary" onclick="Dashboard.switchTab('write')">
          <i class="fa-solid fa-pen"></i> Write
        </button>
        <div class="user-profile-sm" onclick="Auth.showProfileDropdown()">
          <img src="${user.avatar || 'https://i.pravatar.cc/150?img=3'}" alt="Avatar" class="avatar-sm">
          <span style="font-weight:600; display:none;">${user.username}</span>
        </div>
      `;
    } else {
      authSection.innerHTML = `
        <button class="btn-secondary" onclick="Auth.showLoginModal()">Log In</button>
        <button class="btn-primary" onclick="Auth.showSignupModal()">Sign Up</button>
      `;
    }
  },
  
  updateNavLinks() {
    const user = Store.getCurrentUser();
    const dashLink = document.getElementById('nav-dashboard');
    const profLink = document.getElementById('nav-profile');
    if (user) {
      dashLink.classList.remove('hidden');
      profLink.classList.remove('hidden');
    } else {
      dashLink.classList.add('hidden');
      profLink.classList.add('hidden');
    }
  },

  showLoginModal() {
    const html = `
      <div class="form-group">
        <label>Username</label>
        <input type="text" id="login-username" class="form-control" placeholder="Enter username">
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="login-password" class="form-control" placeholder="Enter password">
      </div>
      <button class="btn-primary" style="width:100%" onclick="Auth.login()">Log In</button>
      <p style="text-align:center; margin-top:15px; font-size:0.9rem;">
        Don't have an account? <a href="#" style="color:var(--accent-blue);" onclick="Auth.showSignupModal()">Sign Up</a>
      </p>
    `;
    UI.showModal('Welcome Back', html);
  },

  showSignupModal() {
    const html = `
      <div class="form-group">
        <label>Username</label>
        <input type="text" id="signup-username" class="form-control" placeholder="Choose a username">
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="signup-password" class="form-control" placeholder="Create a password">
      </div>
      <button class="btn-primary" style="width:100%" onclick="Auth.signup()">Sign Up</button>
    `;
    UI.showModal('Create Account', html);
  },

  login() {
    const userVal = document.getElementById('login-username').value.trim();
    const passVal = document.getElementById('login-password').value.trim();
    if (!userVal || !passVal) {
      UI.showToast('Please fill all fields', 'error');
      return;
    }

    const users = Store.getUsers();
    const user = users.find(u => u.username === userVal && u.password === passVal);

    if (user) {
      Store.setCurrentUser({ username: user.username, avatar: user.avatar });
      UI.closeModal();
      UI.showToast(`Welcome back, ${user.username}!`);
      this.init();
      App.renderView('home');
    } else {
      UI.showToast('Invalid credentials', 'error');
    }
  },

  signup() {
    const userVal = document.getElementById('signup-username').value.trim();
    const passVal = document.getElementById('signup-password').value.trim();
    if (!userVal || !passVal) {
      UI.showToast('Please fill all fields', 'error');
      return;
    }

    const users = Store.getUsers();
    if (users.find(u => u.username === userVal)) {
      UI.showToast('Username already exists', 'error');
      return;
    }

    const newUser = {
      username: userVal,
      password: passVal,
      avatar: `https://i.pravatar.cc/150?u=${userVal}`,
      bio: "New user here!",
      followers: [],
      following: []
    };

    users.push(newUser);
    Store.saveUsers(users);
    Store.setCurrentUser({ username: newUser.username, avatar: newUser.avatar });
    UI.closeModal();
    UI.showToast('Account created successfully!');
    this.init();
    App.renderView('home');
  },

  logout() {
    Store.logout();
    UI.showToast('Logged out successfully');
    this.init();
    App.renderView('home');
  },

  showProfileDropdown() {
    // Simple prompt for logout for now
    if(confirm("Do you want to logout?")) {
      this.logout();
    } else {
       App.renderView('profile');
    }
  }
};
