(function () {
  var username = localStorage.getItem('v-username');
  var password = localStorage.getItem('v-password');
  var storedVendors = readLocalStorageJson('vendors', []);
  var authenticatedVendor = Array.isArray(storedVendors) && storedVendors.find(function (item) {
    return item.username === username && item.password === password;
  });
  if (localStorage.getItem('v-authenticated') !== 'true' || !username || !password || !authenticatedVendor) {
    window.location.replace('vendor.html');
    return;
  }

  var vendorId = 'v-' + username.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  var vendors = getVendors();
  var vendor = vendors.find(function (item) { return item.id === vendorId; });
  if (!vendor) {
    vendor = {
      id: vendorId,
      username: username,
      name: localStorage.getItem('v-store-name') || username,
      type: localStorage.getItem('v-type') || 'Handicrafts',
      email: localStorage.getItem('v-email') || '',
      location: localStorage.getItem('v-address') || ''
    };
  }

  var inventoryRows = document.getElementById('inventory-rows');
  var orderRows = document.getElementById('order-rows');
  var inventoryEmpty = document.getElementById('inventory-empty');
  var ordersEmpty = document.getElementById('orders-empty');
  var productCategory = document.getElementById('product-category');
  var productPreset = document.getElementById('product-preset');
  var productForm = document.getElementById('product-form');
  var profileForm = document.getElementById('profile-form');
  var statuses = ['Pending', 'Processing', 'Delivered'];

  document.getElementById('welcome-name').textContent = vendor.name;
  productCategory.innerHTML = Object.keys(CATS).map(function (category) {
    return '<option value="' + escapeHtml(category) + '">' +
      escapeHtml(CATS[category][0]) + '</option>';
  }).join('');
  productPreset.innerHTML = '<option value="">Category image</option>' +
    Object.keys(CATS).map(function (category) {
      var presetProduct = PRODUCTS.find(function (product) { return product.cat === category; });
      return presetProduct
        ? '<option value="' + escapeHtml(photo(presetProduct)) + '">' +
          escapeHtml(CATS[category][0]) + ' image</option>'
        : '';
    }).join('');
  document.getElementById('profile-type').innerHTML = Array.from(new Set(VENDORS.map(function (item) {
    return item.type;
  }))).map(function (type) {
    return '<option value="' + escapeHtml(type) + '">' + escapeHtml(type) + '</option>';
  }).join('');
  document.getElementById('profile-name').value = vendor.name;
  document.getElementById('profile-address').value = vendor.location || '';
  document.getElementById('profile-type').value = vendor.type;

  function getVendorProducts() {
    return PRODUCTS.filter(function (product) { return product.vendorId === vendor.id; });
  }

  function getOrders() {
    var savedOrders = readLocalStorageJson('orders', []);
    return Array.isArray(savedOrders) ? savedOrders : [];
  }

  function getVendorOrderItems(order) {
    return (Array.isArray(order.items) ? order.items : []).filter(function (item) {
      return item.vendorId === vendor.id;
    });
  }

  function renderStats() {
    var products = getVendorProducts();
    var orders = getOrders().filter(function (order) {
      return getVendorOrderItems(order).length > 0;
    });
    var stock = products.reduce(function (sum, product) { return sum + Number(product.stock || 0); }, 0);
    var revenue = orders.reduce(function (sum, order) {
      return sum + getVendorOrderItems(order).reduce(function (orderSum, item) {
        return orderSum + Number(item.price || 0) * Number(item.quantity || 0);
      }, 0);
    }, 0);

    document.getElementById('stat-products').textContent = products.length;
    document.getElementById('stat-stock').textContent = stock;
    document.getElementById('stat-orders').textContent = orders.length;
    document.getElementById('stat-revenue').textContent = '₹' + revenue.toFixed(2);
  }

  function renderInventory() {
    var products = getVendorProducts();
    inventoryEmpty.hidden = products.length > 0;
    inventoryRows.innerHTML = products.map(function (product) {
      return '<tr>' +
        '<td>' + escapeHtml(product.name) + '</td>' +
        '<td>' + escapeHtml((CATS[product.cat] && CATS[product.cat][0]) || product.cat) + '</td>' +
        '<td>₹' + Number(product.price).toFixed(2) + '</td>' +
        '<td><span class="stock-controls">' +
        '<button type="button" data-stock-id="' + product.id + '" data-delta="-1" aria-label="Decrease stock">−</button>' +
        '<strong>' + Number(product.stock || 0) + '</strong>' +
        '<button type="button" data-stock-id="' + product.id + '" data-delta="1" aria-label="Increase stock">+</button>' +
        '</span></td>' +
        '<td><button type="button" class="inventory-delete" data-delete-id="' + product.id + '">Delete</button></td>' +
        '</tr>';
    }).join('');
    renderStats();
  }

  function renderOrders() {
    var orders = getOrders();
    var rows = [];
    orders.forEach(function (order) {
      var items = getVendorOrderItems(order);
      items.forEach(function (item) {
        var vendorStatus = order.vendorStatuses && order.vendorStatuses[vendor.id]
          ? order.vendorStatuses[vendor.id]
          : order.status || 'Pending';
        rows.push('<tr>' +
          '<td>' + escapeHtml(order.id || 'Order') + '</td>' +
          '<td>' + escapeHtml(order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—') + '</td>' +
          '<td>' + escapeHtml(item.name) + '</td>' +
          '<td>' + Number(item.quantity || 0) + '</td>' +
          '<td>₹' + (Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2) + '</td>' +
          '<td><select class="order-status" data-order-id="' + escapeHtml(order.id || '') + '">' +
          statuses.map(function (status) {
            return '<option value="' + status + '"' + (vendorStatus === status ? ' selected' : '') + '>' +
              status + '</option>';
          }).join('') + '</select></td>' +
          '</tr>');
      });
    });
    orderRows.innerHTML = rows.join('');
    ordersEmpty.hidden = rows.length > 0;
    renderStats();
  }

  function saveStock(productId, nextStock) {
    var customProducts = readLocalStorageJson('vendorProducts', []);
    if (!Array.isArray(customProducts)) customProducts = [];
    var customProduct = customProducts.find(function (product) { return product.id === productId; });
    if (customProduct) {
      customProduct.stock = nextStock;
      localStorage.setItem('vendorProducts', JSON.stringify(customProducts));
    } else {
      var savedStock = readLocalStorageJson('productStock', {});
      if (!savedStock || typeof savedStock !== 'object') savedStock = {};
      savedStock[productId] = nextStock;
      localStorage.setItem('productStock', JSON.stringify(savedStock));
    }
    var product = PRODUCTS.find(function (item) { return item.id === productId; });
    if (product) product.stock = nextStock;
    renderInventory();
  }

  productForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var formData = new FormData(productForm);
    var name = String(formData.get('name') || '').trim();
    var category = String(formData.get('category') || '');
    var description = String(formData.get('description') || '').trim();
    var price = Number(formData.get('price'));
    var stock = Number(formData.get('stock'));
    var imageUrl = String(formData.get('image') || '').trim();
    var presetUrl = String(formData.get('preset') || '');

    if (!name || !CATS[category] || !description || !Number.isFinite(price) || price <= 0 ||
        !Number.isInteger(stock) || stock < 0) {
      window.alert('Please check the product name, category, price, stock, and description.');
      return;
    }

    var productId = PRODUCTS.reduce(function (maxId, product) {
      return Math.max(maxId, Number(product.id) || 0);
    }, 0) + 1;
    var product = {
      id: productId,
      cat: category,
      name: name,
      des: description,
      price: price,
      old: price,
      unit: 'each',
      img: imageUrl || presetUrl || photo(PRODUCTS.find(function (item) { return item.cat === category; })),
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorType: vendor.type,
      stock: stock
    };
    var savedProducts = readLocalStorageJson('vendorProducts', []);
    if (!Array.isArray(savedProducts)) savedProducts = [];
    savedProducts.push(product);
    localStorage.setItem('vendorProducts', JSON.stringify(savedProducts));
    PRODUCTS.push(product);
    productForm.reset();
    renderInventory();
    window.alert('Your product is now listed in the marketplace.');
  });

  inventoryRows.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-stock-id')) {
      var productId = Number(button.getAttribute('data-stock-id'));
      var product = PRODUCTS.find(function (item) { return item.id === productId; });
      var nextStock = Math.max(0, Number(product && product.stock || 0) + Number(button.getAttribute('data-delta')));
      saveStock(productId, nextStock);
    }
    if (button.hasAttribute('data-delete-id')) {
      var deleteId = Number(button.getAttribute('data-delete-id'));
      if (!window.confirm('Delete this product from your store?')) return;
      var savedProducts = readLocalStorageJson('vendorProducts', []);
      if (!Array.isArray(savedProducts)) savedProducts = [];
      localStorage.setItem('vendorProducts', JSON.stringify(savedProducts.filter(function (product) {
        return product.id !== deleteId;
      })));
      var productIndex = PRODUCTS.findIndex(function (product) { return product.id === deleteId; });
      if (productIndex >= 0) PRODUCTS.splice(productIndex, 1);
      renderInventory();
    }
  });

  orderRows.addEventListener('change', function (event) {
    var select = event.target.closest('select[data-order-id]');
    if (!select) return;
    var orders = getOrders();
    var order = orders.find(function (item) { return item.id === select.getAttribute('data-order-id'); });
    if (!order) return;
    if (!order.vendorStatuses) order.vendorStatuses = {};
    order.vendorStatuses[vendor.id] = select.value;
    localStorage.setItem('orders', JSON.stringify(orders));
    renderOrders();
  });

  profileForm.addEventListener('submit', function (event) {
    event.preventDefault();
    vendor.name = document.getElementById('profile-name').value.trim();
    vendor.type = document.getElementById('profile-type').value;
    vendor.location = document.getElementById('profile-address').value.trim();
    var storedVendors = readLocalStorageJson('vendors', []);
    if (!Array.isArray(storedVendors)) storedVendors = [];
    var existingIndex = storedVendors.findIndex(function (item) { return item.id === vendor.id; });
    if (existingIndex >= 0) storedVendors[existingIndex] = vendor;
    else storedVendors.push(vendor);
    localStorage.setItem('vendors', JSON.stringify(storedVendors));
    localStorage.setItem('v-store-name', vendor.name);
    localStorage.setItem('v-type', vendor.type);
    localStorage.setItem('v-address', vendor.location);
    document.getElementById('welcome-name').textContent = vendor.name;
    document.getElementById('profile-message').textContent = 'Store profile saved.';
    renderInventory();
  });

  document.querySelectorAll('.dashboard-nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      document.querySelectorAll('.dashboard-nav-link').forEach(function (item) {
        item.classList.remove('active');
      });
      link.classList.add('active');
    });
  });

  window.logoutVendor = function () {
    localStorage.removeItem('v-authenticated');
    localStorage.setItem('action', 'login');
    window.location.href = 'vendor.html';
  };

  renderInventory();
  renderOrders();
})();
