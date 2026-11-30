(function () {
  const requestedId = new URLSearchParams(window.location.search).get('id');
  const product = requestedId === null
    ? PRODUCTS[0]
    : PRODUCTS.find(function (item) { return String(item.id) === requestedId; });

  if (!product) {
    const details = document.querySelector('.product-details');
    const error = document.getElementById('product-error');
    if (details) {
      details.hidden = true;
      details.style.display = 'none';
    }
    document.querySelectorAll('.detail-des, section.product').forEach(function (section) {
      section.hidden = true;
    });
    if (error) error.hidden = false;
    return;
  }

  const vendor = getVendorById(product.vendorId) || vendorForProduct(product);
  document.title = product.name + ' · The Good Neighbour';

  const details = document.querySelector('.details');
  if (details) {
    const name = details.querySelector('.product-brand');
    const category = details.querySelector('.product-sub-heading');
    const description = details.querySelector('.product-short-des');
    const currentPrice = details.querySelector('.product-price');
    const oldPrice = details.querySelector('.product-actual-price');
    const discount = details.querySelector('.product-discount');
    const vendorLine = details.querySelector('.vendor-byline');

    if (name) name.textContent = product.name;
    if (category) category.textContent = CATS[product.cat] ? CATS[product.cat][0] : 'Local product';
    if (description) description.textContent = product.des || '';
    if (currentPrice) currentPrice.textContent = CUR + formatPrice(product) + (product.unit ? ' / ' + product.unit : '');
    if (oldPrice) oldPrice.textContent = product.old > product.price ? CUR + formatOldPrice(product) : '';
    if (discount) discount.textContent = product.old > product.price ? '(' + off(product).toFixed(2) + '% off)' : '';
    if (vendorLine) vendorLine.textContent = 'Sold by ' + vendor.name + ' · ' + vendor.type;

    const cartButton = details.querySelector('.cart-btn');
    const quantityInput = document.getElementById('product-quantity');
    if (cartButton) {
      cartButton.addEventListener('click', function () {
        if (!quantityInput || !quantityInput.reportValidity()) return;
        addToCart(product.id, Number(quantityInput.value));
      });
    }

    const wishlistButton = details.querySelector('.wishlist-action-btn');
    if (wishlistButton) {
      wishlistButton.textContent = isInWishlist(product.id) ? 'Saved to wishlist' : 'Add to wishlist';
      wishlistButton.addEventListener('click', function () {
        toggleWishlist(product.id);
        wishlistButton.textContent = isInWishlist(product.id) ? 'Saved to wishlist' : 'Add to wishlist';
      });
    }
  }

  const image = document.getElementById('product-image');
  if (image) {
    image.src = photo(product);
    image.alt = product.name;
    image.onerror = function () { imgFallback(image, product.cat); };
  }

  const longDescription = document.querySelector('.detail-des .des');
  if (longDescription) longDescription.textContent = product.des || '';

  const relatedSections = document.querySelectorAll('section.product');
  if (relatedSections[0]) {
    const heading = relatedSections[0].querySelector('.product-category');
    const container = relatedSections[0].querySelector('.product-container');
    const relatedProducts = PRODUCTS.filter(function (item) {
      return item.cat === product.cat && String(item.id) !== String(product.id);
    });
    if (heading) heading.textContent = 'More from ' + (CATS[product.cat] ? CATS[product.cat][0] : 'this category');
    if (container) container.innerHTML = relatedProducts.map(card).join('');
  }

  if (relatedSections[1]) {
    const heading = relatedSections[1].querySelector('.product-category');
    const container = relatedSections[1].querySelector('.product-container');
    const otherProducts = PRODUCTS.filter(function (item) { return item.cat !== product.cat; }).slice(0, 8);
    if (heading) heading.textContent = 'Explore the marketplace';
    if (container) container.innerHTML = otherProducts.map(card).join('');
  }

  carousel();
})();
