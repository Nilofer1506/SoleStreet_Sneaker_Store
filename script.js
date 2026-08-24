const products = [
  {id:1,name:"Air Runner Red",category:"Lifestyle",price:4999,img:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=90"},
  {id:2,name:"Street Classic",category:"Everyday",price:3799,img:"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=90"},
  {id:3,name:"Urban High Top",category:"Streetwear",price:5499,img:"https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=90"},
  {id:4,name:"Court White",category:"Minimal",price:4299,img:"https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=90"},
  {id:5,name:"Retro Runner",category:"Retro",price:4599,img:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=90"},
  {id:6,name:"Night Sprint",category:"Running",price:5999,img:"https://images.unsplash.com/photo-1554130847-1d2cce1bda7b?auto=format&fit=crop&w=900&q=90"},
  {id:7,name:"Classic Black",category:"Everyday",price:3499,img:"https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=90"},
  {id:8,name:"Sport Edge",category:"Performance",price:6299,img:"https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=90"}
];

const money = n => "₹" + n.toLocaleString("en-IN");
const getCart = () => JSON.parse(localStorage.getItem("soleStreetCart") || "[]");
const saveCart = c => { localStorage.setItem("soleStreetCart", JSON.stringify(c)); updateCartCount(); };

function updateCartCount(){
  const count = getCart().reduce((sum,i)=>sum+i.qty,0);
  document.querySelectorAll("#cartCount").forEach(e=>e.textContent=count);
}

function addToCart(id){
  const cart=getCart(), item=cart.find(i=>i.id===id);
  if(item) item.qty++; else cart.push({id,qty:1});
  saveCart(cart); showToast("Added to cart");
}

function renderProducts(targetId, list){
  const el=document.getElementById(targetId); if(!el)return;
  el.innerHTML=list.map(p=>`
    <article class="product-card">
      <div class="product-img"><img src="${p.img}" alt="${p.name} sneaker product photo" loading="lazy"></div>
      <div class="product-info">
        <span class="category">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="price">${money(p.price)}</div>
        <div class="card-actions">
          <button class="small-btn primary" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    </article>`).join("");
}

function renderCart(){
  const el=document.getElementById("cartContent"); if(!el)return;
  const cart=getCart();
  if(!cart.length){el.innerHTML=`<div class="empty"><h2>Your cart is empty</h2><p>Find a pair you love and add it here.</p><a class="btn" style="margin-top:20px" href="products.html">Browse Sneakers</a></div>`;return;}
  let subtotal=0;
  const rows=cart.map(item=>{
    const p=products.find(x=>x.id===item.id); subtotal+=p.price*item.qty;
    return `<div class="cart-item">
      <img src="${p.img}" alt="${p.name}">
      <div><h3>${p.name}</h3><span class="category">${p.category}</span>
        <div class="qty"><button onclick="changeQty(${p.id},-1)">−</button><span>${item.qty}</span><button onclick="changeQty(${p.id},1)">+</button></div>
        <button class="remove" onclick="removeItem(${p.id})">Remove</button>
      </div>
      <strong class="item-price">${money(p.price*item.qty)}</strong>
    </div>`;
  }).join("");
  const shipping=subtotal>=2999?0:149, total=subtotal+shipping;
  el.innerHTML=`<div class="cart-layout"><section>${rows}</section>
    <aside class="summary"><h2>Order Summary</h2>
      <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping?money(shipping):"FREE"}</span></div>
      <div class="summary-row total"><span>Total</span><span>${money(total)}</span></div>
      <a class="btn full" href="payment.html">Proceed to Payment →</a>
    </aside></div>`;
}

function changeQty(id,delta){
  const cart=getCart(), item=cart.find(i=>i.id===id);
  if(item){item.qty+=delta;if(item.qty<=0)return removeItem(id);}
  saveCart(cart);renderCart();
}
function removeItem(id){saveCart(getCart().filter(i=>i.id!==id));renderCart();}
function showToast(text){const t=document.createElement("div");t.className="toast";t.textContent=text;document.body.appendChild(t);setTimeout(()=>t.remove(),2500);}

function renderPaymentSummary(){
  const el=document.getElementById("paymentSummary");if(!el)return;
  const cart=getCart();
  if(!cart.length){el.innerHTML="<h2>No items</h2><p>Your cart is empty.</p>";return;}
  let subtotal=0;
  const lines=cart.map(i=>{const p=products.find(x=>x.id===i.id);subtotal+=p.price*i.qty;return `<div class="order-line"><img src="${p.img}" alt=""><div><strong>${p.name} × ${i.qty}</strong><span>${money(p.price*i.qty)}</span></div></div>`}).join("");
  const shipping=subtotal>=2999?0:149;
  el.innerHTML=`<h2>Your Order</h2>${lines}<div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="summary-row"><span>Shipping</span><span>${shipping?"₹149":"FREE"}</span></div><div class="summary-row total"><span>Total</span><span>${money(subtotal+shipping)}</span></div>`;
}

function setupPayment(){
  const form=document.getElementById("paymentForm");if(!form)return;
  const card=document.getElementById("card"), expiry=document.getElementById("expiry");
  card.addEventListener("input",()=>{card.value=card.value.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim()});
  expiry.addEventListener("input",()=>{expiry.value=expiry.value.replace(/\D/g,"").slice(0,4).replace(/(\d{2})(\d)/,"$1/$2")});
  form.addEventListener("submit",e=>{
    e.preventDefault();const error=document.getElementById("formError");
    const name=document.getElementById("name").value.trim(),email=document.getElementById("email").value.trim();
    const phone=document.getElementById("phone").value.replace(/\D/g,""),pin=document.getElementById("pin").value.replace(/\D/g,"");
    const digits=card.value.replace(/\D/g,""), exp=expiry.value, cvv=document.getElementById("cvv").value.replace(/\D/g,"");
    if(!name||!email.includes("@")||phone.length!==10||!document.getElementById("address").value.trim()||pin.length!==6||digits.length!==16||!/^\d{2}\/\d{2}$/.test(exp)||cvv.length!==3){
      error.textContent="Please complete all fields with valid details.";return;
    }
    error.textContent=""; localStorage.removeItem("soleStreetCart"); updateCartCount();
    form.innerHTML=`<div class="empty" style="padding:40px 10px"><h2>✓ Order placed!</h2><p>Your demo order has been confirmed successfully.</p><a class="btn" style="margin-top:20px" href="products.html">Continue Shopping</a></div>`;
    document.getElementById("paymentSummary").innerHTML="";
  });
}
updateCartCount();
