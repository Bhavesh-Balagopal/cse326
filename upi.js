var selectedMode = "upi";
var currentTotal = 0;
var currentOrderId = "";
var currentItems = [];

function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

function renderOrder() {
  var totalText = formatCurrency(currentTotal);
  var orderLabel = currentOrderId || "Waiting for order";
  document.getElementById("order-id").textContent = orderLabel;
  document.getElementById("vendor-order-id").textContent = currentOrderId || "—";
  document.getElementById("order-total").textContent = totalText;
  document.getElementById("vendor-total").textContent = totalText;
  document.getElementById("pay-button").textContent = "Pay " + totalText;
  document.getElementById("pay-button").disabled = currentTotal <= 0;

  if (selectedMode === "qr") {
    updateQrCode();
  }
}

function setCheckoutOrder(order) {
  if (!order || typeof order !== "object") {
    throw new TypeError("Order must be an object with a total.");
  }

  var total = Number(order.total);
  if (!isFinite(total) || total < 0) {
    throw new RangeError("Order total must be a non-negative number.");
  }

  currentTotal = total;
  currentOrderId = order.orderId == null ? "" : String(order.orderId);
  currentItems = Array.isArray(order.items)
    ? order.items.map(function(item) { return String(item); })
    : [];
  renderOrder();
}

window.setCheckoutOrder = setCheckoutOrder;

document.addEventListener("DOMContentLoaded", function() {
  if (!requireCustomerAuthentication("Please log in as a customer to continue payment.")) return;
  var total = Number(localStorage.getItem("checkoutTotal"));
  if (!isFinite(total) || total <= 0) {
    window.location.replace("cart.html");
    return;
  }

  var cart = getCart();

  var items = Object.keys(cart).map(function(productId) {
    return "Product " + productId + " x" + cart[productId].quantity;
  });
  var orderId = "UPI-" + Math.floor(100000 + Math.random() * 900000);
  setCheckoutOrder({
    total: total,
    orderId: orderId,
    items: items
  });
});

function updateQrCode() {
  var qrImage = document.getElementById("qr-image");
  var qrStatus = document.getElementById("qr-status");

  if (currentTotal <= 0) {
    qrImage.style.display = "none";
    qrStatus.textContent = "Waiting for an order from the site.";
    return;
  }

  var qrData = "DEMO ORDER " + (currentOrderId || "CHECKOUT") +
    (currentItems.length ? "\n" + currentItems.join("\n") : "") +
    "\nTotal: INR " + currentTotal.toFixed(2) +
    "\nPayment is simulated; this QR does not request money.";

  qrStatus.textContent = "Loading scannable demo order QR...";
  qrImage.style.display = "inline-block";
  qrImage.onload = function() {
    qrStatus.textContent = "Scan with a phone camera to view this order. Payment is simulated.";
  };
  qrImage.onerror = function() {
    qrImage.style.display = "none";
    qrStatus.textContent = "Could not load the QR code. Check your internet connection and try again.";
  };
  qrImage.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&format=png&data=" +
    encodeURIComponent(qrData);
}

function showUpiTab() {
  selectedMode = "upi";
  document.getElementById("upi-box").style.display = "block";
  document.getElementById("qr-box").style.display = "none";

  document.getElementById("btn-upi").className = "tab-btn active-tab";
  document.getElementById("btn-qr").className = "tab-btn";
}

function showQrTab() {
  selectedMode = "qr";
  document.getElementById("upi-box").style.display = "none";
  document.getElementById("qr-box").style.display = "block";

  document.getElementById("btn-qr").className = "tab-btn active-tab";
  document.getElementById("btn-upi").className = "tab-btn";
  updateQrCode();
}

function payNow() {
  var upiId = document.getElementById("upi-input").value.trim();
  var paymentMode = selectedMode;

  if (currentTotal <= 0) {
    alert("Waiting for a valid order from the site.");
    return;
  }

  if (paymentMode === "upi" && upiId.indexOf("@") === -1) {
    alert("Please enter a valid UPI ID (example: name@upi)");
    return;
  }

  document.getElementById("payment-form").style.display = "none";
  document.getElementById("loading-box").style.display = "block";

  setTimeout(function() {
    document.getElementById("loading-box").style.display = "none";

    if (paymentMode === "upi" && upiId === "fail@upi") {
      document.getElementById("failed-box").style.display = "block";
      document.getElementById("vendor-status").textContent = "Failed";
      document.getElementById("vendor-status").className = "red-text";
      document.getElementById("vendor-txn").textContent = "Customer payment failed.";
    } else {
      var randomNum = Math.floor(100000 + Math.random() * 900000);
      var txnId = "UPI" + randomNum;
      localStorage.setItem("checkoutPaymentMethod", "upi");

      document.getElementById("txn-text").textContent =
        "Transaction ID: " + txnId + " — Demo payment " + formatCurrency(currentTotal);
      document.getElementById("success-box").style.display = "block";

      document.getElementById("vendor-status").textContent = "Paid ✓";
      document.getElementById("vendor-status").className = "green-text";
      document.getElementById("vendor-txn").textContent =
        "Ref No: " + txnId + " — " + formatCurrency(currentTotal) + " (Ready to pack)";
    }
  }, 2000);
}

function resetApp() {
  document.getElementById("success-box").style.display = "none";
  document.getElementById("failed-box").style.display = "none";
  document.getElementById("loading-box").style.display = "none";
  document.getElementById("payment-form").style.display = "block";

  document.getElementById("vendor-status").textContent = "Pending";
  document.getElementById("vendor-status").className = "orange-text";
  document.getElementById("vendor-txn").textContent = "Waiting for customer...";
  document.getElementById("txn-text").textContent = "Transaction ID: ";
}
