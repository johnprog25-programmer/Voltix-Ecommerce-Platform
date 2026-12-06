// ---------- Data ----------
const products = [
  { id: 1,  name: "Pulse Wireless Headphones", cat: "Audio",       price: 89.99,  rating: 4.6, reviews: 214, emoji: "🎧", bg: "#dfe7ff", desc: "Over-ear headphones with active noise cancelling and 40 hours of battery life." },
  { id: 2,  name: "Beat Mini Earbuds",         cat: "Audio",       price: 49.99,  rating: 4.3, reviews: 158, emoji: "🎵", bg: "#e8defc", desc: "Compact true wireless earbuds with a pocket-sized charging case." },
  { id: 3,  name: "Orbit Smart Watch",         cat: "Wearables",   price: 129.0,  rating: 4.5, reviews: 342, emoji: "⌚", bg: "#ffe3db", desc: "Tracks heart rate, sleep and workouts. Water resistant up to 50 meters." },
  { id: 4,  name: "Flex Fitness Band",         cat: "Wearables",   price: 39.5,   rating: 4.1, reviews: 97,  emoji: "💪", bg: "#ffeccc", desc: "Slim activity band with step counter and a 14 day battery." },
  { id: 5,  name: "Click Mechanical Keyboard", cat: "Computing",   price: 74.0,   rating: 4.7, reviews: 405, emoji: "⌨️", bg: "#dcf5e8", desc: "Hot-swappable switches, RGB backlight and a solid aluminum frame." },
  { id: 6,  name: "Glide Wireless Mouse",      cat: "Computing",   price: 29.99,  rating: 4.4, reviews: 188, emoji: "🖱️", bg: "#d9f1f7", desc: "Quiet clicks, ergonomic shape and a 12 month battery." },
  { id: 7,  name: "Arc 4K Webcam",             cat: "Computing",   price: 99.0,   rating: 4.2, reviews: 76,  emoji: "📷", bg: "#fde0ee", desc: "Sharp 4K video with auto focus and a built-in noise filtering mic." },
  { id: 8,  name: "Boom Portable Speaker",     cat: "Audio",       price: 59.0,   rating: 4.5, reviews: 263, emoji: "🔊", bg: "#dfe7ff", desc: "Loud, clear sound in a waterproof body. Plays for 18 hours." },
  { id: 9,  name: "Volt 20K Power Bank",       cat: "Accessories", price: 34.99,  rating: 4.6, reviews: 521, emoji: "🔋", bg: "#fff3c4", desc: "20,000 mAh capacity with fast charging for two devices at once." },
  { id: 10, name: "Snap Phone Stand",          cat: "Accessories", price: 14.5,   rating: 4.0, reviews: 64,  emoji: "📱", bg: "#e5eaf1", desc: "Foldable aluminum stand that fits phones and small tablets." },
  { id: 11, name: "Lumen Desk Lamp",           cat: "Accessories", price: 42.0,   rating: 4.4, reviews: 112, emoji: "💡", bg: "#fff3c4", desc: "Touch dimmer, three color modes and a wireless charging base." },
  { id: 12, name: "Nova Gaming Headset",       cat: "Audio",       price: 69.0,   rating: 4.3, reviews: 199, emoji: "🎮", bg: "#e8defc", desc: "Surround sound, a detachable mic and soft memory foam ear cups." }
];

const FREE_SHIPPING = 100;
const $ = (id) => document.getElementById(id);
const money = (n) => "$" + n.toFixed(2);

// ---------- State ----------
let cart = loadCart();           // { productId: quantity }
let state = { cat: "All", q: "", sort: "default" };

function loadCart() {
  try { return JSON.parse(localStorage.getItem("voltix-cart")) || {}; }
  catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem("voltix-cart", JSON.stringify(cart)); } catch {}
}

// ---------- Products ----------
function stars(r) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function renderFilters() {
  const cats = ["All", ...new Set(products.map((p) => p.cat))];
  $("filters").innerHTML = cats
    .map((c) => `<button class="chip ${c === state.cat ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");
}

function renderProducts() {
  let list = products.filter(
    (p) =>
      (state.cat === "All" || p.cat === state.cat) &&
      p.name.toLowerCase().includes(state.q.toLowerCase())
  );
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  if (state.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));

  $("empty").hidden = list.length > 0;
  $("grid").innerHTML = list
    .map(
      (p) => `
    <article class="card" data-id="${p.id}">
      <div class="thumb" style="background:${p.bg}">${p.emoji}</div>
      <div class="card-body">
        <span class="cat">${p.cat}</span>
        <h3>${p.name}</h3>
        <div class="stars">${stars(p.rating)} <small>(${p.reviews})</small></div>
        <div class="card-foot">
          <span class="price">${money(p.price)}</span>
          <button class="add" data-add="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>`
    )
    .join("");
}

// ---------- Cart ----------
function addToCart(id, qty = 1) {
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
  renderCart();
  toast("Added to cart");
}

function changeQty(id, delta) {
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, q]) => sum + products.find((p) => p.id == id).price * q, 0);
}

