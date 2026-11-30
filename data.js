const CUR = '₹';
const USD_TO_INR = 83;
const FREE_DELIVERY_THRESHOLD_INR = 35 * USD_TO_INR;
const DELIVERY_FEE_INR = 3.99 * USD_TO_INR;

const CATS = {
  vegetables: ['Vegetables', '', 'Freshly farmed and picked this morning.'],
  fruits: ['Fruits', '', 'Sweet, seasonal and juicy picked at peak ripeness.'],
  bakery: ['Bakery', '', 'Oven-fresh bread, pastries and treats baked daily.'],
  pantry: ['Honey & Pantry', '', 'Natural raw honey, organic spices and pantry staples.'],
  pottery: ['Pottery', '', 'Wheel-thrown ceramic homeware by master potters.'],
  sculptures: ['Sculptures', '', 'Carved, cast and hand-chiselled statement art.'],
  art: ['Art', '', 'Original paintings, watercolours and fine gallery prints.'],
  handicrafts: ['Handicrafts', '', 'Traditional handwoven and handmade craft pieces.']
};

const VENDORS = [
  { id: 'vendor-farm', name: 'Green Valley Farms', type: 'Farms / Produce', location: 'Pune, Maharashtra' },
  { id: 'vendor-orchard', name: 'Hillside Fruit Orchards', type: 'Fruit Orchards', location: 'Shimla, Himachal Pradesh' },
  { id: 'vendor-bakery', name: 'Morning Hearth Bakery', type: 'Artisan Bakeries', location: 'Bengaluru, Karnataka' },
  { id: 'vendor-pantry', name: 'The Preserving Pantry', type: 'Pantry / Preserves', location: 'Nashik, Maharashtra' },
  { id: 'vendor-pottery', name: 'Earth & Ember Studio', type: 'Pottery / Ceramics', location: 'Jaipur, Rajasthan' },
  { id: 'vendor-sculptor', name: 'Stone & Grain Workshop', type: 'Sculptors / Carvers', location: 'Mysuru, Karnataka' },
  { id: 'vendor-art', name: 'Common Ground Art Studio', type: 'Fine Artists', location: 'Kochi, Kerala' },
  { id: 'vendor-crafts', name: 'Neighbourhood Handcrafts', type: 'Handicrafts', location: 'Kutch, Gujarat' }
];

function readLocalStorageJson(key, fallback) {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : fallback;
}

function isCustomerAuthenticated() {
  return localStorage.getItem('c-authenticated') === 'true' &&
    Boolean(localStorage.getItem('c-username'));
}

function requireCustomerAuthentication(message) {
  if (isCustomerAuthenticated()) return true;
  window.alert(message || 'Please log in as a customer to continue.');
  localStorage.setItem('action', 'login');
  window.location.href = 'customer.html';
  return false;
}

function getVendors() {
  const savedVendors = readLocalStorageJson('vendors', []);
  const vendors = VENDORS.slice();
  if (!Array.isArray(savedVendors)) return vendors;

  savedVendors.forEach(function (vendor) {
    if (!vendor || !vendor.id) return;
    const existingIndex = vendors.findIndex(function (item) { return item.id === vendor.id; });
    if (existingIndex >= 0) vendors[existingIndex] = Object.assign({}, vendors[existingIndex], vendor);
    else vendors.push(vendor);
  });
  return vendors;
}

function vendorForProduct(product) {
  const vendor = getVendors().find(function (item) { return item.id === product.vendorId; });
  return {
    id: product.vendorId || '',
    name: (vendor && vendor.name) || product.vendorName || 'Local maker',
    type: (vendor && vendor.type) || product.vendorType || 'Local vendor',
    location: (vendor && vendor.location) || ''
  };
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character];
  });
}

function vendorIdForCategory(category) {
  const categoryVendors = {
    vegetables: 'vendor-farm',
    fruits: 'vendor-orchard',
    bakery: 'vendor-bakery',
    pantry: 'vendor-pantry',
    pottery: 'vendor-pottery',
    sculptures: 'vendor-sculptor',
    art: 'vendor-art',
    handicrafts: 'vendor-crafts'
  };
  return categoryVendors[category] || 'vendor-farm';
}

