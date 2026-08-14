// URL de l'API publique. Aucune clé n'est nécessaire.
const API_URL = "https://fakestoreapi.com/products";

// On garde les produits reçus de l'API dans ce tableau.
let products = [];
let cart = JSON.parse(localStorage.getItem("devshop-cart")) || [];
let selectedCategory = "all";

const productsContainer = document.querySelector("#productsContainer");
const loader = document.querySelector("#loader");
const errorMessage = document.querySelector("#errorMessage");
const searchInput = document.querySelector("#searchInput");
const categoryButtons = document.querySelector("#categoryButtons");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const cartDrawer = document.querySelector("#cartDrawer");
const cartOverlay = document.querySelector("#cartOverlay");

const categoryNames = {
  electronics: "Électronique",
  jewelery: "Bijoux",
  "men's clothing": "Hommes",
  "women's clothing": "Femmes"
};

// Récupérer les produits avec fetch + async/await.
async function loadProducts() {
  try {
    loader.classList.remove("hidden");
    errorMessage.classList.add("hidden");

    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("La réponse de l'API n'est pas correcte.");

    products = await response.json();
    createCategoryButtons();
    displayProducts();
  } catch (error) {
    errorMessage.textContent = "Impossible de charger les produits. Vérifie ta connexion internet.";
    errorMessage.classList.remove("hidden");
  } finally {
    loader.classList.add("hidden");
  }
}

// Créer les boutons de catégories à partir des données de l'API.
function createCategoryButtons() {
  const categories = [...new Set(products.map(product => product.category))];

  categoryButtons.innerHTML = '<button class="filter-button active" data-category="all">Tous</button>';

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.dataset.category = category;
    button.textContent = categoryNames[category] || category;
    categoryButtons.appendChild(button);
  });

  categoryButtons.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category;
      categoryButtons.querySelectorAll(".filter-button").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      displayProducts();
    });
  });
}

// Afficher seulement les produits qui correspondent au filtre et à la recherche.
function displayProducts() {
  const search = searchInput.value.toLowerCase().trim();

  const filteredProducts = products.filter(product => {
    const matchCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchSearch = product.title.toLowerCase().includes(search);
    return matchCategory && matchSearch;
  });

  productsContainer.innerHTML = "";

  if (filteredProducts.length === 0) {
    productsContainer.innerHTML = '<p class="message">Aucun produit trouvé.</p>';
    return;
  }

  filteredProducts.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p class="product-category">${categoryNames[product.category] || product.category}</p>
      <p class="product-price">${product.price.toFixed(2)} $</p>
      <button class="add-button" data-id="${product.id}">Ajouter</button>
    `;
    productsContainer.appendChild(card);
  });

  document.querySelectorAll(".add-button").forEach(button => {
    button.addEventListener("click", () => addToCart(Number(button.dataset.id)));
  });
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  updateCart();
}

function saveCart() {
  localStorage.setItem("devshop-cart", JSON.stringify(cart));
}

function updateCart() {
  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  cartCount.textContent = totalQuantity;
  cartTotal.textContent = totalPrice.toFixed(2);
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Ton panier est vide.</p>';
    return;
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${item.image}" alt="${item.title}">
      <div>
        <strong>${item.title}</strong>
        <div>${(item.price * item.quantity).toFixed(2)} $</div>
        <div class="cart-controls">
          <button class="quantity-button" data-action="minus" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button class="quantity-button" data-action="plus" data-id="${item.id}">+</button>
          <button class="quantity-button" data-action="remove" data-id="${item.id}">Supprimer</button>
        </div>
      </div>
    `;
    cartItems.appendChild(row);
  });

  cartItems.querySelectorAll(".quantity-button").forEach(button => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.id);
      const action = button.dataset.action;
      const item = cart.find(product => product.id === id);

      if (action === "plus") item.quantity += 1;
      if (action === "minus") item.quantity -= 1;
      if (action === "remove") item.quantity = 0;

      cart = cart.filter(product => product.quantity > 0);
      saveCart();
      updateCart();
    });
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.add("hidden");
}

document.querySelector("#cartButton").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.querySelector("#clearCart").addEventListener("click", () => {
  cart = [];
  saveCart();
  updateCart();
});
searchInput.addEventListener("input", displayProducts);

updateCart();
loadProducts();
