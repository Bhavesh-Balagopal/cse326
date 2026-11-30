(function () {
  var form = document.getElementById('vendor-form');
  var typeSelect = document.getElementById('vendor-type');
  var registerFields = document.getElementById('register-fields');
  var message = document.getElementById('vendor-form-message');
  var mode = 'register';

  typeSelect.innerHTML = VENDORS.map(function (vendor) {
    return '<option value="' + escapeHtml(vendor.type) + '">' + escapeHtml(vendor.type) + '</option>';
  }).join('');

  window.setVendorMode = function (nextMode) {
    mode = nextMode;
    var isRegistering = mode === 'register';
    registerFields.hidden = !isRegistering;
    registerFields.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.required = isRegistering;
    });
    document.getElementById('vendor-form-title').textContent =
      isRegistering ? 'Welcome, neighbour' : 'Welcome back';
    document.getElementById('vendor-submit').textContent =
      isRegistering ? 'Create seller account' : 'Log in to your store';
    document.getElementById('register-tab').classList.toggle('selected', isRegistering);
    document.getElementById('login-tab').classList.toggle('selected', !isRegistering);
    message.textContent = '';
  };

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var username = document.getElementById('vendor-username').value.trim();
    var vendorId = 'v-' + username.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var vendors = readLocalStorageJson('vendors', []);
    if (!Array.isArray(vendors)) vendors = [];

    if (mode === 'register') {
      var alreadyExists = vendors.some(function (vendor) {
        return vendor.username && vendor.username.toLowerCase() === username.toLowerCase();
      });
      if (alreadyExists || !vendorId || vendorId === 'v-') {
        message.textContent = 'That username is already in use or is not valid. Choose another one.';
        return;
      }

      var vendor = {
        id: vendorId,
        username: username,
        name: document.getElementById('vendor-store-name').value.trim(),
        email: document.getElementById('vendor-email').value.trim(),
        type: typeSelect.value,
        location: document.getElementById('vendor-address').value.trim()
      };
      vendors.push(vendor);
      localStorage.setItem('vendors', JSON.stringify(vendors));
      localStorage.setItem('action', 'register');
      signInVendor(vendor);
      return;
    }

    var existingVendor = vendors.find(function (vendor) {
      return vendor.username && vendor.username.toLowerCase() === username.toLowerCase();
    });
    if (!existingVendor) {
      message.textContent = 'We could not find that seller account. Please register first.';
      return;
    }
    localStorage.setItem('action', 'login');
    signInVendor(existingVendor);
  });

  function signInVendor(vendor) {
    localStorage.setItem('v-username', vendor.username);
    localStorage.setItem('v-email', vendor.email || '');
    localStorage.setItem('v-address', vendor.location || '');
    localStorage.setItem('v-store-name', vendor.name || vendor.username);
    localStorage.setItem('v-type', vendor.type || 'Handicrafts');
    window.location.href = 'vendor-dashboard.html';
  }
})();