const IMAGE_MAP = {
  // Vegetables
  'Ripe Tomatoes': 'images/clean_tomato.jpg?v=5',
  'Carrots': 'images/clean_carrot.jpg?v=5',
  'Broccoli': 'images/clean_broccoli.jpg?v=5',
  'Baby Spinach': 'images/clean_spinach.jpg?v=5',
  'Capsicum(colourful)': 'images/clean_capsicum.jpg?v=5',
  'Cucumbers': 'images/clean_cucumber.jpg?v=5',
  // Fruits
  'Shimla Red Apples': 'images/clean_apple.jpg?v=5',
  'Ripe Bananas': 'images/clean_banana.jpg?v=5',
  'Fresh Strawberries': 'images/clean_strawberry.jpg?v=5',
  'Alphonso Mangoes': 'images/clean_mango.jpg?v=5',
  'Juicy Oranges': 'images/clean_orange.jpg?v=5',
  'Seedless Grapes': 'images/clean_grapes.jpg?v=5',
  // Bakery
  'Butter Croissants': 'images/clean_croissant.jpg?v=5',
  'Sourdough Loaf': 'images/clean_sourdough.jpg?v=5',
  'Frosted Cupcakes': 'images/clean_cupcake.jpg?v=5',
  'Chocolate Chip Cookies': 'images/clean_cookies.jpg?v=5',
  'Fresh Cream Cake': 'images/clean_cake.jpg?v=5',
  'French Baguette': 'images/clean_baguette.jpg?v=5',
  // Pantry
  'Raw Wild Honey': 'pantry.jpeg',
  'Mixed Fruit Jam': 'mixedfruitjam.jpeg',
  'Whole Spice Box': 'images/clean_spices.jpg?v=5',
  'Cold-Pressed Olive Oil': 'images/clean_oliveoil.jpg?v=5',
  'Herbal Green Tea': 'images/clean_tea.jpg?v=5',
  'Roasted Almonds': 'ALMONDS.jpeg',
  // Pottery
  'Terracotta Water Pot': 'images/clean_pottery.jpg?v=5',
  'Ceramic Coffee Mug': 'images/clean_mug.jpg?v=5',
  'Blue Glazed Teapot': 'images/clean_teapot.jpg?v=5',
  'Studio Flower Vase': 'images/clean_vase.jpg?v=5',
  'Clay Planter Pot': 'images/clean_planter.jpg?v=5',
  'Handmade Dinner Plates': 'images/clean_plate.jpg?v=5',
  // Sculptures
  'Meditating Buddha': 'med buddha.jpg',
  'Classic Marble Bust': 'images/clean_bust.jpg?v=5',
  'Carved Wooden Figure': 'images/clean_woodcarving.jpg?v=5',
  'Modern Abstract Sculpture': 'images/clean_sculpture.jpg?v=5',
  'Bronze Garden Statue': 'gardenstatue.jpeg',
  'Lord Ganesha Idol': 'lordganesha.jpeg',
  // Art
  'Landscape Oil Painting': 'images/clean_painting.jpg?v=5',
  'Watercolour Floral': 'images/clean_watercolor.jpg?v=5',
  'Abstract Canvas': 'images/clean_abstract.jpg?v=5',
  'Hand-drawn Mandala': 'images/clean_mandala.jpg?v=5',
  'Gallery Canvas Print': 'images/clean_canvas.jpg?v=5',
  'Calligraphy Artwork': 'caligraphy.jpeg',
  // Handicrafts
  'Shoes': 'images/clean_basket.jpg?v=5',
  'Macramé Wall Hanging': 'images/clean_macrame.jpg?v=5',
  'Scented Soy Candles': 'images/clean_candle.jpg?v=5',
  'Embroidered Cushion Cover': 'images/clean_embroidery.jpg?v=5',
  'Brass Hanging Lantern': 'images/clean_lantern.jpg?v=5',
  'Handloom Cotton Rug': 'images/clean_rug.jpg?v=5'
};

