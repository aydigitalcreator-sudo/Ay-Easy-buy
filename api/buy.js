export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

    const { phone, price } = req.body;
    const supabaseUrl = 'https://ikueozugizbkvekkbyso.supabase.co';
    const supabaseKey = 'sb_publishable_-rBr4_pfPymgi8_UOEHJiA_xGoMbAb8';

    const headers = {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json'
    };

    try {
        // 1. Get current balance from Supabase
        let getRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, { headers });
        let users = await getRes.json();

        if (users.length === 0) {
            return res.status(400).json({ success: false, message: "User not found. Fund your wallet." });
        }

        let currentBalance = Number(users[0].balance);

        // 2. Check if they have enough money
        if (currentBalance < price) {
            return res.status(400).json({ success: false, message: "Insufficient balance" });
        }

        // 3. Deduct money and update Supabase
        let newBalance = currentBalance - price;
        await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, {
            method: 'PATCH',
            headers: headers,
            body: JSON.stringify({ balance: newBalance })
        });

        res.status(200).json({ success: true, newBalance: newBalance });
    } catch (error) {
        res.status(500).json({ success: false, message: "Database error" });
    }
}
