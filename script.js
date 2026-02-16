/* ================== DATABASE ================== */

let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let products = JSON.parse(localStorage.getItem("products"));

if(!products){
    products = [
        {id:1,name:"Luxury Red Shirt",price:890,img:"img/นฟ.png"},
        {id:2,name:"Premium Black Bag",price:1890,img:"img/youku.png"},
        {id:3,name:"Exclusive Sneakers",price:2590,img:"img/วทว.png"}
    ];
    localStorage.setItem("products", JSON.stringify(products));
}
let reviews = JSON.parse(localStorage.getItem("reviews")) || [];

function save(){
    localStorage.setItem("users",JSON.stringify(users));
    localStorage.setItem("currentUser",JSON.stringify(currentUser));
    localStorage.setItem("cart",JSON.stringify(cart));
    localStorage.setItem("orders",JSON.stringify(orders));
    localStorage.setItem("products",JSON.stringify(products));
    localStorage.setItem("reviews",JSON.stringify(reviews));
}

/* ================== UTIL ================== */

function hideAll(){
    document.querySelectorAll("section").forEach(sec=>{
        sec.classList.add("hidden");
    });
}

/* ================== AUTH ================== */

function renderAuth(){
    const auth = document.getElementById("authSection");

    if(currentUser){
        auth.innerHTML="";
        renderNav();
        showShop();
        return;
    }

    auth.innerHTML = `
        <h2>เข้าสู่ระบบ / สมัครสมาชิก</h2>
        <input id="usernameInput" placeholder="Username">
        <input id="passwordInput" type="password" placeholder="Password">
        <select id="roleInput">
            <option value="user">User</option>
        </select>
        <button onclick="register()">สมัครสมาชิก</button>
        <button onclick="login()">เข้าสู่ระบบ</button>
    `;
}

function register(){
    const u = usernameInput.value.trim();
    const p = passwordInput.value.trim();

    if(!u || !p) return alert("กรอกข้อมูลให้ครบ");
    if(users.find(x=>x.username===u)) return alert("Username ซ้ำ");

    users.push({username:u,password:p,role:"user"});
    save();
    alert("สมัครสำเร็จ");
}

function login(){
    const u = usernameInput.value.trim();
    const p = passwordInput.value.trim();

    const user = users.find(x=>x.username===u && x.password===p);
    if(!user) return alert("ข้อมูลไม่ถูกต้อง");

    currentUser = user;
    save();
    location.reload();
}

function logout(){
    currentUser = null;
    save();
    location.reload();
}

/* ================== NAV ================== */

function renderNav(){
    const nav = document.getElementById("navMenu");

    if(currentUser.role === "admin"){
        nav.innerHTML = `
            <button onclick="showShop()">สินค้า</button>
            <button onclick="showAdmin()">จัดการคำสั่งซื้อ</button>
            <button onclick="showReview()">รีวิวทั้งหมด</button>
            <button onclick="showContact()">ช่องทางติดต่อ</button>
            <button onclick="logout()">ออก (${currentUser.username})</button>
        `;
    }else{
        nav.innerHTML = `
            <button onclick="showShop()">สินค้า</button>
            <button onclick="showCart()">ตะกร้า (${cart.length})</button>
            <button onclick="showHistory()">ประวัติของฉัน</button>
            <button onclick="showReview()">รีวิว</button>
            <button onclick="showContact()">ติดต่อ</button>
            <button onclick="logout()">ออก (${currentUser.username})</button>
        `;
    }
}

/* ================== SHOP ================== */

function renderProducts(filter=""){
    const list = document.getElementById("productList");
    list.innerHTML = "";

    products
        .filter(p => p.name.toLowerCase().includes(filter.toLowerCase()))
        .forEach(p=>{
            list.innerHTML += `
            <div class="product">
                <img src="${p.img}">
                <h3>${p.name}</h3>
                <p>${p.price} บาท</p>
                <button onclick="addToCart(${p.id})">เพิ่ม</button>
            </div>`;
        });
}

