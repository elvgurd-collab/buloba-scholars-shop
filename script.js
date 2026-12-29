firebase.initializeApp({apiKey:"AIzaSyBEMZYiwelHewcvl4CHWQl8fFqWh1noloE",authDomain:"student-shop-71f88.firebaseapp.com",projectId:"student-shop-71f88",storageBucket:"student-shop-71f88.firebasestorage.app",messagingSenderId:"975609808432",appId:"1:975609808432:web:ab2e6848f3f58c70d40ff5"});
const db=firebase.firestore();
let products=[],orders=[],cart=[],editId=null,adminLogged=false,category="All";
db.collection("products").onSnapshot(s=>{
products=s.docs.map(d=>{let p=d.data();return{id:d.id,name:p.name||"",price:Number(p.price||0),oldPrice:Number(p.oldPrice||0),stock:Number(p.stock||0),category:p.category||"Books",img:p.img||"https://via.placeholder.com/300x200"}});
status.textContent=products.length+" products loaded";render();
},e=>{status.textContent="Firebase error: "+e.message;alert("Firebase error: "+e.message)});
db.collection("orders").onSnapshot(s=>{orders=s.docs.map(d=>({id:d.id,...d.data()}));render()},e=>console.log(e));
function setCat(c){category=c;render()}
function show(id){
if(id=="admin"&&!adminLogged){if(prompt("Admin password")!=(localStorage.adminPass||"1234"))return alert("Wrong password");adminLogged=true}
["shop","cartPage","profile","admin"].forEach(x=>document.getElementById(x).classList.add("hidden"));
document.getElementById(id).classList.remove("hidden");render()}
function adminPage(id){["overview","manageProducts","manageOrders","manageCustomers","settings"].forEach(x=>document.getElementById(x).classList.add("hidden"));document.getElementById(id).classList.remove("hidden")}
function saveProfile(){localStorage.student=studentName.value;localStorage.studentClass=studentClass.value;localStorage.studentEmail=studentEmail.value;localStorage.studentPhone=studentPhone.value;render();alert("Profile saved")}
function cleanPhone(p){p=(p||"").replace(/\D/g,"");if(p.startsWith("0"))p="256"+p.slice(1);return p}
function receiptText(o){
let rows=(o.itemDetails&&o.itemDetails.length)?o.itemDetails.map(x=>
"🛍️ "+x.name+" x"+x.qty+"\n   💵 "+Number(x.price).toLocaleString()+" x "+x.qty+" = UGX "+Number(x.amount).toLocaleString()).join("\n")
:(o.items||[]).map(x=>"🛍️ "+x).join("\n");
return `🟦🟦🟦🟦🟦🟦🟦🟦
🎓 SCHOLAR'S SHOP ✨
📚 Books ✏️ Stationery
👕 Uniform 🎒 Bags
🟦🟦🟦🟦🟦🟦🟦🟦

🎉 Hello ${o.name}!
✅ Order COMPLETE!

👤 Student: ${o.name}
🏫 Class: ${o.class||""}
🕒 ${new Date().toLocaleString()}

🧾 OFFICIAL RECEIPT
━━━━━━━━━━━━━━━━
${rows}
━━━━━━━━━━━━━━━━
💰 TOTAL
UGX ${Number(o.total||0).toLocaleString()}
━━━━━━━━━━━━━━━━

🔥 COME BACK! 🔥
📚 New books in stock
✏️ Weekly stationery offers
🎒 Bags & uniforms available

⭐⭐⭐⭐⭐
Thank you! 💙
Your success is our pride 🎓
🟦🟦🟦🟦🟦🟦🟦🟦`}
function receiptLink(o){return "mailto:"+encodeURIComponent(o.email||"")+"?subject="+encodeURIComponent("🎉 Scholar's Shop Receipt ✅")+"&body="+encodeURIComponent(receiptText(o))}
function whatsappReceiptLink(o){return "https://wa.me/"+cleanPhone(o.phone)+"?text="+encodeURIComponent(receiptText(o))}
function renderDash(){
let done=orders.filter(o=>o.status=="Completed");
let qty=done.reduce((a,o)=>a+(o.itemDetails?o.itemDetails.reduce((s,x)=>s+Number(x.qty||0),0):(o.items||[]).length),0);
let amount=done.reduce((a,o)=>a+Number(o.total||0),0);
kQty.textContent=qty;kAmount.textContent=amount.toLocaleString();
kProfit.textContent=Math.round(amount*0.3).toLocaleString();
kUnit.textContent=qty?Math.round(amount/qty).toLocaleString():"0";
kStock.textContent=products.reduce((a,p)=>a+p.price*p.stock,0).toLocaleString();
kOrders.textContent=orders.length+" / "+new Set(orders.map(o=>o.email||o.phone||o.name)).size;
let months=Array(12).fill(0);
done.forEach(o=>{let d=new Date(o.date||Date.now());months[d.getMonth()]+=Number(o.total||0)});
let max=Math.max(...months,1);
let pts=months.map((v,i)=>(20+i*52)+","+(150-v/max*130)).join(" ");
lineChart.innerHTML=`<svg viewBox="0 0 620 170" style="width:100%"><line x1="20" y1="150" x2="600" y2="150" stroke="#cbd5e1"/><polyline points="${pts}" fill="none" stroke="#334155" stroke-width="2"/>${months.map((v,i)=>`<circle cx="${20+i*52}" cy="${150-v/max*130}" r="4" fill="#0096dc"/><text x="${14+i*52}" y="${140-v/max*130}" font-size="10">${v?v.toLocaleString():""}</text>`).join("")}</svg>`;
monthBars.innerHTML=months.map((v,i)=>`<div class="barRow"><span>${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i]}</span><div class="track"><div class="fill" style="width:${v/max*100}%"></div></div><b>${v.toLocaleString()}</b></div>`).join("");
let sold={};done.forEach(o=>(o.itemDetails||[]).forEach(x=>sold[x.name]=(sold[x.name]||0)+Number(x.qty)));
let top=Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,5);let tmax=top.length?top[0][1]:1;
topBars.innerHTML=top.map(([n,v])=>`<div class="barRow"><span>${n}</span><div class="track"><div class="fill" style="width:${v/tmax*100}%"></div></div><b>${v}</b></div>`).join("")||"No completed sales yet";
let cats=["Books","Stationery","Uniform","Bags"],cols=["#0096dc","#f97316","#22c55e","#64748b"];
let vals=cats.map(c=>products.filter(p=>p.category==c).reduce((a,p)=>a+p.price*p.stock,0));
let tot=vals.reduce((a,b)=>a+b,0)||1,acc=0,parts=[];
vals.forEach((v,i)=>{let s=acc/tot*360;acc+=v;parts.push(cols[i]+" "+s+"deg "+(acc/tot*360)+"deg")});
pie.style.background="conic-gradient("+parts.join(",")+")";
pieLegend.innerHTML=cats.map((c,i)=>`<p><span style="color:${cols[i]}">■</span> ${c}: ${Math.round(vals[i]/tot*100)}% (${vals[i].toLocaleString()})</p>`).join("");
}
function render(){
profileName.textContent=localStorage.student||"Student";
if(document.activeElement!=customerName)customerName.value=localStorage.student||"";
if(document.activeElement!=customerClass)customerClass.value=localStorage.studentClass||"";
if(document.activeElement!=customerEmail)customerEmail.value=localStorage.studentEmail||"";
if(document.activeElement!=customerPhone)customerPhone.value=localStorage.studentPhone||"";
let q=(search.value||"").toLowerCase();
let list=products.filter(p=>((category=="All")||(category=="Offers"?p.oldPrice:p.category==category))&&p.name.toLowerCase().includes(q));
shopProducts.innerHTML=list.map(p=>`<div class="card"><img src="${p.img}" onclick="details('${p.id}')"><h3>${p.name}</h3><p>${p.category}</p>${p.oldPrice?`<span class="old">UGX ${p.oldPrice.toLocaleString()}</span>`:""}<p class="price">UGX ${p.price.toLocaleString()}</p><p class="stock">${p.stock>0?"Stock: "+p.stock:"Out of stock"}</p><button onclick="addCart('${p.id}')">Add to Cart</button></div>`).join("")||"No products in this category.";
cartCount.textContent=cart.reduce((a,x)=>a+x.qty,0);
cartList.innerHTML=cart.map((x,i)=>`<p><b>${x.name}</b> UGX ${x.price} <button onclick="changeQty(${i},-1)">-</button> ${x.qty} <button onclick="changeQty(${i},1)">+</button></p>`).join("")||"Cart empty";
cartTotal.textContent="Total: UGX "+cart.reduce((a,x)=>a+x.price*x.qty,0).toLocaleString();
productList.innerHTML=products.map(p=>`<p><b>${p.name}</b> ${p.category} UGX ${p.price} Stock ${p.stock} <button onclick="editProduct('${p.id}')">Edit</button><button onclick="deleteProduct('${p.id}')">Delete</button></p>`).join("")||"No products yet";
orderList.innerHTML=orders.map(o=>`<div class="card" style="border-left:8px solid ${o.status=="Completed"?"#22c55e":o.status=="Cancelled"?"#ef4444":"#f59e0b"}">
<p><b>${o.name}</b> ${o.class||""}</p><p>📧 ${o.email||"No email"}<br>📱 ${o.phone||"No WhatsApp"}</p>
<p>UGX ${Number(o.total||0).toLocaleString()}</p><p>${(o.items||[]).join(", ")}</p>
<span class="status ${o.status}">${o.status=="Completed"?"🟢 Completed":o.status=="Cancelled"?"🔴 Cancelled":"🟡 Pending"}</span><br>
${o.email?`<a class="btn" href="${receiptLink(o)}" onclick="completeOrder('${o.id}')">📧 Complete + Email</a>`:""}
${o.phone?`<a class="btn wa" href="${whatsappReceiptLink(o)}" onclick="completeOrder('${o.id}')">💬 Complete + WhatsApp</a>`:""}
${!o.email&&!o.phone?`<button onclick="completeOrder('${o.id}')">Complete</button>`:""}
<button onclick="setStatus('${o.id}','Cancelled')">Cancel</button></div>`).join("")||'<div class="card">No orders yet</div>';
customerList.innerHTML=[...new Set(orders.map(o=>o.name+" "+(o.class||"")+" "+(o.email||"")+" "+(o.phone||"")))].join("<br>")||"No customers yet";
myOrders.innerHTML=orders.filter(o=>o.name==localStorage.student).map(o=>`<p>Order UGX ${o.total} <span class="status ${o.status}">${o.status}</span></p>`).join("");
renderDash();
}
function details(id){let p=products.find(x=>x.id==id);
modalBody.innerHTML=`<img src="${p.img}" style="width:100%;height:220px;object-fit:cover;border-radius:10px"><h2>${p.name}</h2><p>${p.category}</p><p class="price">UGX ${p.price.toLocaleString()}</p><p>Stock: ${p.stock}</p><button onclick="addCart('${p.id}');modal.style.display='none'">Add to Cart</button><button onclick="modal.style.display='none'">Close</button>`;
modal.style.display="grid"}
function addCart(id){let p=products.find(x=>x.id==id);if(p.stock<1)return alert("Out of stock");
let x=cart.find(x=>x.id==id);x?x.qty++:cart.push({...p,qty:1});render();alert(p.name+" added")}
function changeQty(i,d){cart[i].qty+=d;if(cart[i].qty<1)cart.splice(i,1);render()}
async function checkout(){try{if(!cart.length)return alert("Cart empty");
if(!customerEmail.value.includes("@")&&cleanPhone(customerPhone.value).length<10)return alert("Enter email OR WhatsApp number for receipt");
localStorage.student=customerName.value;localStorage.studentClass=customerClass.value;localStorage.studentEmail=customerEmail.value;localStorage.studentPhone=customerPhone.value;
await db.collection("orders").add({name:customerName.value||"Student",class:customerClass.value,email:customerEmail.value.trim(),phone:customerPhone.value.trim(),total:cart.reduce((a,x)=>a+x.price*x.qty,0),items:cart.map(x=>x.name+" x"+x.qty),itemDetails:cart.map(x=>({name:x.name,qty:x.qty,price:x.price,amount:x.price*x.qty})),status:"Pending",receiptSent:false,date:new Date().toISOString()});
for(let x of cart){let p=products.find(p=>p.id==x.id);await db.collection("products").doc(x.id).update({stock:p.stock-x.qty})}
cart=[];alert("Order sent. Receipt will be sent when complete.");show("shop")}catch(e){alert("Checkout error: "+e.message)}}
function whatsappOrder(){let text=cart.map(x=>x.name+" x"+x.qty).join(", ")+" Total UGX "+cart.reduce((a,x)=>a+x.price*x.qty,0);
window.open("https://wa.me/?text="+encodeURIComponent("Scholar's Shop order: "+text))}
async function seedProducts(){try{
let items=[
{name:"Counter Book 200 Pages",price:8000,oldPrice:10000,stock:50,category:"Books",img:"https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600"},
{name:"Exercise Books 12 Pack",price:15000,oldPrice:18000,stock:40,category:"Books",img:"https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600"},
{name:"Mathematical Set",price:12000,oldPrice:0,stock:35,category:"Stationery",img:"https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600"},
{name:"Blue Pens 10 Pack",price:5000,oldPrice:7000,stock:100,category:"Stationery",img:"https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=600"},
{name:"Pencils 12 Pack",price:4000,oldPrice:0,stock:80,category:"Stationery",img:"https://images.unsplash.com/photo-1517971129774-8a2b38fa128e?w=600"},
{name:"Scientific Calculator",price:45000,oldPrice:55000,stock:20,category:"Stationery",img:"https://images.unsplash.com/photo-1564473185935-58113cba7d24?w=600"},
{name:"School Backpack",price:65000,oldPrice:80000,stock:25,category:"Bags",img:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"},
{name:"Lunch Box",price:18000,oldPrice:0,stock:30,category:"Bags",img:"https://images.unsplash.com/photo-1590736969955-71cc94901144?w=600"},
{name:"Water Bottle 1L",price:15000,oldPrice:20000,stock:45,category:"Bags",img:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600"},
{name:"School Shirt",price:35000,oldPrice:0,stock:30,category:"Uniform",img:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600"},
{name:"School Trousers",price:40000,oldPrice:48000,stock:30,category:"Uniform",img:"https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600"},
{name:"Black School Shoes",price:70000,oldPrice:85000,stock:20,category:"Uniform",img:"https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600"}];
let added=0;
for(let p of items){if(!products.some(x=>x.name==p.name)){await db.collection("products").add(p);added++}}
alert(added?added+" items added, check Home":"Items already added");show("shop");
}catch(e){alert("Add items error: "+e.message)}}
async function saveProduct(){try{
if(!pName.value||!pPrice.value)return alert("Enter name and price");
let p={name:pName.value.trim(),price:Number(pPrice.value),oldPrice:Number(pOldPrice.value||0),stock:Number(pStock.value||0),category:pCat.value,img:pImg.value.trim()||"https://via.placeholder.com/300x200"};
editId?await db.collection("products").doc(editId).update(p):await db.collection("products").add(p);
editId=null;pName.value=pPrice.value=pOldPrice.value=pStock.value=pImg.value="";
category="All";search.value="";alert("Saved online, check Home");show("shop");
}catch(e){alert("Save error: "+e.message)}}
function editProduct(id){let p=products.find(x=>x.id==id);editId=id;pName.value=p.name;pPrice.value=p.price;pOldPrice.value=p.oldPrice||"";pStock.value=p.stock;pCat.value=p.category;pImg.value=p.img}
async function deleteProduct(id){try{if(confirm("Delete product?"))await db.collection("products").doc(id).delete()}catch(e){alert(e.message)}}
function setStatus(id,s){db.collection("orders").doc(id).update({status:s}).catch(e=>alert(e.message))}
function completeOrder(id){db.collection("orders").doc(id).update({status:"Completed",receiptSent:true}).catch(e=>alert(e.message))}
render();
 let avatarData=localStorage.getItem('avatar')||'';
if(avatarData)document.getElementById('avatarPreview').src=avatarData;
document.getElementById('avatarFile').onchange=e=>{
  const r=new FileReader();
  r.onload=()=>{
    avatarData=r.result;
    document.getElementById('avatarPreview').src=avatarData;
    localStorage.setItem('avatar',avatarData);
  };
  r.readAsDataURL(e.target.files[0]);
};