const PRODUCT_DATA = [
  {
    category: 'vegetables',
    name: 'Ripe Tomatoes',
    description: 'Juicy vine-ripened tomatoes, perfect for salads, sauces and curries.',
    price: 45,
    oldPrice: 55,
    unit: 'per kg',
    imageKey: 'tomato'
  },
  {
    category: 'vegetables',
    name: 'Carrots',
    description: 'Crunchy, sweet carrots grown without chemicals.',
    price: 30,
    oldPrice: 40,
    unit: 'per kg',
    imageKey: 'carrot'
  },
  {
    category: 'vegetables',
    name: 'Broccoli',
    description: 'Tight, deep-green florets full of vitamins.',
    price: 40,
    oldPrice: 55,
    unit: 'per head',
    imageKey: 'broccoli'
  },
  {
    category: 'vegetables',
    name: 'Baby Spinach',
    description: 'Tender leaves, washed and ready to cook or eat raw.',
    price: 25,
    oldPrice: 35,
    unit: 'per bunch',
    imageKey: 'spinach'
  },
  {
    category: 'vegetables',
    name: 'Capsicum(colourful)',
    description: 'Crisp red, yellow and green peppers.',
    price: 60,
    oldPrice: 80,
    unit: 'per kg',
    imageKey: 'capsicum'
  },
  {
    category: 'vegetables',
    name: 'Cucumbers',
    description: 'Cool, crisp cucumbers straight from the vine.',
    price: 30,
    oldPrice: 40,
    unit: 'per kg',
    imageKey: 'cucumber'
  },
  {
    category: 'fruits',
    name: 'Shimla Red Apples',
    description: 'Crisp, sweet apples from mountain orchards.',
    price: 180,
    oldPrice: 220,
    unit: 'per kg',
    imageKey: 'apple'
  },
  {
    category: 'fruits',
    name: 'Ripe Bananas',
    description: 'Naturally ripened, creamy and sweet.',
    price: 120,
    oldPrice: 150,
    unit: 'per dozen',
    imageKey: 'banana'
  },
  {
    category: 'fruits',
    name: 'Fresh Strawberries',
    description: 'Plump, fragrant strawberries picked at peak ripeness.',
    price: 250,
    oldPrice: 300,
    unit: 'per box',
    imageKey: 'strawberry'
  },
  {
    category: 'fruits',
    name: 'Alphonso Mangoes',
    description: 'The king of fruits, rich, golden and dripping with flavour.',
    price: 350,
    oldPrice: 420,
    unit: 'per kg',
    imageKey: 'mango'
  },
  {
    category: 'fruits',
    name: 'Juicy Oranges',
    description: 'Sun-ripened oranges bursting with vitamin C.',
    price: 160,
    oldPrice: 200,
    unit: 'per kg',
    imageKey: 'orange'
  },
  {
    category: 'fruits',
    name: 'Seedless Grapes',
    description: 'Sweet green and black grapes, washed and ready.',
    price: 220,
    oldPrice: 260,
    unit: 'per kg',
    imageKey: 'grapes'
  },
  {
    category: 'bakery',
    name: 'Butter Croissants',
    description: 'Flaky, golden and buttery, baked every morning.',
    price: 249,
    oldPrice: 279,
    unit: 'each',
    imageKey: 'croissant'
  },
  {
    category: 'bakery',
    name: 'Sourdough Loaf',
    description: 'Slow-fermented artisan sourdough with a crackling crust.',
    price: 279,
    oldPrice: 299,
    unit: 'per loaf',
    imageKey: 'sourdough'
  },
  {
    category: 'bakery',
    name: 'Frosted Cupcakes',
    description: 'Soft vanilla cupcakes topped with creamy frosting.',
    price: 249,
    oldPrice: 279,
    unit: 'box of 4',
    imageKey: 'cupcake'
  },
  {
    category: 'bakery',
    name: 'Chocolate Chip Cookies',
    description: 'Chewy centres, crisp edges, loaded with chocolate.',
    price: 199,
    oldPrice: 229,
    unit: 'box of 6',
    imageKey: 'cookies'
  },
  {
    category: 'bakery',
    name: 'Fresh Cream Cake',
    description: 'A light sponge layered with cream and seasonal fruit.',
    price: 279,
    oldPrice: 299,
    unit: '1 kg',
    imageKey: 'cake'
  },
  {
    category: 'bakery',
    name: 'French Baguette',
    description: 'Long, crusty and airy, best eaten the same day.',
    price: 199,
    oldPrice: 229,
    unit: 'each',
    imageKey: 'baguette'
  },
  {
    category: 'pantry',
    name: 'Raw Wild Honey',
    description: 'Unprocessed honey from forest beekeepers.',
    price: 10,
    oldPrice: 13,
    unit: '500 g jar',
    imageKey: 'honey'
  },
  {
    category: 'pantry',
    name: 'Mixed Fruit Jam',
    description: 'Slow-cooked jam made with real fruit and no preservatives.',
    price: 5,
    oldPrice: 7,
    unit: '350 g jar',
    imageKey: 'jam'
  },
  {
    category: 'pantry',
    name: 'Whole Spice Box',
    description: 'Hand-picked whole spices in a gift-ready tin.',
    price: 15,
    oldPrice: 19,
    unit: 'set of 6',
    imageKey: 'spices'
  },
  {
    category: 'pantry',
    name: 'Cold-Pressed Olive Oil',
    description: 'Extra virgin olive oil, rich and fruity.',
    price: 14,
    oldPrice: 18,
    unit: '500 ml',
    imageKey: 'oliveoil'
  },
  {
    category: 'pantry',
    name: 'Herbal Green Tea',
    description: 'Loose-leaf tea with a gentle, fresh aroma.',
    price: 8,
    oldPrice: 10,
    unit: '100 g tin',
    imageKey: 'tea'
  },
  {
    category: 'pantry',
    name: 'Roasted Almonds',
    description: 'Lightly roasted, crunchy and lightly salted.',
    price: 11,
    oldPrice: 14,
    unit: '500 g pack',
    imageKey: 'almonds'
  },
  {
    category: 'pottery',
    name: 'Terracotta Water Pot',
    description: 'Traditional clay pot that keeps water naturally cool.',
    price: 18,
    oldPrice: 24,
    unit: 'each',
    imageKey: 'pottery'
  },
  {
    category: 'pottery',
    name: 'Ceramic Coffee Mug',
    description: 'Hand-glazed stoneware mug with a comfortable grip.',
    price: 9,
    oldPrice: 12,
    unit: 'each',
    imageKey: 'mug'
  },
  {
    category: 'pottery',
    name: 'Blue Glazed Teapot',
    description: 'Elegant teapot with a deep-blue glaze finish.',
    price: 28,
    oldPrice: 35,
    unit: 'each',
    imageKey: 'teapot'
  },
  {
    category: 'pottery',
    name: 'Studio Flower Vase',
    description: 'Wheel-thrown vase with a textured matte finish.',
    price: 24,
    oldPrice: 30,
    unit: 'each',
    imageKey: 'vase'
  },
  {
    category: 'pottery',
    name: 'Clay Planter Pot',
    description: 'Breathable terracotta planter for herbs and succulents.',
    price: 12,
    oldPrice: 16,
    unit: 'each',
    imageKey: 'planter'
  },
  {
    category: 'pottery',
    name: 'Handmade Dinner Plates',
    description: 'Set of speckled stoneware plates.',
    price: 38,
    oldPrice: 48,
    unit: 'set of 4',
    imageKey: 'plate'
  },
  {
    category: 'sculptures',
    name: 'Meditating Buddha',
    description: 'Serene stone-finish Buddha figure for home or garden.',
    price: 1800,
    oldPrice: 2200,
    unit: 'each',
    imageKey: 'buddha'
  },
  {
    category: 'sculptures',
    name: 'Classic Marble Bust',
    description: 'Hand-carved bust with a polished marble finish.',
    price: 2500,
    oldPrice: 3000,
    unit: 'each',
    imageKey: 'bust'
  },
  {
    category: 'sculptures',
    name: 'Carved Wooden Figure',
    description: 'Hand-carved from seasoned wood by village artisans.',
    price: 1200,
    oldPrice: 1500,
    unit: 'each',
    imageKey: 'woodcarving'
  },
  {
    category: 'sculptures',
    name: 'Modern Abstract Sculpture',
    description: 'Flowing metal form for contemporary spaces.',
    price: 2200,
    oldPrice: 2700,
    unit: 'each',
    imageKey: 'sculpture'
  },
  {
    category: 'sculptures',
    name: 'Bronze Garden Statue',
    description: 'Weather-resistant statue with an aged bronze patina.',
    price: 3500,
    oldPrice: 4200,
    unit: 'each',
    imageKey: 'statue'
  },
  {
    category: 'sculptures',
    name: 'Lord Ganesha Idol',
    description: 'Beautifully detailed idol, finished by hand.',
    price: 2800,
    oldPrice: 3300,
    unit: 'each',
    imageKey: 'ganesha'
  },
  {
    category: 'art',
    name: 'Landscape Oil Painting',
    description: 'Original oil on canvas, warm morning light over hills.',
    price: 2200,
    oldPrice: 2700,
    unit: 'each',
    imageKey: 'painting'
  },
  {
    category: 'art',
    name: 'Watercolour Floral',
    description: 'Delicate hand-painted watercolour, ready to frame.',
    price: 1200,
    oldPrice: 1500,
    unit: 'each',
    imageKey: 'watercolor'
  },
  {
    category: 'art',
    name: 'Abstract Canvas',
    description: 'Bold colour and texture on a large stretched canvas.',
    price: 1800,
    oldPrice: 2200,
    unit: 'each',
    imageKey: 'abstract'
  },
  {
    category: 'art',
    name: 'Hand-drawn Mandala',
    description: 'Intricate, meditative mandala drawn in fine ink.',
    price: 650,
    oldPrice: 800,
    unit: 'each',
    imageKey: 'mandala'
  },
  {
    category: 'art',
    name: 'Gallery Canvas Print',
    description: 'Museum-quality print on thick canvas.',
    price: 950,
    oldPrice: 1200,
    unit: 'each',
    imageKey: 'canvas'
  },
  {
    category: 'art',
    name: 'Calligraphy Artwork',
    description: 'Elegant hand-lettered calligraphy on textured paper.',
    price: 800,
    oldPrice: 1000,
    unit: 'each',
    imageKey: 'calligraphy'
  },
  {
    category: 'handicrafts',
    name: 'Shoes',
    description: 'Comfortable handcrafted shoes made with care.',
    price: 16,
    oldPrice: 22,
    unit: 'each',
    imageKey: 'basket'
  },
  {
    category: 'handicrafts',
    name: 'Macramé Wall Hanging',
    description: 'Boho cotton-rope wall hanging, knotted by hand.',
    price: 26,
    oldPrice: 34,
    unit: 'each',
    imageKey: 'macrame'
  },
  {
    category: 'handicrafts',
    name: 'Scented Soy Candles',
    description: 'Hand-poured soy candles in glass jars.',
    price: 13,
    oldPrice: 17,
    unit: 'set of 2',
    imageKey: 'candle'
  },
  {
    category: 'handicrafts',
    name: 'Embroidered Cushion Cover',
    description: 'Hand-embroidered cotton cover with traditional motifs.',
    price: 20,
    oldPrice: 26,
    unit: 'each',
    imageKey: 'embroidery'
  },
  {
    category: 'handicrafts',
    name: 'Brass Hanging Lantern',
    description: 'Hand-finished lantern that casts beautiful patterns.',
    price: 32,
    oldPrice: 40,
    unit: 'each',
    imageKey: 'lantern'
  },
  {
    category: 'handicrafts',
    name: 'Handloom Cotton Rug',
    description: 'Soft, durable woven rug in earthy tones.',
    price: 42,
    oldPrice: 55,
    unit: 'each',
    imageKey: 'rug'
  }
];

