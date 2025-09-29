const productsEl = document.getElementById("products");
const cartEl = document.getElementById("cart");
const totalEl = document.getElementById("total");
const cartBtn = document.getElementById("cartBtn");
const cartSidebar = document.getElementById("cartSidebar");
const closeCartBtn = document.getElementById("closeCart");
const cartCountEl = document.getElementById("cartCount");
const landing = document.getElementById("landing");
const shop = document.getElementById("shop");
const shopNowBtn = document.getElementById("shopNowBtn");
const searchBox = document.getElementById("searchBox");
const sortDropdown = document.getElementById("sortDropdown");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let productsCache = [];
let filteredAndSortedProducts = [];
let currentPage = 1;
const itemsPerPage = 5;

// Load products
fetch("products.json")
  .then(res => res.json())
  .then(products => {
    productsCache = products;
    displayProductsWithPagination();
    updateCartUI();
  });

// --- PRODUCT DISPLAY ---
function displayProducts(products) {
  productsEl.innerHTML = "";
  products.forEach(p => {
    const div = document.createElement("div");
    div.classList.add("product");

    const inCart = cart.find(i => i.id === p.id);

    div.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>$${p.price}</p>
      <button 
        id="btn-${p.id}" 
        onclick="addToCart(${p.id})"
        class="${inCart ? 'disabled-btn' : ''}" 
        ${inCart ? 'disabled' : ''}
      >
        ${inCart ? 'Added to Cart' : 'Add to Cart'}
      </button>
    `;
    productsEl.appendChild(div);
  });
}

// --- CART FUNCTIONS ---
function addToCart(id) {
  const product = productsCache.find(p => p.id === id);
  if (!product) return;

  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity++;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, quantity: 1 });

    const btn = document.getElementById(`btn-${id}`);
    if (btn) {
      btn.innerText = "Added to Cart";
      btn.classList.add("disabled-btn");
      btn.disabled = true;
    }
  }
  saveCart();
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();

  const btn = document.getElementById(`btn-${id}`);
  if (btn) {
    btn.innerText = "Add to Cart";
    btn.classList.remove("disabled-btn");
    btn.disabled = false;
  }
}

function updateCartUI() {
  cartEl.innerHTML = "";
  let total = 0;
  let count = 0;

  if (cart.length === 0) {
    cartEl.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cart.forEach(item => {
      total += item.price * item.quantity;
      count += item.quantity;

      const div = document.createElement("div");
      div.classList.add("cart-item");
      div.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div>
          <strong>${item.name}</strong><br>
          $${item.price} x ${item.quantity}
          <br>
          <button onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      `;
      cartEl.appendChild(div);
    });
  }

  totalEl.innerText = `Total: $${total}`;
  cartCountEl.innerText = count;
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// --- SIDEBAR & SHOP BUTTONS ---
cartBtn.addEventListener("click", () => cartSidebar.classList.toggle("hidden"));
closeCartBtn.addEventListener("click", () => cartSidebar.classList.add("hidden"));
shopNowBtn.addEventListener("click", () => {
  landing.classList.add("hidden");
  shop.classList.remove("hidden");
});

// --- SEARCH & SORT + PAGINATION ---
function getFilteredSortedProducts() {
  let products = [...productsCache];

  // Sort
  switch (sortDropdown.value) {
    case "priceLowHigh":
      products.sort((a, b) => a.price - b.price);
      break;
    case "priceHighLow":
      products.sort((a, b) => b.price - a.price);
      break;
    case "nameAZ":
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  // Search
  const query = searchBox.value.toLowerCase();
  if (query) {
    products = products.filter(p => p.name.toLowerCase().includes(query));
  }

  return products;
}

function displayProductsWithPagination() {
  filteredAndSortedProducts = getFilteredSortedProducts();

  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
  if (currentPage > totalPages) currentPage = totalPages || 1;

  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const productsToShow = filteredAndSortedProducts.slice(start, end);

  displayProducts(productsToShow);

  pageInfo.innerText = `Page ${currentPage} of ${totalPages || 1}`;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;
}

// Event listeners
searchBox.addEventListener("input", () => {
  currentPage = 1;
  displayProductsWithPagination();
});

sortDropdown.addEventListener("change", () => {
  currentPage = 1;
  displayProductsWithPagination();
});

prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    displayProductsWithPagination();
  }
});

nextPageBtn.addEventListener("click", () => {
  const totalPages = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    displayProductsWithPagination();
  }
});