function showShop(){
    hideAll();
    document.getElementById("shopSection").classList.remove("hidden");
    renderProducts();

    const search = document.getElementById("searchInput");
    if(search){
        search.oninput = function(){
            renderProducts(this.value);
        };
    }
}

function addToCart(id){

    id = Number(id);

    const item = products.find(p => Number(p.id) === id);

    if(!item){
        alert("ไม่พบสินค้า");
        return;
    }

    cart.push({
        id: item.id,
        name: item.name,
        price: item.price
    }); // ❗ ไม่ต้อง push img ไป

    try{
        save();
        renderNav();
        showToast("🛍 เพิ่มสินค้าแล้ว");
    }catch(e){
        alert("Storage เต็ม กรุณาล้างข้อมูล");
    }
}

/* ================== CART ================== */

function showCart(){
    hideAll();
    document.getElementById("cartSection").classList.remove("hidden");

    let total = 0;
    const cartDiv = document.getElementById("cartItems");
    cartDiv.innerHTML = "";

    cart.forEach((c,i)=>{
        total += c.price;
        cartDiv.innerHTML += `
            ${c.name} - ${c.price} บาท
            <button onclick="removeItem(${i})">ลบ</button><br>`;
    });

    document.getElementById("totalPrice").innerText = "รวม " + total + " บาท";
}

function removeItem(i){
    cart.splice(i,1);
    save();
    showCart();
    renderNav();
}

/* ================== CHECKOUT ================== */

function checkout(){
    if(cart.length===0) return alert("ตะกร้าว่าง");

    const total = cart.reduce((sum,i)=>sum+i.price,0);

    orders.push({
        id: Date.now(),
        user: currentUser.username,
        items: [...cart],
        total: total,
        date: new Date().toLocaleString(),
        status: "รออัปโหลดสลิป",
        slip: null
    });

    cart = [];
    save();
    renderNav();
    alert("สั่งซื้อสำเร็จ กรุณาโอนเงินและอัปโหลดสลิป");
    showHistory();
}

/* ================== HISTORY + AUTO COMPLETE ================== */

/* ================== HISTORY + COMPLETE ================== */

function showHistory(){
    hideAll();
    document.getElementById("historySection").classList.remove("hidden");

    const historyDiv = document.getElementById("orderHistory");
    historyDiv.innerHTML = "";

    const myOrders = orders.filter(o=>o.user===currentUser.username);

    myOrders.forEach(o=>{

        const orderText = `
ชื่อผู้สั่ง: ${o.user}
วันที่: ${o.date}
สินค้า: ${o.items.map(i=>i.name).join(", ")}
ยอดรวม: ${o.total} บาท
สถานะ: ${o.status}
        `;

        historyDiv.innerHTML += `
        <div style="border:1px solid rgba(157,77,255,0.4);padding:15px;margin:10px;border-radius:10px">
            📅 ${o.date}<br>
            🛒 ${o.items.map(i=>i.name).join(", ")}<br>
            💰 ${o.total} บาท<br>
            📌 สถานะ: ${o.status}<br><br>

            ${!o.slip ? `
                <input type="file" onchange="uploadSlip(event,${o.id})">
            ` : `
                <img src="${o.slip}" width="150"><br><br>

                <textarea id="text${o.id}" style="width:100%;height:120px;">
${orderText}
                </textarea><br>

                <button onclick="copyOrder(${o.id})">คัดลอกข้อความ</button>

                ${o.status !== "เสร็จสิ้นแล้ว" ? 
                    `<button onclick="finishOrder(${o.id})">เสร็จสิ้น</button>` 
                    : `<span style="color:lime">✅ เสร็จสิ้นแล้ว</span>`
                }
            `}
        </div>`;
    });
}

function uploadSlip(event,orderId){

    const file = event.target.files[0];
    if(!file) return;

    orderId = Number(orderId);  // 👈 บังคับให้เป็นตัวเลข

    const reader = new FileReader();

    reader.onload = function(e){

        const order = orders.find(o => Number(o.id) === orderId);

        if(!order){
            alert("ไม่พบคำสั่งซื้อ");
            return;
        }

        order.slip = e.target.result;
        order.status = "ชำระเงินแล้ว";

        save();
        showHistory();
    };

    reader.readAsDataURL(file);
}

