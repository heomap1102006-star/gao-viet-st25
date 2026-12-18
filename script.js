const PRICE = 109000;
let cart = [];
let selectedQty = 1;

const $ = (id) => document.getElementById(id);
const money = (n) => new Intl.NumberFormat("vi-VN").format(n) + "đ";

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.qty * PRICE, 0);
  $("cartCount").textContent = count;
  $("cartSubtotal").textContent = money(total);
  $("checkoutTotal").textContent = money(total);
  $("checkoutBtn").disabled = count === 0;

  if (!cart.length) {
    $("cartItems").innerHTML = `<div class="empty-cart"><span>🛍</span><b>Giỏ hàng đang trống</b><p>Thêm sản phẩm để bắt đầu đơn hàng demo.</p></div>`;
    return;
  }
  $("cartItems").innerHTML = cart.map(item => `
    <div class="cart-line">
      <div class="cart-thumb">ST25</div>
      <div><b>Gạo ST25 túi 2 kg</b><small>${money(PRICE)} / túi</small>
        <div class="line-controls">
          <button data-action="minus" aria-label="Giảm">−</button><span>${item.qty}</span>
          <button data-action="plus" aria-label="Tăng">+</button>
          <button class="remove-item" data-action="remove">Xóa</button>
        </div>
      </div>
      <span class="line-price">${money(item.qty * PRICE)}</span>
    </div>`).join("");
  $("cartItems").querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "plus") cart[0].qty++;
      if (action === "minus") cart[0].qty = Math.max(1, cart[0].qty - 1);
      if (action === "remove") cart = [];
      updateCart();
    });
  });
}

function openCart() {
  $("cartDrawer").classList.add("open");
  $("overlay").classList.add("show");
  $("cartDrawer").setAttribute("aria-hidden", "false");
}
function closeCart() {
  $("cartDrawer").classList.remove("open");
  $("overlay").classList.remove("show");
  $("cartDrawer").setAttribute("aria-hidden", "true");
}
function openCheckout() {
  if (!cart.length) return;
  closeCart();
  $("checkoutModal").classList.add("show");
}
function closeCheckout() {
  $("checkoutModal").classList.remove("show");
}

$("minusQty").addEventListener("click", () => {
  selectedQty = Math.max(1, selectedQty - 1);
  $("productQty").textContent = selectedQty;
});
$("plusQty").addEventListener("click", () => {
  selectedQty = Math.min(99, selectedQty + 1);
  $("productQty").textContent = selectedQty;
});
$("addToCart").addEventListener("click", () => {
  if (!cart.length) cart.push({ id: "st25-2kg", qty: selectedQty });
  else cart[0].qty = Math.min(99, cart[0].qty + selectedQty);
  updateCart();
  showToast("Đã thêm gạo ST25 vào giỏ hàng.");
});
$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
$("checkoutBtn").addEventListener("click", openCheckout);
$("closeCheckout").addEventListener("click", closeCheckout);
$("checkoutModal").addEventListener("click", e => {
  if (e.target === $("checkoutModal")) closeCheckout();
});

$("checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!cart.length) return;
  const form = new FormData(e.currentTarget);
  const orderCode = "GV-" + new Date().toISOString().slice(2,10).replaceAll("-", "") + "-" + Math.floor(100 + Math.random() * 900);
  const total = cart.reduce((sum, item) => sum + item.qty * PRICE, 0);
  $("successMessage").innerHTML = `Mã đơn hàng: <strong>${orderCode}</strong><br>Người nhận: ${escapeHtml(form.get("name"))}<br>Tổng tiền sản phẩm: <strong>${money(total)}</strong>`;
  closeCheckout();
  $("successModal").classList.add("show");
  cart = [];
  selectedQty = 1;
  $("productQty").textContent = "1";
  updateCart();
  e.currentTarget.reset();
});
$("finishOrder").addEventListener("click", () => $("successModal").classList.remove("show"));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[ch]));
}

updateCart();
