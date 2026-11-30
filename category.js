var search = new URLSearchParams(window.location.search);
var category = search.get('c');
var searchText = (search.get('q') || '').toLowerCase();

var chips = document.getElementById('chips');
var grid = document.getElementById('grid');
var sort = document.getElementById('sort');

var chipsHtml = '<a class="chip ' + (category ? '' : 'on') + '" href="category.html">All</a>';
for (var key in CATS) {
  if (CATS.hasOwnProperty(key)) {
    var className = category === key ? 'chip on' : 'chip';
    chipsHtml += '<a class="' + className + '" href="category.html?c=' + key + '">' + CATS[key][1] + ' ' + CATS[key][0] + '</a>';
  }
}
chips.innerHTML = chipsHtml;

if (searchText) {
  document.getElementById('title').textContent = 'Results for "' + search.get('q') + '"';
} else if (category && CATS[category]) {
  document.getElementById('title').textContent = CATS[category][0];
} else {
  document.getElementById('title').textContent = 'All Products';
}

if (category && CATS[category] && !searchText) {
  document.getElementById('sub').textContent = CATS[category][2];
} else {
  document.getElementById('sub').textContent = 'Everything fresh, baked and handmade';
}

function showProducts() {
  var list = [];

  for (var i = 0; i < PRODUCTS.length; i++) {
    var product = PRODUCTS[i];
    var matchesCategory = !category || product.cat === category;
    var allText = product.name + ' ' + product.des + ' ' + CATS[product.cat][0];
    var matchesSearch = !searchText || allText.toLowerCase().includes(searchText);

    if (matchesCategory && matchesSearch) {
      list.push(product);
    }
  }

  if (sort.value === 'lo') {
    list.sort(function (a, b) { return a.price - b.price; });
  }
  if (sort.value === 'hi') {
    list.sort(function (a, b) { return b.price - a.price; });
  }

  document.getElementById('count').textContent = list.length + ' products';

  if (list.length === 0) {
    grid.innerHTML = '<p class="empty">No products found. Try another search.</p>';
  } else {
    var html = '';
    for (var j = 0; j < list.length; j++) {
      html += card(list[j]);
    }
    grid.innerHTML = html;
  }
}

sort.onchange = showProducts;
showProducts();
