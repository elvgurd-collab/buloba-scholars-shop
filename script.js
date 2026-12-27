const products = [
  { name: "Exercise Book 96 Pages", price: 1500, category: "Stationery"},
  { name: "Mathematical Set", price: 5000, category: "Stationery"},
  { name: "School Bag", price: 35000, category: "Uniform"},
  { name: "Pens - Box of 50", price: 10000, category: "Stationery"},
  { name: "A4 Ream Paper", price: 18000, category: "Stationery"},
  { name: "Scientific Calculator", price: 25000, category: "Stationery"}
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
    <button>Add to Cart🛒</button>
  `;
  card.querySelector("button").onclick = () => {
    cartCount++;
    document.getElementById("count").textContent = cartCount;
    total += p.price;
    cart.push(p.name);
    document.getElementById("total").textContent = total.toLocaleString();
  };
  box.appendChild(card);
});
document.getElementById("checkout").onclick = () => {
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const msg = `Hello Buloba Scholar's shhop, I am ${name}.I want ${cart.join(",")}. Total: UGX ${total.toLocaleString()}. My phone: ${phone}`;
  window.open("https://wa.me/256700580283?text="+encodeURIComponent(msg));
};
