function productsInCategory(category) {
  var result = [];
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].cat === category) {
      result.push(PRODUCTS[i]);
    }
  }
  return result;
}

// Render Category Tiles
const catsEl = document.getElementById('cats');
if (catsEl) {
  var html = '';
  for (var key in CATS) {
    if (CATS.hasOwnProperty(key)) {
      var category = CATS[key];
      var sampleList = productsInCategory(key);
      var imageSource = key === 'pantry' ? 'pantry.jpeg' : photo(sampleList[0]);
      html += '<a class="cat-tile" href="category.html?c=' + key + '">' +
        '<img loading="lazy" src="' + imageSource + '" alt="' + category[0] + '" onerror="imgFallback(this, \'' + key + '\')">' +
        '<div><span>' + category[1] + '</span><b>' + category[0] + '</b><small>' + category[2] + '</small></div>' +
        '</a>';
    }
  }
  catsEl.innerHTML = html;
}

// Render Featured / Best Sellers & Category Carousels
const secEl = document.getElementById('sections');
if (secEl) {
  const bestIndices = [1, 7, 13, 19, 24, 31, 37, 43, 4, 10, 16, 40];
  const bestProds = bestIndices.map(i => PRODUCTS[i - 1]).filter(Boolean);

  let html = row('Best Sellers', 'Loved by our customers this week', bestProds, 'category.html');
  for (var key in CATS) {
    if (CATS.hasOwnProperty(key)) {
      html += row(CATS[key][0], CATS[key][2], productsInCategory(key), 'category.html?c=' + key);
    }
  }
  secEl.innerHTML = html;
  carousel();
}
