const products = [
  { name: "Exercise Book 96 Pages", price: 1500, category: "Stationery", stock:10},
  { name: "Mathematical Set", price: 5000, category: "Stationery", stock:20},
  { name: "School Bag", price: 35000, category: "Uniform", stock:20},
  { name: "Pens - Box of 50", price: 10000, category: "Stationery", stock:20},
  { name: "A4 Ream Paper", price: 18000, category: "Stationery", stock:0},
  { name: "Scientific Calculator", price: 25000, category: "Stationery", stock: 0}
];

let cartCount = 0;
let total =0;
let cart = [];
const box = document.getElementById("products");

products.forEach(p => {
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.category = p.category;
  card.innerHTML = `
    <h3>${p.name}</h3>
    <p class="price">UGX ${p.price.toLocaleString()}</p>
    <div>
<button class="minus">-</button>
<input class="qty" type="number" value="1" min="1">
<button class="plus">+</button>
</div>
<button class="add" ${p.stock === 0 ? "disabled style='background:grey'" : ""}>
${p.stock === 0 ? "Sold Out" : "Add to Cart"}
</button>`;
let qtyInput = card.querySelector(".qty");
card.querySelector(".plus").onclick = () => qtyInput.value = Number(qtyInput.value) + 1;
card.querySelector(".minus").onclick = () => { if (qtyInput.value > 1) qtyInput.value = Number(qtyInput.value) - 1; };
    card.querySelector(".add").onclick = () => {
    let q = Number(qtyInput.value);
      cartCount+= q;
    document.getElementById("count").textContent = cartCount;
    total += p.price * q;
    cart.push(p.name + "x" + q);
    document.getElementById("total").textContent = total.toLocaleString();
  };
  box.appendChild(card);
});
document.getElementById("checkout").onclick = () => {
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const msg = `Hello Buloba Scholar's shop, I am ${name}.I want ${cart.join(",")}. Total: UGX ${total.toLocaleString()}. My phone: ${phone}`;
  window.open("https://wa.me/256700580283?text="+encodeURIComponent(msg));
};
let requirements=[
{name:"Exercise Books",qty:12,price:2000},
{name:"Pens",qty:5,price:1000},
{name:"Soap",qty:4,price:3000},
{name:"Toilet Paper",qty:6,price:1500},
{name:"Broom",qty:1,price:5000}
];

function hidePages(){document.querySelectorAll(".page").forEach(p=>p.style.display="none");}
function showPage(id){hidePages();document.getElementById(id).style.display="block";if(id=="cartPage")renderCartPage();}

function renderCartPage(){
let html="";
if(cart.length==0) html="<p>Cart is empty</p>";
cart.forEach(function(item,i){ html+="<p>"+(i+1)+". "+item+"</p>"; });
document.getElementById("cartItems").innerHTML=html;
document.getElementById("cartTotalText").textContent="Total: UGX "+total;
}

function renderReq(){
document.getElementById("reqBody").innerHTML=requirements.map((r,i)=>`
<tr><td>${r.name}</td><td>${r.qty}</td><td>${r.price}</td>
<td><button onclick="buyReq(${i})">Buy</button></td></tr>`).join("");
}
renderReq();

function buyReq(i){
let r=requirements[i];
cart.push(r.name+" x"+r.qty);
cartCount+=r.qty;
total+=r.price*r.qty;
alert(r.name+" added to cart");
updateCartUI();
}
function buyAllReq(){requirements.forEach((r,i)=>buyReq(i));alert("All requirements added!");showPage("cartPage");}

function registerStudent(){
let user={name:stuName.value,class:stuClass.value,pass:stuPass.value};
localStorage.setItem("student_"+user.name,JSON.stringify(user));
loginMsg.textContent="Account created, now click Login";
}
function loginStudent(){
let saved=JSON.parse(localStorage.getItem("student_"+stuName.value));
if(saved&&saved.pass==stuPass.value){
localStorage.setItem("currentStudent",saved.name);
userName.textContent="Hi, "+saved.name+" ("+saved.class+")";
loginMsg.textContent="Login successful";
}else loginMsg.textContent="Wrong name or password";
}
function logoutStudent(){localStorage.removeItem("currentStudent");userName.textContent="";loginMsg.textContent="Logged out";}
if(localStorage.getItem("currentStudent"))userName.textContent="Hi, "+localStorage.getItem("currentStudent");
function updateCartUI(){
let c=document.getElementById("cartCount");
if(c) c.textContent=cartCount;
let t=document.getElementById("total");
if(t) t.textContent=total;
let t2=document.getElementById("cartTotal");
if(t2) t2.textContent=total;
if(document.getElementById("cartPage").style.display=="block") renderCartPage();
}
setInterval(updateCartUI,500);
function openAdmin(){
let pass=prompt("Admin password");
if(pass!="1234"){alert("Wrong password");return;}
showPage('adminPage');
renderAdmin();
}
function renderAdmin(){
let html="";
for(let i=0;i<localStorage.length;i++){
let key=localStorage.key(i);
if(key.startsWith("student_")){
let s=JSON.parse(localStorage.getItem(key));
let myCart=localStorage.getItem("cart_"+s.name)||"No items yet";
html+="<p><b>"+s.name+"</b> - "+s.class+"<br>Cart: "+myCart+"<br><button onclick=\"deleteStudent('"+s.name+"')\">Delete</button></p><hr>";
}
}
adminList.innerHTML=html||"No students registered yet";
}
function deleteStudent(name){
localStorage.removeItem("student_"+name);
localStorage.removeItem("cart_"+name);
renderAdmin();
}
setInterval(function(){
let me=localStorage.getItem("currentStudent");
if(me) localStorage.setItem("cart_"+me,cart.join(", ")+" | Total UGX "+total);
},1000);
document.addEventListener("keydown",function(e){
if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()=="a") openAdmin();
});
if(location.hash=="#admin") openAdmin();

let banners=["🎒 BACK TO SCHOOL - Up to -50% OFF","📚 Requirement Sheet - Buy All in 1 Click","🧼 Hygiene Deals This Week"];
let b=0;
setInterval(function(){b=(b+1)%banners.length;banner.textContent=banners[b];},3000);

studentName.onchange=()=>localStorage.studentName=studentName.value;
studentClass.onchange=()=>localStorage.studentClass=studentClass.value;
studentName.value=localStorage.studentName||"";
studentClass.value=localStorage.studentClass||"";

setInterval(function(){
let end=new Date();end.setHours(23,59,59);
let d=end-new Date();
let h=Math.floor(d/3600000),m=Math.floor(d%3600000/60000),s=Math.floor(d%60000/1000);
timer.textContent=h+"h : "+m+"m : "+s+"s";
},1000); 



function showCreate(){
studentName.style.display="block";
studentClass.style.display="block";
tabCreate.style.color="#1565c0";
tabLogin.style.color="gray";
}
function showLogin(){
studentName.style.display="none";
studentClass.style.display="none";
tabLogin.style.color="#1565c0";
tabCreate.style.color="gray";
}
