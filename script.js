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
