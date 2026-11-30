(function () {
  var navbar = document.querySelector('.navbar');
  if (!navbar) return;

  var query = new URLSearchParams(window.location.search);
  var currentCategory = query.get('c');
  var path = window.location.pathname;
  var isIndex = path.endsWith('index.html') || path.endsWith('/') || path === '';
  var isAll = path.endsWith('category.html') && !currentCategory;
  var authUser = localStorage.getItem('authUser');
  var customerUsername = localStorage.getItem('c-authenticated') === 'true'
    ? localStorage.getItem('c-username')
    : null;
  var vendorUsername = localStorage.getItem('v-authenticated') === 'true'
    ? localStorage.getItem('v-username')
    : null;

  if (customerUsername) authUser = customerUsername;

  if (!authUser) {
    var savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        authUser = JSON.parse(savedUser).username;
      } catch (error) {
        authUser = null;
      }
    }
  }

  var authHtml = '';
  if (authUser) {
    var safeAuthUser = typeof escapeHtml === 'function' ? escapeHtml(authUser) : authUser;
    var profileHtml = customerUsername
      ? '<a href="customer-dashboard.html" class="nav-profile-link" aria-label="View customer profile">' +
        '<span class="user-avatar">👤</span><span class="nav-username">' + safeAuthUser + '</span></a>'
      : '<span class="user-avatar">👤</span><span class="nav-username">' + safeAuthUser + '</span>';
    authHtml = '<div class="nav-user-pill" title="Signed in as ' + safeAuthUser + '">' +
      profileHtml +
      '<button type="button" class="nav-logout-btn" onclick="logoutFromNav(event)">Logout</button></div>';
  } else {
    authHtml = '<a href="customer.html" class="nav-login-btn" title="Sign In">' +
      '<span class="login-emoji">👤</span><span class="login-text">Sign In</span></a>';
  }

  var categoryLinks = '';
  for (var key in CATS) {
    if (CATS.hasOwnProperty(key)) {
      var active = currentCategory === key ? ' active' : '';
      categoryLinks += '<li><a href="category.html?c=' + key + '" class="cat-nav-item' + active + '">' +
        '<span class="cat-emoji">' + CATS[key][1] + '</span> ' + CATS[key][0] + '</a></li>';
    }
  }

  navbar.innerHTML =
    '<header class="site-header"><div class="nav-top-bar"><div class="nav-inner">' +
    '<a href="index.html" class="brand" aria-label="The Good Neighbour Home"><img src="light-logo.png" alt="The Good Neighbour" class="brand-logo-image"></a>' +
    '<form class="nav-search-form" action="category.html" method="GET" role="search">' +
    '<div class="search-input-box"><span class="search-icon-symbol">🔍</span>' +
    '<input type="text" name="q" class="search-input-field" placeholder="Search fresh tomatoes, artisan bread, pottery, honey..." autocomplete="off"></div>' +
    '<button type="submit" class="search-submit-btn">Search</button></form>' +
    '<div class="nav-right-actions">' + authHtml +
    (vendorUsername
      ? '<a href="vendor-dashboard.html" class="vendor-nav-link">Vendor dashboard</a>'
      : '<a href="vendor.html" class="vendor-nav-link">Sell with us</a>') +
    '<a href="cart.html" class="nav-cart-pill" title="View Shopping Cart"><span class="cart-emoji">🛒</span>' +
    '<span class="cart-label-word">Cart</span><span class="badge">0</span></a>' +
    '<button type="button" class="nav-mobile-toggle" aria-label="Toggle Menu" aria-expanded="false" aria-controls="nav-sub-bar"><span class="toggle-bars" aria-hidden="true">☰</span></button></div>' +
    '</div></div><nav class="nav-sub-bar" id="nav-sub-bar" aria-label="Categories Navigation"><div class="nav-inner"><ul class="nav-category-list">' +
    '<li><a href="index.html" class="cat-nav-item ' + (isIndex ? 'active' : '') + '"><span class="cat-emoji">🏡</span> Home</a></li>' +
    '<li><a href="category.html" class="cat-nav-item ' + (isAll ? 'active' : '') + '"><span class="cat-emoji"></span> All Products</a></li>' +
    categoryLinks + '</ul></div></nav></header>';

  var toggleButton = navbar.querySelector('.nav-mobile-toggle');
  var subBar = navbar.querySelector('.nav-sub-bar');

  if (toggleButton && subBar) {
    var toggleIcon = toggleButton.querySelector('.toggle-bars');

    function closeMobileMenu(returnFocus) {
      subBar.classList.remove('mobile-open');
      toggleButton.setAttribute('aria-expanded', 'false');
      if (toggleIcon) toggleIcon.textContent = '☰';
      if (returnFocus) toggleButton.focus();
    }

    toggleButton.addEventListener('click', function () {
      var isOpen = subBar.classList.toggle('mobile-open');
      toggleButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (toggleIcon) toggleIcon.textContent = isOpen ? '✕' : '☰';
    });

    subBar.addEventListener('click', function (event) {
      var target = event.target;
      if (target && target.closest && target.closest('a')) {
        closeMobileMenu(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (
        subBar.classList.contains('mobile-open') &&
        !subBar.contains(event.target) &&
        !toggleButton.contains(event.target)
      ) {
        closeMobileMenu(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && subBar.classList.contains('mobile-open')) {
        closeMobileMenu(true);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) closeMobileMenu(false);
    });
  }

  if (typeof updBadge === 'function') updBadge();
})();

function logoutFromNav(event) {
  if (event) event.stopPropagation();
  if (localStorage.getItem('c-authenticated') === 'true') {
    localStorage.removeItem('c-authenticated');
    if (typeof logActivity === 'function') {
      logActivity('Customer ' + localStorage.getItem('c-username') + ' logged out.');
    }
    if (typeof toast === 'function') toast('Signed out');
    setTimeout(function () { window.location.reload(); }, 300);
    return;
  }
  localStorage.removeItem('authUser');
  localStorage.removeItem('user');
  if (typeof toast === 'function') toast('Signed out');
  setTimeout(function () {
    window.location.reload();
  }, 300);
}
