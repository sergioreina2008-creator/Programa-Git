const products = [
  {id:'aguacate',name:'Aguacate Hass',unit:'Unidad · aprox. 250 g',price:3500,emoji:'🥑',tone:'green',category:'Frutas',badge:'Del día'},
  {id:'naranja',name:'Naranja Valencia',unit:'Bolsa x 6 unidades',price:5200,emoji:'🍊',tone:'orange',category:'Frutas',badge:'Dulce'},
  {id:'brocoli',name:'Brócoli fresco',unit:'Unidad · aprox. 400 g',price:4100,emoji:'🥦',tone:'green',category:'Verduras',badge:'Fresco'},
  {id:'fresas',name:'Fresas seleccionadas',unit:'Caja · 500 g',price:8900,emoji:'🍓',tone:'pink',category:'Frutas',badge:'Oferta'},
  {id:'zanahoria',name:'Zanahoria',unit:'Bolsa · 1 kg',price:3200,emoji:'🥕',tone:'orange',category:'Verduras',badge:'Orgánico'},
  {id:'banano',name:'Banano criollo',unit:'Mano · aprox. 1 kg',price:4000,emoji:'🍌',tone:'yellow',category:'Frutas',badge:'Del día'},
  {id:'lechuga',name:'Lechuga crespa',unit:'Unidad · recién cortada',price:2800,emoji:'🥬',tone:'green',category:'Verduras',badge:'Fresco'},
  {id:'tomate',name:'Tomate chonto',unit:'Bolsa · 1 kg',price:4500,emoji:'🍅',tone:'pink',category:'Verduras',badge:'Oferta'}
];
const money = amount => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(amount);
let category='Todos';
const cart = new Map();
const $ = id => document.getElementById(id);
const grid=$('productGrid'), toast=$('toast'), overlay=$('overlay'), panel=$('cartPanel');
function renderProducts(){
  const query=$('searchInput').value.trim().toLocaleLowerCase('es');
  const shown=products.filter(p=>(category==='Todos'||(category==='Ofertas'?p.badge==='Oferta':p.category===category))&&p.name.toLocaleLowerCase('es').includes(query));
  grid.innerHTML=shown.map(p=>`<article class="product-card"><div class="product-visual ${p.tone}"><span aria-hidden="true">${p.emoji}</span><span class="product-badge">${p.badge}</span></div><div class="product-info"><h3>${p.name}</h3><p class="product-unit">${p.unit}</p><div class="product-bottom"><span class="product-price">${money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="Agregar ${p.name} al carrito">+</button></div></div></article>`).join('');
  $('emptyState').classList.toggle('hidden',shown.length>0);
}
function flash(message){toast.textContent=message;toast.classList.add('show');clearTimeout(flash.timer);flash.timer=setTimeout(()=>toast.classList.remove('show'),2200);}
function itemCount(){return [...cart.values()].reduce((sum,item)=>sum+item.quantity,0);}
function updateCart(){
  const count=itemCount(); $('cartCount').textContent=count; $('cartHeadingCount').textContent=`(${count})`;
  $('openCart').setAttribute('aria-label',`Abrir carrito, ${count} ${count===1?'producto':'productos'}`);
  $('cartEmpty').classList.toggle('hidden',count>0); $('cartSummary').classList.toggle('hidden',count===0);
  $('cartItems').innerHTML=[...cart.values()].map(({product:p,quantity:q})=>`<article class="cart-row"><div class="cart-thumb" aria-hidden="true">${p.emoji}</div><div><h3>${p.name}</h3><p>${money(p.price)} · ${p.unit}</p><div class="quantity" aria-label="Cantidad de ${p.name}"><button data-change="${p.id}" data-delta="-1" aria-label="Quitar una unidad de ${p.name}">−</button><span>${q}</span><button data-change="${p.id}" data-delta="1" aria-label="Agregar una unidad de ${p.name}">+</button></div></div><b>${money(p.price*q)}</b></article>`).join('');
  const subtotal=[...cart.values()].reduce((sum,item)=>sum+item.product.price*item.quantity,0); $('subtotalValue').textContent=money(subtotal);
}
function openPanel(){panel.classList.add('open');panel.setAttribute('aria-hidden','false');overlay.classList.remove('hidden');document.body.classList.add('modal-open');$('cartTitle').focus?.();}
function closeLayers(){panel.classList.remove('open');panel.setAttribute('aria-hidden','true');document.querySelectorAll('.modal').forEach(el=>el.classList.add('hidden'));overlay.classList.add('hidden');document.body.classList.remove('modal-open');}
function openModal(id){panel.classList.remove('open');$(id).classList.remove('hidden');overlay.classList.remove('hidden');document.body.classList.add('modal-open');const first=$(id).querySelector('input,button');if(first)first.focus();}
grid.addEventListener('click',e=>{const button=e.target.closest('[data-add]');if(!button)return;const product=products.find(p=>p.id===button.dataset.add);const current=cart.get(product.id)||{product,quantity:0};current.quantity++;cart.set(product.id,current);updateCart();flash(`${product.name} agregado al carrito`);});
$('cartItems').addEventListener('click',e=>{const button=e.target.closest('[data-change]');if(!button)return;const item=cart.get(button.dataset.change);item.quantity+=Number(button.dataset.delta);if(item.quantity<=0)cart.delete(button.dataset.change);updateCart();});
$('openCart').addEventListener('click',openPanel);$('continueShopping').addEventListener('click',closeLayers);document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',closeLayers));overlay.addEventListener('click',closeLayers);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLayers();});
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;document.querySelectorAll('.filter').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});renderProducts();}));
$('searchInput').addEventListener('input',renderProducts);
$('checkoutButton').addEventListener('click',()=>openModal('checkoutModal'));
document.querySelectorAll('input[name="delivery"]').forEach(radio=>radio.addEventListener('change',()=>{const pickup=document.querySelector('input[name="delivery"]:checked').value==='Recogida en tienda';$('addressField').classList.toggle('hidden',pickup);$('address').required=!pickup;}));
$('checkoutForm').addEventListener('submit',e=>{e.preventDefault();const form=new FormData(e.currentTarget);const order={number:`MF-${Math.floor(1000+Math.random()*9000)}`,phone:form.get('customerPhone'),status:'Pedido recibido'};localStorage.setItem('maxifruver-last-order',JSON.stringify(order));$('orderNumber').textContent=order.number;cart.clear();updateCart();e.currentTarget.reset();$('addressField').classList.remove('hidden');$('address').required=true;openModal('confirmationModal');});
$('trackNewOrder').addEventListener('click',()=>{const order=JSON.parse(localStorage.getItem('maxifruver-last-order')||'null');closeLayers();openModal('trackingModal');if(order){$('trackingNumber').value=order.number;$('trackingPhone').value=order.phone;}});
$('openTracking').addEventListener('click',()=>openModal('trackingModal'));
$('trackingForm').addEventListener('submit',e=>{e.preventDefault();const order=JSON.parse(localStorage.getItem('maxifruver-last-order')||'null');const number=$('trackingNumber').value.trim().toUpperCase();const phone=$('trackingPhone').value.trim();$('trackingResult').textContent=order&&number===order.number&&phone===order.phone?`Estado de demostración: ${order.status}. El negocio aún no ha actualizado el seguimiento.`:'No encontramos un pedido de demostración con esos datos. Revisa el número y el teléfono.';});
renderProducts();updateCart();