function renderCart() {
  const ids = Object.keys(cart);
  $("cartCount").textContent = ids.reduce((s, id) => s + cart[id], 0);
  $("cartTotal").textContent = money(cartTotal());
  $("cartItems").innerHTML = ids.length
    ? ids
        .map((id) => {
          const p = products.find((x) => x.id == id);
          return `
      <div class="item">
        <div class="mini" style="background:${p.bg}">${p.emoji}</div>
        <div>
          <h4>${p.name}</h4>
          <p>${money(p.price)}</p>
          <div class="qty">
            <button data-minus="${id}" aria-label="Decrease quantity">−</button>
            <span>${cart[id]}</span>
            <button data-plus="${id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove" data-remove="${id}">Remove</button>
      </div>`;
        })
        .join("")
    : `<p class="cart-empty">Your cart is empty. Add something from the shop.</p>`;
}

function openCart() { $("cart").classList.add("open"); $("overlay").classList.add("show"); }
function closeCart() { $("cart").classList.remove("open"); $("overlay").classList.remove("show"); }

// ---------- Modals ----------
function openModal(id) { $(id).classList.add("show"); }
function closeModals() { document.querySelectorAll(".modal").forEach((m) => m.classList.remove("show")); }

function showProduct(id) {
  const p = products.find((x) => x.id == id);
  let qty = 1;
  $("productBox").innerHTML = `
    <button class="icon-btn close" data-close>Close</button>
    <div class="big" style="background:${p.bg}">${p.emoji}</div>
    <span class="cat">${p.cat}</span>
    <h3>${p.name}</h3>
    <div class="stars">${stars(p.rating)} <small>(${p.reviews} reviews)</small></div>
    <p class="desc">${p.desc}</p>
    <div class="modal-row">
      <span class="price">${money(p.price)}</span>
      <div class="qty"><button id="mMinus" aria-label="Decrease quantity">−</button><span id="mQty">1</span><button id="mPlus" aria-label="Increase quantity">+</button></div>
      <button class="btn" id="mAdd">Add to cart</button>
    </div>`;
  $("mMinus").onclick = () => { qty = Math.max(1, qty - 1); $("mQty").textContent = qty; };
  $("mPlus").onclick = () => { qty++; $("mQty").textContent = qty; };
  $("mAdd").onclick = () => { addToCart(p.id, qty); closeModals(); };
  openModal("productModal");
}

// ---------- Checkout ----------
const rules = {
  name: (v) => (v.trim().length >= 3 ? "" : "Enter your full name (at least 3 letters)."),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? "" : "Enter a valid email like name@example.com."),
  phone: (v) => (/^[+\d][\d\s-]{7,14}$/.test(v.trim()) ? "" : "Enter a phone number with 8 to 15 digits."),
  address: (v) => (v.trim().length >= 10 ? "" : "Enter your full delivery address.")
};

function startCheckout() {
  if (!Object.keys(cart).length) return toast("Your cart is empty");
  closeCart();
  openModal("checkoutModal");
}

$("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  let valid = true;
  Object.keys(rules).forEach((field) => {
    const input = form.elements[field];
    const msg = rules[field](input.value);
    input.parentElement.classList.toggle("bad", !!msg);
    input.nextElementSibling.textContent = msg;
    if (msg) valid = false;
  });
  if (!valid) return;

  const total = cartTotal();
  const shipping = total >= FREE_SHIPPING ? "Free delivery" : "Delivery fee: $5.00";
  const name = form.elements.name.value.trim().split(" ")[0];
  const orderNo = "VX" + Math.floor(100000 + Math.random() * 900000);
  $("checkoutBody").innerHTML = `
    <div class="success">
      <h3>Thanks, ${name}! Your order is placed.</h3>
      <p>Order ${orderNo} &middot; ${money(total)} &middot; ${shipping}</p>
      <p>We sent the confirmation to ${form.elements.email.value}.</p>
    </div>`;
  cart = {};
  saveCart();
  renderCart();
});

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

// ---------- Events ----------
$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  state.cat = b.dataset.cat;
  renderFilters();
  renderProducts();
});
$("search").addEventListener("input", (e) => { state.q = e.target.value; renderProducts(); });
$("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderProducts(); });

$("grid").addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) return addToCart(+add.dataset.add);
  const card = e.target.closest(".card");
  if (card) showProduct(card.dataset.id);
});

$("cartItems").addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.plus) changeQty(t.dataset.plus, 1);
  if (t.dataset.minus) changeQty(t.dataset.minus, -1);
  if (t.dataset.remove) { delete cart[t.dataset.remove]; saveCart(); renderCart(); }
});

$("cartBtn").onclick = openCart;
$("closeCart").onclick = closeCart;
$("overlay").onclick = closeCart;
$("checkoutBtn").onclick = startCheckout;
$("clearBtn").onclick = () => { cart = {}; saveCart(); renderCart(); };

document.addEventListener("click", (e) => {
  if (e.target.matches("[data-close]") || e.target.classList.contains("modal")) closeModals();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModals(); closeCart(); } });

$("burger").onclick = () => $("menu").classList.toggle("open");
$("menu").addEventListener("click", () => $("menu").classList.remove("open"));

$("newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  toast("Subscribed. Check your inbox.");
});

// ---------- Init ----------
renderFilters();
renderProducts();
renderCart();
