(function () {
  var username = localStorage.getItem('c-username');
  if (localStorage.getItem('c-authenticated') !== 'true' || !username || !username.trim()) {
    localStorage.setItem('action', 'login');
    window.location.replace('customer.html');
    return;
  }

  var email = localStorage.getItem('c-email') || '';
  var profileForm = document.getElementById('customer-profile-form');
  var profileName = document.getElementById('customer-display-name');
  var profileEmail = document.getElementById('customer-email');
  var profileAddress = document.getElementById('customer-address');
  var profileMessage = document.getElementById('customer-profile-message');
  var ordersBody = document.getElementById('customer-orders');
  var ordersTableWrap = document.getElementById('customer-orders-table-wrap');
  var ordersEmpty = document.getElementById('customer-orders-empty');
  var ordersError = document.getElementById('customer-orders-error');

  profileName.value = username;
  profileEmail.value = email;
  profileAddress.value = localStorage.getItem('c-address') ||
    localStorage.getItem('checkoutAddress') || '';

  function readOrders() {
    var savedOrders = localStorage.getItem('orders');
    if (!savedOrders) return [];

    var orders = JSON.parse(savedOrders);
    if (!Array.isArray(orders)) {
      throw new TypeError('The saved orders value must be a list.');
    }
    return orders;
  }

  function formatDate(value) {
    if (!value) return '—';
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
  }

  function formatOrderItems(items) {
    if (!Array.isArray(items)) return '—';
    return items.map(function (item) {
      if (typeof item !== 'object' || item === null) return String(item || '');
      var name = item.name || item.productName ||
        (item.productId ? 'Product ' + item.productId : 'Product');
      var quantity = Number(item.quantity);
      var itemText = name;
      if (Number.isFinite(quantity) && quantity > 0) itemText += ' × ' + quantity;
      if (item.vendorName) itemText += ' · ' + item.vendorName;
      return itemText;
    }).filter(Boolean).join(', ') || '—';
  }

  function addCell(row, value) {
    var cell = document.createElement('td');
    cell.textContent = value;
    row.appendChild(cell);
  }

  function updateOrderProfile(previousUsername, previousEmail, nextUsername, nextEmail) {
    var orders = readOrders();
    var updated = false;
    orders.forEach(function (order) {
      if (!order || typeof order !== 'object') return;
      var belongsToCustomer = order.customerUsername === previousUsername ||
        order.customerName === previousUsername ||
        Boolean(previousEmail && order.customerEmail === previousEmail);
      if (!belongsToCustomer) return;

      order.customerUsername = nextUsername;
      order.customerName = nextUsername;
      order.customerEmail = nextEmail;
      updated = true;
    });
    if (updated) localStorage.setItem('orders', JSON.stringify(orders));
  }

  function renderOrders() {
    var orders;
    try {
      orders = readOrders();
    } catch (error) {
      ordersTableWrap.hidden = true;
      ordersEmpty.hidden = true;
      ordersError.hidden = false;
      ordersError.textContent = 'Orders could not be loaded: ' + error.message;
      console.error('Unable to read customer orders.', error);
      return;
    }

    var customerOrders = orders.filter(function (order) {
      if (!order || typeof order !== 'object') return false;
      var orderUsername = order.customerUsername || order.customerName || '';
      return orderUsername === username ||
        Boolean(email && order.customerEmail === email);
    });

    ordersBody.replaceChildren();
    customerOrders.forEach(function (order) {
      var row = document.createElement('tr');
      var total = Number(order.total);
      addCell(row, order.id || order.orderId || '—');
      addCell(row, formatDate(order.createdAt || order.date));
      addCell(row, formatOrderItems(order.items));
      addCell(row, '₹' + (Number.isFinite(total) ? total : 0).toFixed(2));
      addCell(row, order.status || 'Pending');
      ordersBody.appendChild(row);
    });

    ordersError.hidden = true;
    ordersTableWrap.hidden = customerOrders.length === 0;
    ordersEmpty.hidden = customerOrders.length > 0;
  }

  profileForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;

    var nextUsername = profileName.value.trim();
    var nextEmail = profileEmail.value.trim();
    var nextAddress = profileAddress.value.trim();
    if (!nextUsername || !nextEmail) return;

    try {
      updateOrderProfile(username, email, nextUsername, nextEmail);
    } catch (error) {
      profileMessage.textContent = 'Profile could not be saved because order data is invalid.';
      console.error('Unable to update customer details on saved orders.', error);
      return;
    }
    localStorage.setItem('c-username', nextUsername);
    localStorage.setItem('c-email', nextEmail);
    localStorage.setItem('c-address', nextAddress);
    if (nextAddress) {
      localStorage.setItem('checkoutAddress', nextAddress);
    } else {
      localStorage.removeItem('checkoutAddress');
    }

    username = nextUsername;
    email = nextEmail;
    document.querySelectorAll('.nav-username').forEach(function (element) {
      element.textContent = nextUsername;
    });
    var userPill = document.querySelector('.nav-user-pill');
    if (userPill) userPill.title = 'Signed in as ' + nextUsername;

    profileMessage.textContent = 'Your profile has been saved.';
    if (typeof logActivity === 'function') {
      logActivity('Customer ' + nextUsername + ' updated their profile.');
    }
    renderOrders();
  });

  document.getElementById('customer-signout').addEventListener('click', function () {
    if (typeof logActivity === 'function') {
      logActivity('Customer ' + username + ' logged out.');
    }
    localStorage.removeItem('c-authenticated');
    localStorage.setItem('action', 'login');
    window.location.replace('customer.html');
  });

  renderOrders();
})();
