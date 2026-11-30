document.addEventListener('DOMContentLoaded', function () {
  if (!requireCustomerAuthentication('Please log in as a customer to continue checkout.')) return;
  var form = document.getElementById('paymentForm');
  var addressBox = document.getElementById('displayAddress');
  var subtotalBox = document.getElementById('itemsSubtotal');
  var discountBox = document.getElementById('discountAmount');
  var deliveryBox = document.getElementById('deliveryCharge');
  var totalBox = document.getElementById('totalCostDisplay');
  var submitButton = document.getElementById('submitOrderBtn');

  var entries = Object.entries(getCart());
  var cartEntries = [];

  for (var i = 0; i < entries.length; i++) {
    var id = Number(entries[i][0]);
    var quantity = Number(entries[i][1].quantity);
    var product = null;

    for (var j = 0; j < PRODUCTS.length; j++) {
      if (PRODUCTS[j].id === id) {
        product = PRODUCTS[j];
        break;
      }
    }

    if (product && quantity > 0) {
      cartEntries.push({ product: product, quantity: quantity });
    }
  }

  if (cartEntries.length === 0) {
    window.location.replace('cart.html');
    return;
  }

  var subtotal = 0;
  for (var k = 0; k < cartEntries.length; k++) {
    subtotal += cartEntries[k].product.price * cartEntries[k].quantity;
  }

  var discountPercent = Number(localStorage.getItem('checkoutPromoDiscountPercent'));
  if (!isFinite(discountPercent) || discountPercent < 0) discountPercent = 0;
  if (discountPercent > 1) discountPercent = 1;

  var discount = subtotal * discountPercent;
  var delivery = subtotal >= FREE_DELIVERY_THRESHOLD_INR ? 0 : DELIVERY_FEE_INR;
  var total = subtotal - discount + delivery;

  subtotalBox.textContent = '₹' + subtotal.toFixed(2);
  discountBox.textContent = '-₹' + discount.toFixed(2);
  deliveryBox.textContent = delivery === 0 ? 'FREE' : '₹' + delivery.toFixed(2);
  totalBox.textContent = '₹' + total.toFixed(2);

  var savedAddress = localStorage.getItem('checkoutAddress');
  if (savedAddress && savedAddress.trim()) addressBox.textContent = savedAddress.trim();

  document.getElementById('changeAddressBtn').addEventListener('click', function () {
    var current = addressBox.textContent;
    if (current === 'Add your delivery address to continue.') current = '';
    var address = window.prompt('Enter your delivery address:', current);
    if (address && address.trim()) {
      addressBox.textContent = address.trim();
      localStorage.setItem('checkoutAddress', address.trim());
    }
  });

  var paymentInputs = document.querySelectorAll('input[name="paymentMethod"]');
  for (var m = 0; m < paymentInputs.length; m++) {
    paymentInputs[m].addEventListener('change', function () {
      var method = this.value;
      var sections = document.querySelectorAll('.dynamic-content');
      var cards = document.querySelectorAll('.option-card');

      for (var s = 0; s < sections.length; s++) sections[s].classList.remove('active');
      for (var c = 0; c < cards.length; c++) cards[c].classList.remove('selected');

      var details = document.getElementById(method + '-details');
      var card = this.closest('.option-card');
      if (details) details.classList.add('active');
      if (card) card.classList.add('selected');

      var address = addressBox.textContent.trim();
      if ((method === 'upi' || method === 'card') &&
          (!address || address === 'Add your delivery address to continue.')) {
        window.alert('Please add your delivery address before continuing.');
        this.checked = false;
        if (card) card.classList.remove('selected');
        return;
      }

      localStorage.setItem('checkoutTotal', total.toFixed(2));
      localStorage.setItem('checkoutPaymentMethod', method);
      localStorage.setItem('checkoutAddress', address);

      if (method === 'card') {
        window.location.href = 'payment.html';
      } else if (method === 'upi') {
        window.location.href = 'upi.html';
      } else {
        submitButton.textContent = 'Place order';
      }
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var selected = document.querySelector('input[name="paymentMethod"]:checked');
    if (!selected) {
      window.alert('Please select a payment method.');
      return;
    }

    var address = addressBox.textContent.trim();
    if (!address || address === 'Add your delivery address to continue.') {
      window.alert('Please add your delivery address before placing the order.');
      return;
    }

    localStorage.setItem('checkoutTotal', total.toFixed(2));
    localStorage.setItem('checkoutPaymentMethod', selected.value);
    localStorage.setItem('checkoutAddress', address);
    window.location.href = 'order.html';
  });
});
