// Add this at the top of app.js
document.addEventListener("DOMContentLoaded", function() {
    const phoneInput = document.getElementById('phoneNumber');
    
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            // This strips out anything that isn't a number
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }
});

// 👇 YOUR EXACT URL (Leave empty since it's on the same domain)
const API_URL = ""; 

let currentNetwork = "MTN";
let currentUser = null;
try { currentUser = JSON.parse(localStorage.getItem('ayUser')); } catch (e) { localStorage.removeItem('ayUser'); }

function initApp() {
    if (currentUser) {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        document.getElementById('greeting').innerText = `Welcome, ${currentUser.name}`;
        document.getElementById('profileName').innerText = currentUser.name;
        document.getElementById('profilePhone').innerText = currentUser.phone;
        fetchBalance(); 
    } else {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
    }
    renderNetworks();
    renderPlans();
}

function loginUser() {
    let name = document.getElementById('loginName').value;
    let phone = document.getElementById('loginPhone').value;
    if(name.length < 2 || phone.length < 11) { alert("❌ Enter valid name and 11-digit number"); return; }
    currentUser = { name: name, phone: phone };
    localStorage.setItem('ayUser', JSON.stringify(currentUser));
    initApp();
}

function logoutUser() {
    localStorage.removeItem('ayUser');
    currentUser = null;
    location.reload();
}

function showTab(id, btn) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    ['data', 'airtime', 'bills'].forEach(x => {
        let el = document.getElementById('tab-' + x);
        if(el) el.classList.add('hidden');
    });
    let target = document.getElementById('tab-' + id);
    if(target) target.classList.remove('hidden');
}

function switchView(viewId, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById('view-' + viewId).classList.remove('hidden');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if(viewId === 'history') loadHistory();
}

async function fetchBalance() {
    try {
        let res = await fetch(`${API_URL}/api/balance?phone=${currentUser.phone}`);
        let data = await res.json();
        if(data.success) {
            document.getElementById('walletBalance').innerText = "₦" + data.balance.toLocaleString();
        } else {
            document.getElementById('walletBalance').innerText = "₦0";
            console.log("Balance Error:", data);
        }
    } catch (err) {
        document.getElementById('walletBalance').innerText = "₦0";
    }
}

async function fundWallet() {
    let amt = 2000;
    try {
        let res = await fetch(`${API_URL}/api/fund`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: currentUser.phone, amount: amt })
        });
        let data = await res.json();
        if(data.success) {
            document.getElementById('walletBalance').innerText = "₦" + data.balance.toLocaleString();
            saveHistory("Wallet Funding", `Deposit`, amt, "Credit");
            alert(`✅ SUCCESS!\n\n₦${amt} added via Vercel.\nNew Balance: ₦${data.balance}`);
        } else {
            // THIS IS THE LINE WE CHANGED TO SHOW THE REAL ERROR 👇
            alert("Error: " + data.message + "\nDetails: " + JSON.stringify(data.details));
        }
    } catch (err) {
        alert("Network error. Vercel backend might be down or sleeping.");
    }
}

const COST_PRICES = {
    MTN: [ { label: "1.5GB - 1 Day (Daily)", cost: 250 }, { label: "3.5GB - 2 Days", cost: 850 }, { label: "1.5GB - 7 Days (Weekly)", cost: 650 }, { label: "1GB - 30 Days (Monthly)", cost: 245 }, { label: "2GB - 30 Days (Monthly)", cost: 490 }, { label: "5GB - 30 Days (Monthly)", cost: 1450 } ],
    GLO: [ { label: "1.5GB - 1 Day (Daily)", cost: 200 }, { label: "1GB - 30 Days (Monthly)", cost: 240 } ],
    AIRTEL: [ { label: "1.5GB - 1 Day (Daily)", cost: 250 }, { label: "1GB - 30 Days (Monthly)", cost: 250 } ],
    "9MOBILE": [ { label: "1.5GB - 1 Day (Daily)", cost: 150 }, { label: "1GB - 30 Days (Monthly)", cost: 200 } ]
};
const PROFIT_MARGIN = 100;
let PLANS = {};
for (let net in COST_PRICES) {
    PLANS[net] = COST_PRICES[net].map(p => ({ label: p.label, price: p.cost + PROFIT_MARGIN }));
}

