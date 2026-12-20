// Products: existing photos retained; missing images are labeled as illustrative.
const products = [
  {id:1,name:"Unicorn Lid Mug",type:"Mugs",category:"mugs",price:299,image:"pic1.jpeg",description:"Pink ceramic mug with a unicorn-topped lid.",portrait:true},
  {id:2,name:"Sweetheart Mug Duo",type:"Mugs",category:"mugs",price:449,image:"pic2.jpeg",description:"Two pastel mugs with heart-shaped lids.",portrait:true},
  {id:3,name:"Crown Lid Mug",type:"Mugs",category:"mugs",price:299,image:"pic3.jpeg",description:"A white ceramic mug with a crown-topped lid.",portrait:true},
  {id:4,name:"Unicorn Face Mug",type:"Mugs",category:"mugs",price:349,image:"pic4.jpeg",description:"A whimsical unicorn-shaped cup."},
  {id:5,name:"Sloth Trinket Holders",type:"Keepsakes",category:"boxes",price:399,image:"pic5.jpeg",description:"A pair of adorable sloth-shaped jewellery holders."},
  {id:6,name:"Heart Charm Keychain",type:"Accessories",category:"accessories",price:149,image:"pic6.png",description:"Cute heart-and-bow keychain for bags or keys.",illustrative:true},
  {id:7,name:"Bunny Keepsake Boxes",type:"Keepsakes",category:"boxes",price:399,image:"pic7.jpeg",description:"Two ribbed trinket boxes with bunny toppers."},
  {id:8,name:"Butterfly Hair Claw Clip",type:"Accessories",category:"accessories",price:129,image:"pic8.png",description:"Pastel butterfly-shaped hair clutcher.",illustrative:true},
  {id:9,name:"Round Bow Jewellery Box",type:"Keepsakes",category:"boxes",price:249,image:"pic9.jpeg",description:"Round lavender keepsake box with a bow lid."},
  {id:10,name:"Heart Bow Jewellery Box",type:"Keepsakes",category:"boxes",price:249,image:"pic10.jpeg",description:"Heart-shaped pink and white keepsake box."},
  {id:11,name:"Ice Cream Mug",type:"Mugs",category:"mugs",price:299,image:"pic11.jpeg",description:"Playful ice-cream-cone inspired ceramic mug."},
  {id:12,name:"Monster Mug",type:"Mugs",category:"mugs",price:329,image:"pic12.jpeg",description:"Black character mug with lid and spoon."},
  {id:13,name:"Yellow Bow Mug",type:"Mugs",category:"mugs",price:299,image:"pic13.jpeg",description:"Quilted yellow mug with a pretty bow accent."},
  {id:14,name:"Mint Bow Mug",type:"Mugs",category:"mugs",price:299,image:"pic14.jpeg",description:"Quilted mint-green mug with a bow accent."}
];

const currency = n => "₹" + n.toLocaleString("en-IN");
const byId = id => products.find(product => product.id === Number(id));
const grid = document.getElementById("product-grid");
const dialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const storageKey = "bestiesBasketCartV1";
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  Object.entries(saved).forEach(([id,qty]) => {
    if (byId(id) && Number.isInteger(qty) && qty > 0 && qty <= 99) cart[id] = qty;
  });
} catch (error) { cart = {}; }