/* ================== COPY + FINISH ================== */

function copyOrder(id){
    const textarea = document.getElementById("text"+id);
    textarea.select();
    textarea.setSelectionRange(0, 99999);
    document.execCommand("copy");
    alert("คัดลอกแล้ว");
}

function finishOrder(id){
    const order = orders.find(o=>o.id===id);
    order.status = "เสร็จสิ้นแล้ว";
    save();
    showHistory();
}

/* ================== INIT ================== */

document.addEventListener("DOMContentLoaded",()=>{

    // โหลดค่าล่าสุดจาก localStorage เสมอ
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    orders = JSON.parse(localStorage.getItem("orders")) || [];

    renderAuth();

    if(currentUser){
        renderNav();   // 👈 บังคับรีเฟรชเลขตะกร้า
    }

    const checkoutBtn = document.getElementById("checkoutBtn");
    if(checkoutBtn){
        checkoutBtn.onclick = checkout;
    }
});

/* ================== REVIEW ================== */

function showReview(){
    hideAll();
    document.getElementById("reviewSection").classList.remove("hidden");
    renderReviews();
}

function addReview(){
    const rating = document.getElementById("ratingInput").value;
    const text = document.getElementById("reviewText").value.trim();

    if(!text) return alert("กรอกข้อความรีวิว");

    reviews.push({
        user: currentUser.username,
        rating: rating,
        text: text,
        date: new Date().toLocaleString()
    });

    save();
    document.getElementById("reviewText").value="";
    renderReviews();
}

function renderReviews(){
    const list = document.getElementById("reviewList");
    list.innerHTML="";

    reviews.forEach(r=>{
        list.innerHTML += `
        <div style="border:1px solid rgba(157,77,255,0.4);padding:10px;margin:10px;border-radius:10px">
            👤 ${r.user}<br>
            ⭐ ${"⭐".repeat(r.rating)}<br>
            💬 ${r.text}<br>
            📅 ${r.date}
        </div>`;
    });
}

/* ================== CONTACT ================== */

function showContact(){
    hideAll();
    document.getElementById("contactSection").classList.remove("hidden");
}
/* ================== ADMIN ================== */

function showAdmin(){
    if(currentUser.role !== "admin") return;

    hideAll();
    document.getElementById("adminSection").classList.remove("hidden");

    const div = document.getElementById("adminSection");

    div.innerHTML = `
        <h2>Admin Panel</h2>

        <h3>➕ เพิ่มสินค้า</h3>
        <input id="newName" placeholder="ชื่อสินค้า"><br><br>
        <input id="newPrice" type="number" placeholder="ราคา"><br><br>
        <input id="newImage" type="file" accept="image/*"><br><br>
        <button onclick="addProduct()">เพิ่มสินค้า</button>

        <hr><br>

        <h3>🛍 สินค้าทั้งหมด</h3>
        <div id="adminProductList"></div>

        <hr><br>

        <h3>📊 สรุปยอดขาย</h3>
        <p id="totalSales"></p>

        <hr><br>

        <h3>📦 คำสั่งซื้อทั้งหมด</h3>
        <div id="allOrders"></div>
    `;

    renderAdminProducts();
    renderSalesSummary();
    renderAllOrders();
}
/* ===== LUXURY ULTRA EFFECTS ===== */

// Sparkle Generator
setInterval(()=>{
  const s=document.createElement("div");
  s.className="sparkle";
  s.style.left=Math.random()*100+"vw";
  s.style.animationDuration=(5+Math.random()*5)+"s";
  document.body.appendChild(s);
  setTimeout(()=>s.remove(),8000);
},500);

