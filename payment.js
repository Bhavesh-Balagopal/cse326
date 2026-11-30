document.addEventListener('DOMContentLoaded', function () {
  if (!requireCustomerAuthentication('Please log in as a customer to continue payment.')) return;
  var amount = document.getElementById('dynamic-amount');
  var finalBill = Number(localStorage.getItem('checkoutTotal'));

  if (!isFinite(finalBill)) finalBill = 0;
  amount.textContent = finalBill.toFixed(2);

  var cardName = document.getElementById('card-holder');
  var cardNumber = document.getElementById('card-number');
  var cardExpiry = document.getElementById('card-expiry');
  var cardCvv = document.getElementById('card-cvv');
  var form = document.getElementById('payment-form');

  cardName.addEventListener('input', function () {
    document.getElementById('card-holder-preview').textContent =
      cardName.value.toUpperCase() || 'YOUR NAME';
  });

  cardNumber.addEventListener('input', function () {
    var digits = cardNumber.value.replace(/\D/g, '').slice(0, 19);
    var groups = digits.match(/\d{1,4}/g) || [];
    cardNumber.value = groups.join(' ');
    document.getElementById('card-num-preview').textContent =
      cardNumber.value || '•••• •••• •••• ••••';
  });

  cardExpiry.addEventListener('input', function () {
    var digits = cardExpiry.value.replace(/\D/g, '').slice(0, 4);
    cardExpiry.value = digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
    document.getElementById('card-expiry-preview').textContent =
      cardExpiry.value || 'MM/YY';
  });

  cardCvv.addEventListener('input', function () {
    cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 4);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var number = cardNumber.value.replace(/\D/g, '');
    var expiryParts = cardExpiry.value.split('/');
    var month = Number(expiryParts[0]);
    var expiryValid = /^\d{2}\/\d{2}$/.test(cardExpiry.value);

    if (!cardName.value.trim() || number.length < 12 || number.length > 19 ||
        !expiryValid || month < 1 || month > 12 ||
        !/^\d{3,4}$/.test(cardCvv.value)) {
      window.alert('Please check the card name, number, expiry date, and CVV.');
      return;
    }

    if (!isFinite(finalBill) || finalBill <= 0) {
      window.alert('Your checkout total is unavailable. Please return to your cart and try again.');
      return;
    }

    localStorage.setItem('checkoutPaymentMethod', 'card');
    window.location.href = 'order.html';
  });
});