function renderProducts(category = "all") {
  grid.innerHTML = products.filter(p => category === "all" || p.category === category).map(p => `
    <article class="product-card">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" class="${p.portrait ? "portrait" : ""}" loading="lazy">
        ${p.illustrative ? '<span class="illustrative">Illustrative image</span>' : ''}
      </div>
      <div class="product-details">
        <span class="product-type">${p.type}</span>
        <h3>${p.name}</h3><p>${p.description}</p>
        <div class="price">${currency(p.price)}</div>
        <button class="add-button" type="button" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to cart</button>
      </div>
    </article>`).join("");
}
let toastTimer;
function toast(message) {
  const el=document.getElementById("toast");
  el.textContent=message;
  el.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove("visible"),1900);
}
function updateCart() {
  try { localStorage.setItem(storageKey,JSON.stringify(cart)); } catch(error) {}
  const entries = Object.entries(cart).map(([id,qty]) => ({product:byId(id),qty}));
  const count = entries.reduce((sum, entry) => sum + entry.qty, 0);
  const total = entries.reduce((sum, entry) => sum + entry.qty*entry.product.price, 0);
  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-total").textContent = currency(total);
  document.getElementById("copy-order").disabled = count === 0;
  cartItems.innerHTML = count ? entries.map(({product:p,qty}) => `
    <article class="cart-item">
      <img src="${p.image}" alt="">
      <div><div class="cart-item-name"><p>${p.name}</p><strong>${currency(p.price*qty)}</strong></div>
      <div class="cart-row"><div class="quantity" aria-label="Quantity of ${p.name}">
        <button type="button" data-change="${p.id}" data-delta="-1" aria-label="Decrease quantity of ${p.name}">−</button>
        <span>${qty}</span>
        <button type="button" data-change="${p.id}" data-delta="1" aria-label="Increase quantity of ${p.name}">+</button>
      </div><button class="remove" type="button" data-remove="${p.id}" aria-label="Remove ${p.name}">Remove</button></div></div>
    </article>`).join("") : '<div class="cart-empty"><h3>Your bag is empty</h3><p>Choose a gift from the collection to get started.</p></div>';
  document.getElementById("copy-status").textContent="";
}
function changeQuantity(id,delta) {
  if (!byId(id)) return;
  const next = Math.min(99,(cart[id] || 0) + delta);
  if(next <= 0) delete cart[id]; else cart[id]=next;
  updateCart();
}
grid.addEventListener("click", event => {
  const button=event.target.closest("[data-add]");
  if (!button) return;
  changeQuantity(button.dataset.add,1);
  toast(byId(button.dataset.add).name+" added to your bag");
  const old=button.textContent;
  button.textContent="Added ✓";
  setTimeout(()=>{ button.textContent=old === "Added ✓" ? "Add to cart" : old; },800);
});
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click",()=>{
    document.querySelectorAll(".filter").forEach(b=>{
      b.classList.toggle("active",b===button);
      b.setAttribute("aria-pressed",String(b===button));
    });
    renderProducts(button.dataset.category);
  });
});
document.getElementById("open-cart").addEventListener("click",()=>dialog.showModal());
document.getElementById("close-cart").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{ if(event.target===dialog) dialog.close(); });
cartItems.addEventListener("click",event=>{
  const change=event.target.closest("[data-change]");
  const remove=event.target.closest("[data-remove]");
  if(change) changeQuantity(change.dataset.change,Number(change.dataset.delta));
  if(remove){delete cart[remove.dataset.remove];updateCart();}
});
document.getElementById("copy-order").addEventListener("click",async()=>{
  const lines=["Hi Besties Basket! I would like to enquire about these products:"];
  let total=0;
  Object.entries(cart).forEach(([id,qty])=>{
    const p=byId(id); total+=p.price*qty;
    lines.push(qty+" × "+p.name+" — "+currency(p.price*qty));
  });
  lines.push("Estimated subtotal: "+currency(total),"Please confirm availability and final prices.");
  const summary=lines.join("\n");
  try { await navigator.clipboard.writeText(summary); document.getElementById("copy-status").textContent="Copied! Paste the summary into your Instagram message."; }
  catch(error) { window.prompt("Copy this order summary:",summary); }
});
document.getElementById("surprise-button").addEventListener("click",()=>{
  const p=products[Math.floor(Math.random()*products.length)];
  document.getElementById("surprise-result").textContent="Your surprise pick: "+p.name+" ("+currency(p.price)+")!";
});
renderProducts();
updateCart();
