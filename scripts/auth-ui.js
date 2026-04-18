(function(){
  function applyAuthUI(){
    var loginLinks = document.querySelectorAll('a[href$="Login.html"], a[href$="login.html"]');
    var token = localStorage.getItem('token');

    var isHtmlFolder = window.location.pathname.includes('/html/') || window.location.pathname.includes('\\html\\');
    
    loginLinks.forEach(function(loginEl) {
      var navContainer = loginEl.closest('ul.navbar-nav') || loginEl.closest('.navbar-nav') || loginEl.closest('div');
      if(!navContainer) return;

      // 1. Always ensure Grace AI Link exists
      var existingGrace = navContainer.querySelector('a[href$="grace-ai.html"]');
      if(!existingGrace) {
        var graceLi = document.createElement('li');
        graceLi.className = 'nav-item';
        var grace = document.createElement('a');
        grace.className = 'nav-link';
        grace.href = isHtmlFolder ? './grace-ai.html' : '../html/grace-ai.html';
        grace.innerHTML = 'Grace AI';
        grace.style.color = '#000000';
        grace.style.fontSize = '0.85rem';
        grace.style.fontWeight = '500';
        graceLi.appendChild(grace);
        // Insert before login
        loginEl.closest('li').parentNode.insertBefore(graceLi, loginEl.closest('li'));
      }

      if(token){
          // hide login
          loginEl.style.display = 'none';
          var parentLi = loginEl.closest('li');
          if(parentLi) parentLi.style.display = 'none';

          // Check if profile exists
          var existingProfile = navContainer.querySelector('a[href$="profile.html"]');
          if(!existingProfile) {
            // 2. Create Dashboard Link
            var dashboardLi = document.createElement('li');
            dashboardLi.className = parentLi ? parentLi.className : 'nav-item';
            dashboardLi.setAttribute('data-auth-added', 'true');
            var dashboard = document.createElement('a');
            dashboard.className = 'nav-link ' + (loginEl.className || '');
            dashboard.href = isHtmlFolder ? './dashboard.html' : '../html/dashboard.html';
            dashboard.innerHTML = 'Dashboard';
            dashboard.style.color = '#000000';
            dashboard.style.fontSize = '0.85rem';
            dashboard.style.fontWeight = '500';
            if(parentLi) { dashboardLi.appendChild(dashboard); navContainer.appendChild(dashboardLi); } else { navContainer.appendChild(dashboard); }

            // 3. Create Profile Link
            var profileLi = document.createElement('li');
            profileLi.className = parentLi ? parentLi.className : 'nav-item';
            profileLi.setAttribute('data-auth-added', 'true');
            var profile = document.createElement('a');
            profile.className = 'nav-link ' + (loginEl.className || '');
            profile.href = isHtmlFolder ? './profile.html' : '../html/profile.html';
            profile.innerHTML = '<i class="fas fa-user-circle" style="font-size: 1rem; margin-right: 4px;"></i> Profile';
            profile.style.color = '#000000';
            profile.style.fontSize = '0.85rem';
            profile.style.fontWeight = '500';
            if(parentLi) { profileLi.appendChild(profile); navContainer.appendChild(profileLi); } else { navContainer.appendChild(profile); }
          }
      } else {
          loginEl.style.display = '';
          var parentLi = loginEl.closest('li');
          if(parentLi) parentLi.style.display = '';
          navContainer.querySelectorAll('[data-auth-added]').forEach(el => el.remove());
      }
    });
  }

  document.addEventListener('DOMContentLoaded', applyAuthUI);
  window.applyAuthUI = applyAuthUI;
})();
