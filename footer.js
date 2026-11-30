var footer = document.querySelector('footer');

if (footer) {
  var freshLinks = '';
  var freshCategories = ['vegetables', 'fruits', 'bakery', 'pantry'];
  for (var i = 0; i < freshCategories.length; i++) {
    var key = freshCategories[i];
    freshLinks += '<li><a class="footer-link" href="category.html?c=' + key + '">' + CATS[key][0] + '</a></li>';
  }

  var artisanLinks = '';
  var artisanCategories = ['pottery', 'sculptures', 'art', 'handicrafts'];
  for (var j = 0; j < artisanCategories.length; j++) {
    var artisanKey = artisanCategories[j];
    artisanLinks += '<li><a class="footer-link" href="category.html?c=' + artisanKey + '">' + CATS[artisanKey][0] + '</a></li>';
  }

  footer.innerHTML =
    '<div class="footer-content"><div><div class="brand light"><img src="light-logo.png" alt="The Good Neighbour" class="footer-logo-image"></div>' +
    '<p class="info">Fresh organic produce, warm artisan bakes and handmade crafts directly from local farmers, bakers and craftspeople to your doorstep.</p>' +
    '<p class="info" style="margin-top:14px;">📞 1800-GOODNEIGHBOUR · ✉️ hello@thegoodneighbour.com</p></div>' +
    '<ul class="category"><li class="category-title">Fresh &amp; Edible</li>' + freshLinks + '</ul>' +
    '<ul class="category"><li class="category-title">Artisan &amp; Decor</li>' + artisanLinks + '</ul></div>' +
    '<div class="footer-bottom-container"><div class="footer-social-container">' +
    '<a href="#" class="social-link">Terms of Service</a><a href="#" class="social-link">Privacy Policy</a><a href="#" class="social-link">Shipping &amp; Returns</a><a href="admin-login.html" class="social-link admin-login-link">Admin sign in</a></div>' +
    '<div class="footer-social-container"><a href="#" class="social-link">Instagram</a><a href="#" class="social-link">Facebook</a><a href="#" class="social-link">Pinterest</a></div></div>' +
    '<p class="footer-credit">&copy; ' + new Date().getFullYear() + ' The Good Neighbour Marketplace. Farm fresh, baked daily &amp; crafted by hand.</p>';
}