function renderNetworks() {
    const grid = document.getElementById('networkGrid');
    if(!grid) return;
    grid.innerHTML = "";
    ["MTN", "GLO", "AIRTEL", "9MOBILE"].forEach(net => {
        let b = document.createElement("button");
        b.type = "button";
        b.className = "plan" + (net === currentNetwork ? " selected" : "");
        b.innerHTML = `<b>${net}</b>`;
        b.onclick = () => { currentNetwork = net; renderNetworks(); renderPlans(); };
        grid.appendChild(b);
    });
}

function renderPlans() {
    const sel = document.getElementById('dataPlan');
    if(!sel) return;
    sel.innerHTML = "";
    (PLANS[currentNetwork] || []).forEach((p, i) => {
        let o = document.createElement("option");
        o.value = i;
        o.textContent = `${p.label} - ₦${p.price.toLocaleString()}`;
        sel.appendChild(o);
    });
    updateTotal();
}

function updateTotal() {
    let list = PLANS[currentNetwork];
    let idx = document.getElementById('dataPlan').value;
    if(list && list[idx]) document.getElementById('totalBox').innerText = "Total: ₦" + list[idx].price.toLocaleString();
}

async function buyData() {
    let phone = document.getElementById('dataPhone').value;
    let plan = PLANS[currentNetwork][document.getElementById('dataPlan').value];
    if(phone.length < 11) { alert("❌ Enter valid phone number"); return; }
    
    try {
        let res = await fetch(`${API_URL}/api/buy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: currentUser.phone, network: currentNetwork, plan: plan.label, price: plan.price })
        });
        let data = await res.json();
        
        if(data.success) {
            document.getElementById('walletBalance').innerText = "₦" + data.newBalance.toLocaleString();
            saveHistory(`Bought ${currentNetwork} Data`, `${plan.label} to ${phone}`, plan.price, "Debit");
            alert(`✅ SUCCESS!\n\n${plan.label} sent to ${phone}.\nNew Balance: ₦${data.newBalance}`);
            document.getElementById('dataPhone').value = ""; 
        } else {
            // THIS IS THE LINE WE CHANGED TO SHOW THE REAL ERROR 👇
            alert(`❌ FAILED: ${data.message}\nDetails: ${JSON.stringify(data.details)}`);
        }
    } catch (err) {
        alert("Network error. Could not reach Vercel.");
    }
}

function buyAirtime() { alert("Airtime API coming soon!"); }
function buyBill() { alert("Bill API coming soon!"); }

function saveHistory(title, desc, amount, type) {
    let history = JSON.parse(localStorage.getItem('ayHistory_' + currentUser.phone)) || [];
    history.unshift({ title, desc, amount, type, date: new Date().toLocaleString() });
    localStorage.setItem('ayHistory_' + currentUser.phone, JSON.stringify(history));
}

function loadHistory() {
    let history = JSON.parse(localStorage.getItem('ayHistory_' + currentUser.phone)) || [];
    let list = document.getElementById('historyList');
    list.innerHTML = "";
    if(history.length === 0) { list.innerHTML = "<p style='text-align:center;color:#666'>No transactions yet.</p>"; return; }
    
    history.forEach(h => {
        let div = document.createElement("div");
        div.className = "history-item";
        let isCredit = h.type === "Credit";
        div.innerHTML = `
            <div class="history-details">
                <h4>${h.title}</h4>
                <p>${h.desc}</p>
                <p style="font-size:10px;color:#aaa;margin-top:5px;">${h.date}</p>
            </div>
            <div class="history-amount" style="color:${isCredit ? '#00a651' : '#c0392b'}">
                ${isCredit ? '+' : '-'}₦${h.amount.toLocaleString()}
            </div>
        `;
        list.appendChild(div);
    });
}

// Start the app
initApp();
