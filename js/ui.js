const UI = {
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  showModal(title, contentHtml) {
    const wrapper = document.getElementById('modal-container');
    const contentArea = document.getElementById('modal-content-area');
    
    contentArea.innerHTML = `
      <button class="close-modal" id="close-modal-btn"><i class="fa-solid fa-times"></i></button>
      <h2 style="margin-bottom: 20px;">${title}</h2>
      ${contentHtml}
    `;
    
    wrapper.classList.remove('hidden');
    
    document.getElementById('close-modal-btn').addEventListener('click', this.closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', this.closeModal);
  },

  closeModal() {
    const wrapper = document.getElementById('modal-container');
    wrapper.classList.add('hidden');
  },

  toggleTheme() {
    const body = document.body;
    const isDark = body.classList.contains('dark-theme');
    const icon = document.querySelector('#theme-toggle i');
    
    if (isDark) {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      icon.classList.replace('fa-moon', 'fa-sun');
      localStorage.setItem('theme', 'light');
    } else {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      icon.classList.replace('fa-sun', 'fa-moon');
      localStorage.setItem('theme', 'dark');
    }
  },
  
  loadTheme() {
    const theme = localStorage.getItem('theme');
    const body = document.body;
    const icon = document.querySelector('#theme-toggle i');
    if (theme === 'light') {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      icon.classList.replace('fa-moon', 'fa-sun');
    }
  },

  updateProgress() {
    const scrollPx = document.documentElement.scrollTop;
    const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = `${scrollPx / winHeightPx * 100}%`;
    document.getElementById("reading-progress").style.width = scrolled;
  }
};

window.addEventListener('scroll', UI.updateProgress);