// Toast Function
function showToast(msg){
  const t=document.createElement("div");
  t.className="toast";
  t.innerText=msg;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),3000);
}
function addProduct(){
    const name = document.getElementById("newName").value.trim();
    const price = parseFloat(document.getElementById("newPrice").value);
    const fileInput = document.getElementById("newImage");
    const file = fileInput.files[0];

    if(!name || !price || !file){
        alert("กรอกข้อมูลให้ครบ");
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e){

        const newProduct = {
            id: Date.now(),
            name: name,
            price: price,
            img: e.target.result   // แปลงรูปเป็น Base64
        };

        products.push(newProduct);
        save();

        alert("เพิ่มสินค้าเรียบร้อย");
        showAdmin();
        renderProducts();
    };

    reader.readAsDataURL(file);
}
function renderAllOrders(){
    const div = document.getElementById("allOrders");
    div.innerHTML = "";

    if(orders.length === 0){
        div.innerHTML = "ยังไม่มีคำสั่งซื้อ";
        return;
    }

    orders.forEach(o=>{
        div.innerHTML += `
        <div style="border:1px solid rgba(157,77,255,0.4);padding:15px;margin:10px;border-radius:10px">
            👤 ผู้สั่ง: ${o.user}<br>
            📅 วันที่: ${o.date}<br>
            🛒 สินค้า: ${o.items.map(i=>i.name).join(", ")}<br>
            💰 ยอดรวม: ${o.total} บาท<br>
            📌 สถานะ: ${o.status}<br>
            ${o.slip ? `<img src="${o.slip}" width="120">` : "ยังไม่มีสลิป"}
        </div>`;
    });
}
function renderAdminProducts(){
    const div = document.getElementById("adminProductList");
    div.innerHTML = "";

    if(products.length === 0){
        div.innerHTML = "ยังไม่มีสินค้า";
        return;
    }

    products.forEach(p=>{
        div.innerHTML += `
        <div style="border:1px solid rgba(157,77,255,0.4);padding:15px;margin:10px;border-radius:10px">

            <img src="${p.img}" width="100"><br><br>

            <b>${p.name}</b><br>
            ${p.price} บาท<br><br>

            <button onclick="openEditProduct(${p.id})">✏ แก้ไข</button>
            <button onclick="deleteProduct(${p.id})">❌ ลบ</button>

            <div id="editBox${p.id}" style="display:none;margin-top:10px;">
                <input id="editName${p.id}" value="${p.name}"><br><br>
                <input id="editPrice${p.id}" type="number" value="${p.price}"><br><br>
                <input id="editImage${p.id}" type="file" accept="image/*"><br><br>
                <button onclick="saveEditProduct(${p.id})">💾 บันทึก</button>
            </div>

        </div>
        `;
    });
}
function deleteProduct(id){
    if(!confirm("ต้องการลบสินค้านี้ใช่หรือไม่?")) return;

    products = products.filter(p=>p.id !== id);
    save();

    alert("ลบสินค้าแล้ว");
    showAdmin();
    renderProducts();
}
function renderSalesSummary(){

    const total = orders
        .filter(o=>o.status === "เสร็จสิ้นแล้ว")
        .reduce((sum,o)=>sum + o.total, 0);

    document.getElementById("totalSales").innerHTML =
        "💰 ยอดขายรวมทั้งหมด: <b>" + total + " บาท</b>";
}
function openEditProduct(id){
    const box = document.getElementById("editBox"+id);
    box.style.display = box.style.display === "none" ? "block" : "none";
}
function saveEditProduct(id){

    const name = document.getElementById("editName"+id).value.trim();
    const price = parseFloat(document.getElementById("editPrice"+id).value);
    const fileInput = document.getElementById("editImage"+id);
    const file = fileInput.files[0];

    const product = products.find(p=>p.id === id);

    if(!name || !price){
        alert("กรอกข้อมูลให้ครบ");
        return;
    }

    product.name = name;
    product.price = price;

    if(file){
        const reader = new FileReader();
        reader.onload = function(e){
            product.img = e.target.result;
            save();
            showAdmin();
            renderProducts();
        };
        reader.readAsDataURL(file);
    }else{
        save();
        showAdmin();
        renderProducts();
    }

    alert("แก้ไขสินค้าเรียบร้อย");
}