const BASE_PRODUCTS = PRODUCT_DATA.map((product, index) => {
  const pricesAreInRupees =
    product.category === 'vegetables' ||
    product.category === 'fruits' ||
    product.category === 'bakery' ||
    product.category === 'sculptures' ||
    product.category === 'art';
  const image = IMAGE_MAP[product.name] ||
    `images/clean_${product.imageKey}.jpg?v=5`;

  return {
    id: index + 1,
    cat: product.category,
    name: product.name,
    des: product.description,
    price: pricesAreInRupees
      ? product.price
      : Math.round(product.price * USD_TO_INR),
    old: pricesAreInRupees
      ? product.oldPrice
      : Math.round(product.oldPrice * USD_TO_INR),
    unit: product.unit,
    kw: product.imageKey,
    img: image,
    vendorId: vendorIdForCategory(product.category),
    stock: 20
  };
});

const savedVendorProducts = readLocalStorageJson('vendorProducts', []);
const savedProductStockValue = readLocalStorageJson('productStock', {});
const savedProductStock = savedProductStockValue && typeof savedProductStockValue === 'object'
  ? savedProductStockValue
  : {};
const PRODUCTS = BASE_PRODUCTS.map(function (product) {
  const stock = savedProductStock[product.id];
  return Object.assign({}, product, {
    stock: Number.isInteger(Number(stock)) && Number(stock) >= 0 ? Number(stock) : product.stock
  });
}).concat(Array.isArray(savedVendorProducts) ? savedVendorProducts : []).map(function (product) {
  const vendor = vendorForProduct(product);
  return Object.assign({}, product, {
    vendorName: vendor.name,
    vendorType: vendor.type,
    stock: Number.isInteger(Number(product.stock)) && Number(product.stock) >= 0 ? Number(product.stock) : 0
  });
});

function persistCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function createCheckoutOrder() {
  const cart = getCart();
  const items = Object.keys(cart).map(function (id) {
    const product = PRODUCTS.find(function (item) { return String(item.id) === String(id); });
    if (!product) return null;
    const vendor = vendorForProduct(product);
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cart[id].quantity,
      vendorId: cart[id].vendorId || vendor.id,
      vendorName: cart[id].vendorName || vendor.name,
      vendorType: cart[id].vendorType || vendor.type
    };
  }).filter(Boolean);

  if (!items.length) return null;
  const order = {
    id: 'GN-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    createdAt: new Date().toISOString(),
    status: 'Pending',
    paymentMethod: localStorage.getItem('checkoutPaymentMethod') || 'Not specified',
    address: localStorage.getItem('checkoutAddress') || '',
    customerUsername: localStorage.getItem('c-username') || '',
    customerName: localStorage.getItem('c-username') || '',
    customerEmail: localStorage.getItem('c-email') || '',
    total: Number(localStorage.getItem('checkoutTotal')) || 0,
    items: items
  };
  const orders = readLocalStorageJson('orders', []);
  const savedOrders = Array.isArray(orders) ? orders : [];
  savedOrders.unshift(order);
  localStorage.setItem('orders', JSON.stringify(savedOrders));
  localStorage.setItem('latestOrderId', order.id);
  if (typeof logActivity === 'function') {
    logActivity('Customer ' + order.customerName + ' placed order ' + order.id +
      ' for ₹' + order.total.toFixed(2) + '.');
  }
  return order;
}

const off = p => Number(((1 - p.price / p.old) * 100).toFixed(2));
const formatPrice = p => p.price;
const formatOldPrice = p => p.old;

const photo = p => {
  if (p && p.img) return p.img;
  if (p && p.kw) return `images/clean_${p.kw}.jpg?v=5`;
  return 'images/clean_tomato.jpg?v=5';
};

function imgFallback(el, cat) {
  if (!el) return;
  el.onerror = null;
  const emoji = (CATS[cat] && CATS[cat][1]) || '🌿';
  el.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23F4F7F4"/><text x="50" y="58" font-size="40" text-anchor="middle">${emoji}</text></svg>`;
}

const FB = c => `imgFallback(this, '${c || "vegetables"}')`;

