let currentNetwork = "MTN";
let currentUser = JSON.parse(localStorage.getItem('ayUser')) || null;

// --- APP INITIALIZATION ---
function initApp() {
    if (currentUser) {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        document.getElementById('greeting').innerText = `Welcome, ${currentUser.name}`;
        document.getElementById('profileName').innerText = currentUser.name;
        document.getElementById('profilePhone').innerText = currentUser.phone;
        updateWalletUI();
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
    if(name.length < 2 || phone.length < 11) { alert("Please enter a valid name and 11-digit phone number"); return; }
    
    currentUser = { name: name, phone: phone };
    localStorage.setItem('ayUser', JSON.stringify(currentUser));
    
    // Set initial wallet to 0 if new user
    if(!localStorage.getItem('ayWallet_' + phone)) {
        localStorage.setItem('ayWallet_' + phone, 0);
        localStorage.setItem('ayHistory_' + phone, JSON.stringify([]));
    }
    
    initApp();
}

function logoutUser() {
    localStorage.removeItem('ayUser');
    currentUser = null;
    location.reload();
}

// --- NAVIGATION ---
function switchView(viewId, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById('view-' + viewId).classList.remove('hidden');
    
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if(viewId === 'history') loadHistory();
}

// --- WALLET & HISTORY ---
function getWallet() { return parseFloat(localStorage.getItem('ayWallet_' + currentUser.phone)) || 0; }
function setWallet(amount) { localStorage.setItem('ayWallet_' + currentUser.phone, amount); updateWalletUI(); }
function updateWalletUI() { document.getElementById('walletBalance').innerText = "₦" + getWallet().toLocaleString(); }

function fundWallet() {
    let amt = 2000;
    setWallet(getWallet() + amt);
    saveHistory("Wallet Funding", `Test Deposit`, amt, "Credit");
    alert(`✅ Test Successful: ₦${amt.toLocaleString()} added to your wallet!`);
}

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
        let div = document.createElement('div');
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

// --- BUYING LOGIC ---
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

function buyData() {
    let phone = document.getElementById('dataPhone').value;
    let plan = PLANS[currentNetwork][document.getElementById('dataPlan').value];
    if(phone.length < 11) { alert("❌ Enter valid phone number"); return; }
    
    if (getWallet() >= plan.price) {
        setWallet(getWallet() - plan.price);
        saveHistory(`Bought ${currentNetwork} Data`, `${plan.label} to ${phone}`, plan.price, "Debit");
        alert(`✅ SUCCESS!\n\n${plan.label} sent to ${phone}.`);
        document.getElementById('dataPhone').value = ""; 
    } else {
        alert(`❌ INSUFFICIENT BALANCE!\nYou need ₦${plan.price} but you have ₦${getWallet()}.`);
    }
}

function buyAirtime() {
    let phone = document.getElementById('airPhone').value;
    let amt = parseFloat(document.getElementById('airAmount').value);
    let net = document.getElementById('airNetwork').value;
    if(phone.length < 11 || !amt || amt < 50) { alert("❌ Enter valid phone number and amount (Min ₦50)"); return; }
    
    if (getWallet() >= amt) {
        setWallet(getWallet() - amt);
        saveHistory(`Bought ${net} Airtime`, `₦${amt} to ${phone}`, amt, "Debit");
        alert(`✅ SUCCESS!\n\n₦${amt} Airtime sent to ${phone}.`);
        document.getElementById('airPhone').value = ""; document.getElementById('airAmount').value = "";
    } else {
        alert(`❌ INSUFFICIENT BALANCE!`);
    }
}

function buyBill() {
    let type = document.getElementById('billType').value;
    let num = document.getElementById('billNumber').value;
    let amt = parseFloat(document.getElementById('billAmount').value);
    if(!num || !amt || amt < 100) { alert("❌ Enter valid number and amount."); return; }

    if (getWallet() >= amt) {
        setWallet(getWallet() - amt);
        saveHistory(`Paid ${type}`, `Account: ${num}`, amt, "Debit");
        alert(`✅ SUCCESS!\n\n${type} paid for ${num}.`);
        document.getElementById('billNumber').value = ""; document.getElementById('billAmount').value = "";
    } else {
        alert(`❌ INSUFFICIENT BALANCE!`);
    }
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

// Start
initApp();