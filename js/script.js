// ---------- Data ----------
const MENU = [
  { id:1, name:'Taco al pastor', desc:'Doble tortilla, piña asada, cilantro y cebolla.', price:2500, cat:'tacos', spice:'🌶️🌶️', img:'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=600&auto=format&fit=crop' },
  { id:2, name:'Taco de asada', desc:'Res a la plancha, salsa verde y limón.', price:2700, cat:'tacos', spice:'🌶️', img:'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?q=80&w=600&auto=format&fit=crop' },
  { id:3, name:'Taco de camarón', desc:'Camarón al ajillo, col morada, chipotle.', price:3200, cat:'tacos', spice:'🌶️🌶️🌶️', img:'https://images.unsplash.com/photo-1512838243191-e81e8f66f1fd?q=80&w=600&auto=format&fit=crop' },
  { id:4, name:'Quesadilla suiza', desc:'Queso oaxaca derretido, pollo y rajas.', price:4200, cat:'antojos', spice:'🌶️', img:'https://images.unsplash.com/photo-1618040996337-56904b7850b9?q=80&w=600&auto=format&fit=crop' },
  { id:5, name:'Elote asado', desc:'Mayo, queso cotija, chile piquín y limón.', price:2800, cat:'antojos', spice:'🌶️🌶️', img:'https://images.unsplash.com/photo-1592476928214-c8720c414f19?q=80&w=600&auto=format&fit=crop' },
  { id:6, name:'Nachos Fuego Bravo', desc:'Totopos, frijol, queso, jalapeño y guac.', price:5200, cat:'antojos', spice:'🌶️🌶️', img:'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?q=80&w=600&auto=format&fit=crop' },
  { id:7, name:'Agua de jamaica', desc:'Refrescante, preparada al día.', price:1800, cat:'bebidas', spice:'', img:'https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=600&auto=format&fit=crop' },
  { id:8, name:'Horchata', desc:'Cremosa, con un toque de canela.', price:1800, cat:'bebidas', spice:'', img:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?q=80&w=600&auto=format&fit=crop' },
  { id:9, name:'Michelada', desc:'Cerveza, limón, salsa y chile tajín.', price:3500, cat:'bebidas', spice:'🌶️', img:'https://images.unsplash.com/photo-1608270586620-248524c67de9?q=80&w=600&auto=format&fit=crop' },
];

let cart = {}; // id -> qty
let currentFilter = 'todo';

const menuGrid = document.getElementById('menuGrid');
const menuFilters = document.getElementById('menuFilters');

function fmt(n){ return '$' + n.toLocaleString('es-CL'); }

function renderMenu(){
  const items = MENU.filter(i => currentFilter === 'todo' || i.cat === currentFilter);
  menuGrid.innerHTML = items.map(item => `
    <div class="menu-card" data-id="${item.id}">
      <div class="menu-card-img" style="background-image:url('${item.img}')">
        ${item.spice ? `<span class="spice-badge">${item.spice}</span>` : ''}
      </div>
      <div class="menu-card-body">
        <h4>${item.name}</h4>
        <p>${item.desc}</p>
        <div class="menu-card-footer">
          <span class="menu-price">${fmt(item.price)}</span>
          <button class="add-btn" data-id="${item.id}" aria-label="Agregar ${item.name}">+</button>
        </div>
      </div>
    </div>
  `).join('');

  menuGrid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(Number(btn.dataset.id));
      btn.classList.add('added');
      btn.textContent = '✓';
      setTimeout(() => { btn.classList.remove('added'); btn.textContent = '+'; }, 700);
    });
  });
}

menuFilters.addEventListener('click', (e) => {
  const chip = e.target.closest('.filter-chip');
  if (!chip) return;
  menuFilters.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentFilter = chip.dataset.filter;
  renderMenu();
});

// ---------- Cart logic ----------
const cartBtn = document.getElementById('cartBtn');
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const cartClose = document.getElementById('cartClose');
const cartItemsEl = document.getElementById('cartItems');
const cartEmpty = document.getElementById('cartEmpty');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  openCart();
}

function changeQty(id, delta){
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function renderCart(){
  const ids = Object.keys(cart);
  const totalItems = ids.reduce((sum, id) => sum + cart[id], 0);
  cartCount.textContent = totalItems;

  if (ids.length === 0){
    cartItemsEl.innerHTML = '<p class="cart-empty">Tu carrito está vacío. ¡Agrega algo picante! 🌶️</p>';
    cartTotal.textContent = fmt(0);
    checkoutBtn.disabled = true;
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = ids.map(id => {
    const item = MENU.find(m => m.id === Number(id));
    const qty = cart[id];
    total += item.price * qty;
    return `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-item-info">
          <h5>${item.name}</h5>
          <span>${fmt(item.price)} c/u</span>
        </div>
        <div class="qty-control">
          <button data-id="${id}" data-delta="-1">−</button>
          <span>${qty}</span>
          <button data-id="${id}" data-delta="1">+</button>
        </div>
      </div>
    `;
  }).join('');

  cartTotal.textContent = fmt(total);
  checkoutBtn.disabled = false;

  cartItemsEl.querySelectorAll('.qty-control button').forEach(btn => {
    btn.addEventListener('click', () => changeQty(Number(btn.dataset.id), Number(btn.dataset.delta)));
  });
}

function openCart(){ cartOverlay.classList.add('open'); cartDrawer.classList.add('open'); }
function closeCart(){ cartOverlay.classList.remove('open'); cartDrawer.classList.remove('open'); }

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// ---------- Checkout ----------
const orderToast = document.getElementById('orderToast');
const orderToastText = document.getElementById('orderToastText');

checkoutBtn.addEventListener('click', () => {
  const totalItems = Object.values(cart).reduce((a,b) => a+b, 0);
  orderToastText.textContent = `${totalItems} ${totalItems === 1 ? 'producto' : 'productos'} en camino a la plancha. Estará listo en 15 minutos aprox.`;
  orderToast.classList.add('show');
  cart = {};
  renderCart();
  closeCart();
  setTimeout(() => orderToast.classList.remove('show'), 4200);
});

// ---------- Init ----------
renderMenu();
renderCart();

// ---------- Smooth scroll ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e){
    const targetId = this.getAttribute('href');
    if (targetId.length > 1){
      const target = document.querySelector(targetId);
      if (target){
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior:'smooth' });
      }
    }
  });
});