// Card Component with 100% Consistent Sizing & Quick View trigger
function card(p) {
  const discount = off(p);
  const discountHtml = discount > 0 ? `<span class="tag">${discount.toFixed(2)}% OFF</span>` : '';
  const oldPriceHtml = p.old && p.old > p.price ? `<s class="old-price">${CUR}${formatOldPrice(p)}</s>` : '';
  const isWish = isInWishlist(p.id);

  const vendor = vendorForProduct(p);
  return `
  <article class="card" data-id="${p.id}" data-category="${p.cat}">
    <div class="card-img-wrap" onclick="openQuickView(${p.id})">
      ${discountHtml}
      <button class="wishlist-btn ${isWish ? 'in-wishlist' : ''}" data-id="${p.id}" onclick="event.stopPropagation(); toggleWishlist(${p.id});" aria-label="Add to wishlist" title="Add to wishlist">
        ${isWish ? '♥' : '♡'}
      </button>
      <div class="card-img-link">
        <img loading="lazy" src="${escapeHtml(photo(p))}" alt="${escapeHtml(p.name)}" class="product-thumb" onerror="${FB(p.cat)}">
      </div>
      <button class="quick-view-hover-btn" onclick="event.stopPropagation(); openQuickView(${p.id});">
        👁 Quick Preview
      </button>
    </div>
    <div class="card-info">
      <div class="card-cat">${escapeHtml((CATS[p.cat] && CATS[p.cat][0]) || p.cat)}</div>
      <h3 class="card-title">
        <a href="product.html?id=${p.id}" onclick="event.preventDefault(); openQuickView(${p.id});">${escapeHtml(p.name)}</a>
      </h3>
      <div class="card-unit">${escapeHtml(p.unit)}</div>
      <div class="card-vendor">Sold by ${escapeHtml(vendor.name)} · ${escapeHtml(vendor.type)}</div>
      <div class="card-bottom">
        <div class="price-wrap">
          <span class="price">${CUR}${formatPrice(p)}</span>
          ${oldPriceHtml}
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id});" aria-label="Add ${p.name} to cart">
          <span class="plus-icon">+</span> Add
        </button>
      </div>
    </div>
  </article>`;
}

// Shopping cart state and methods
function getCart() {
  var savedCart = localStorage.getItem('cart');
  if (!savedCart) return {};

  try {
    var parsed = JSON.parse(savedCart);
    var normalized = {};
    Object.keys(parsed || {}).forEach(function (id) {
      var product = PRODUCTS.find(function (item) { return String(item.id) === String(id); });
      var savedItem = parsed[id];
      var quantity = typeof savedItem === 'number' ? savedItem : Number(savedItem && savedItem.quantity);
      if (!product || !Number.isFinite(quantity) || quantity <= 0) return;
      const vendor = vendorForProduct(product);
      normalized[id] = {
        quantity: quantity,
        vendorId: (savedItem && savedItem.vendorId) || vendor.id,
        vendorName: (savedItem && savedItem.vendorName) || vendor.name,
        vendorType: (savedItem && savedItem.vendorType) || vendor.type
      };
    });
    return normalized;
  } catch (error) {
    return {};
  }
}

function addToCart(id, q = 1) {
  var cart = getCart();
  var product = PRODUCTS.find(function (item) { return item.id === id; });
  if (!product) return;
  var vendor = vendorForProduct(product);
  var current = cart[id] ? cart[id].quantity : 0;
  cart[id] = {
    quantity: current + q,
    vendorId: vendor.id,
    vendorName: vendor.name,
    vendorType: vendor.type
  };
  persistCart(cart);
  updBadge();
  toast('🛒 Added ' + (q > 1 ? q + '× ' : '') + product.name + ' to cart');
}

function toggleWishlist(id) {
  var wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
  var position = wishlist.indexOf(id);

  if (position >= 0) {
    wishlist.splice(position, 1);
    toast('Removed from wishlist');
  } else {
    wishlist.push(id);
    toast('Added to wishlist ♥');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistUI();
}

function isInWishlist(id) {
  try {
    return JSON.parse(localStorage.getItem('wishlist') || '[]').includes(id);
  } catch (e) {
    return false;
  }
}

function updateWishlistUI() {
  var buttons = document.querySelectorAll('.wishlist-btn');
  for (var i = 0; i < buttons.length; i++) {
    var btn = buttons[i];
    var id = parseInt(btn.dataset.id);
    if (isInWishlist(id)) {
      btn.textContent = '♥';
      btn.classList.add('in-wishlist');
    } else {
      btn.textContent = '♡';
      btn.classList.remove('in-wishlist');
    }
  }
}

function updBadge() {
  var cart = getCart();
  var count = 0;
  for (var id in cart) {
    if (cart.hasOwnProperty(id)) count += Number(cart[id].quantity);
  }
  var badges = document.querySelectorAll('.badge');
  for (var i = 0; i < badges.length; i++) {
    badges[i].textContent = count;
    badges[i].style.display = count > 0 ? 'inline-flex' : 'none';
  }
}

function toast(m) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.append(t);
  }
  t.textContent = m;
  t.classList.add('show');
  clearTimeout(t.h);
  t.h = setTimeout(() => t.classList.remove('show'), 2200);
}

function carousel() {
  var sections = document.querySelectorAll('.product');
  for (var i = 0; i < sections.length; i++) {
    var container = sections[i].querySelector('.product-container');
    var previous = sections[i].querySelector('.pre-btn');
    var next = sections[i].querySelector('.nxt-btn');

    if (previous && container) {
      previous.onclick = function () {
        var box = this.parentElement.querySelector('.product-container');
        box.scrollLeft -= box.clientWidth * 0.75;
      };
    }
    if (next && container) {
      next.onclick = function () {
        var box = this.parentElement.querySelector('.product-container');
        box.scrollLeft += box.clientWidth * 0.75;
      };
    }
  }
}

const row = (t, sub, list, link) => `
<section class="product">
  <div class="sec-head">
    <div>
      <h2>${t}</h2>
      <p>${sub}</p>
    </div>
    ${link ? `<a class="more" href="${link}">View all →</a>` : ''}
  </div>
  <button class="pre-btn" aria-label="Previous">‹</button>
  <button class="nxt-btn" aria-label="Next">›</button>
  <div class="product-container">${list.map(card).join('')}</div>
</section>`;

// ========================================================
// PRODUCT PREVIEW / QUICK VIEW MODAL
// ========================================================
let currentQvProductId = null;

function ensureQuickViewModal() {
  if (window.location.pathname.includes('cart.html') ||
      window.location.pathname.includes('order.html') ||
      window.location.pathname.includes('customer-dashboard.html')) return;
  if (document.getElementById('qv-overlay')) return;

  const modalHtml = `
    <div id="qv-overlay" class="qv-overlay" style="display:none;" onclick="closeQuickView(event)">
      <div class="qv-modal" onclick="event.stopPropagation()">
        <button class="qv-close-btn" onclick="closeQuickView()" aria-label="Close Preview">&times;</button>
        <div class="qv-modal-grid">
          <!-- Left: Image Gallery & Zoom -->
          <div class="qv-left">
            <div class="qv-image-stage">
              <span id="qv-badge" class="qv-badge"></span>
              <img id="qv-main-img" src="" alt="Product Preview" class="qv-main-img" />
            </div>
            <div id="qv-thumbs" class="qv-thumbs"></div>
          </div>

          <!-- Right: Product Information & Controls -->
          <div class="qv-right">
            <div id="qv-category" class="qv-category"></div>
            <h2 id="qv-title" class="qv-title"></h2>
            <p id="qv-vendor" class="qv-vendor"></p>
            
            <div class="qv-status-badge">
              <span class="status-indicator"></span> In Stock &middot; Handpicked Daily
            </div>

            <div class="qv-pricing-block">
              <span id="qv-price" class="qv-price"></span>
              <s id="qv-old" class="qv-old"></s>
              <span id="qv-discount" class="qv-discount"></span>
              <span id="qv-unit" class="qv-unit"></span>
            </div>

            <p id="qv-desc" class="qv-desc"></p>

            <div class="qv-divider"></div>

            <!-- Quantity & Wishlist -->
            <div class="qv-controls-row">
              <div class="qv-qty-box">
                <span class="qty-label">Quantity:</span>
                <div class="qty-stepper">
                  <button type="button" class="stepper-btn" onclick="adjustQvQty(-1)">&minus;</button>
                  <span id="qv-qty-val" class="stepper-val">1</span>
                  <button type="button" class="stepper-btn" onclick="adjustQvQty(1)">&#43;</button>
                </div>
              </div>

              <button id="qv-wish-btn" type="button" class="qv-wishlist-action" onclick="toggleQvWishlist()" title="Add to Wishlist">
                <span id="qv-wish-icon">&hearts;</span> <span id="qv-wish-text">Wishlist</span>
              </button>
            </div>

            <!-- Action Buttons -->
            <div class="qv-buttons-group">
              <button type="button" class="qv-add-cart-btn" onclick="addFromQuickView()">
                🛒 Add to Cart
              </button>
              <button type="button" class="qv-buy-now-btn" onclick="buyNowFromQuickView()">
                ⚡ Buy Now
              </button>
            </div>

            <!-- Value Perks -->
            <div class="qv-perks-list">
              <div class="qv-perk-item">🌿 100% Organically Grown / Handcrafted</div>
              <div class="qv-perk-item">🚚 Free Delivery on orders over ₹2,905</div>
              <div class="qv-perk-item">✨ Freshness &amp; Quality Guarantee</div>
            </div>

            <div class="qv-permalink">
              <a id="qv-full-page-link" href="#">Open Full Product Details Page &rarr;</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeQuickView();
  });
}

function openQuickView(id) {
  ensureQuickViewModal();
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  currentQvProductId = id;

  const overlay = document.getElementById('qv-overlay');
  const mainImg = document.getElementById('qv-main-img');
  const badge = document.getElementById('qv-badge');
  const catEl = document.getElementById('qv-category');
  const titleEl = document.getElementById('qv-title');
  const vendorEl = document.getElementById('qv-vendor');
  const priceEl = document.getElementById('qv-price');
  const oldEl = document.getElementById('qv-old');
  const discountEl = document.getElementById('qv-discount');
  const unitEl = document.getElementById('qv-unit');
  const descEl = document.getElementById('qv-desc');
  const qtyVal = document.getElementById('qv-qty-val');
  const fullPageLink = document.getElementById('qv-full-page-link');
  const thumbsContainer = document.getElementById('qv-thumbs');

  const discount = off(p);
  const imgSrc = photo(p);

  mainImg.src = imgSrc;
  mainImg.alt = p.name;
  mainImg.onerror = () => imgFallback(mainImg, p.cat);

  if (discount > 0) {
    badge.textContent = `${discount.toFixed(2)}% OFF`;
    badge.style.display = 'inline-block';
    discountEl.textContent = `${discount.toFixed(2)}% OFF`;
    discountEl.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
    discountEl.style.display = 'none';
  }

  catEl.textContent = (CATS[p.cat] && CATS[p.cat][0]) || p.cat;
  titleEl.textContent = p.name;
  const vendor = vendorForProduct(p);
  vendorEl.textContent = `Sold by ${vendor.name} · ${vendor.type}`;
  priceEl.textContent = `${CUR}${formatPrice(p)}`;

  if (p.old && p.old > p.price) {
    oldEl.textContent = `${CUR}${formatOldPrice(p)}`;
    oldEl.style.display = 'inline';
  } else {
    oldEl.style.display = 'none';
  }

  unitEl.textContent = `(${p.unit})`;
  descEl.textContent = p.des + ' Sourced sustainably from local regional makers and farms.';
  qtyVal.textContent = '1';
  fullPageLink.href = `product.html?id=${p.id}`;

  thumbsContainer.innerHTML = `
    <img src="${imgSrc}" class="qv-thumb active" onclick="setQvImage(this.src, this)" alt="Thumbnail 1" />
    <img src="${imgSrc}" class="qv-thumb" onclick="setQvImage(this.src, this)" alt="Thumbnail 2" />
  `;

  updateQvWishlistState(p.id);

  overlay.style.display = 'flex';
  setTimeout(() => overlay.classList.add('open'), 10);
  document.body.style.overflow = 'hidden';
}

function setQvImage(src, thumbEl) {
  const mainImg = document.getElementById('qv-main-img');
  if (mainImg) mainImg.src = src;
  document.querySelectorAll('.qv-thumb').forEach(t => t.classList.remove('active'));
  if (thumbEl) thumbEl.classList.add('active');
}

function closeQuickView(e) {
  if (e && e.target && e.target.id !== 'qv-overlay' && !e.target.classList.contains('qv-close-btn') && !e.target.closest('.qv-close-btn')) return;
  const overlay = document.getElementById('qv-overlay');
  if (overlay) {
    overlay.classList.remove('open');
    setTimeout(() => {
      if (!overlay.classList.contains('open')) overlay.style.display = 'none';
    }, 280);
  }
  document.body.style.overflow = '';
}

function adjustQvQty(delta) {
  const qtyVal = document.getElementById('qv-qty-val');
  if (!qtyVal) return;
  let q = parseInt(qtyVal.textContent) || 1;
  q = Math.max(1, Math.min(99, q + delta));
  qtyVal.textContent = q;
}

function addFromQuickView() {
  if (!currentQvProductId) return;
  const qtyVal = document.getElementById('qv-qty-val');
  const qty = parseInt(qtyVal.textContent) || 1;
  addToCart(currentQvProductId, qty);
  closeQuickView();
}

function buyNowFromQuickView() {
  if (!currentQvProductId) return;
  const qtyVal = document.getElementById('qv-qty-val');
  const qty = parseInt(qtyVal.textContent) || 1;
  addToCart(currentQvProductId, qty);
  closeQuickView();
  window.location.href = 'cart.html';
}

function toggleQvWishlist() {
  if (!currentQvProductId) return;
  toggleWishlist(currentQvProductId);
  updateQvWishlistState(currentQvProductId);
}

function updateQvWishlistState(id) {
  const isWish = isInWishlist(id);
  const wishIcon = document.getElementById('qv-wish-icon');
  const wishBtn = document.getElementById('qv-wish-btn');
  const wishText = document.getElementById('qv-wish-text');
  if (wishIcon && wishBtn) {
    if (isWish) {
      wishIcon.innerHTML = '&hearts;';
      wishBtn.classList.add('in-wishlist');
      if (wishText) wishText.textContent = 'Saved';
    } else {
      wishIcon.innerHTML = '&#9825;';
      wishBtn.classList.remove('in-wishlist');
      if (wishText) wishText.textContent = 'Wishlist';
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  updBadge();
  updateWishlistUI();
  ensureQuickViewModal();
});
