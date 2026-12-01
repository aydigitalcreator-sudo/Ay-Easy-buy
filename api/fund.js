export default async function handler(req, res) {
    // CORS Headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

    const { phone, amount } = req.body;
    const supabaseUrl = 'https://ikueozugizbkvekkbyso.supabase.co';
    const supabaseKey = 'sb_publishable_-rBr4_pfPymgi8_UOEHJiA_xGoMbAb8';

    const headers = {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
    };

    try {
        // 1. Check if user exists in Supabase
        let getRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, { headers });
        let users = await getRes.json();

        let newBalance = Number(amount);

        if (users.length > 0) {
            // 2. User exists - Update balance
            newBalance = Number(users[0].balance) + Number(amount);
            await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, {
                method: 'PATCH',
                headers: headers,
                body: JSON.stringify({ balance: newBalance })
            });
        } else {
            // 3. New user - Insert into database
            await fetch(`${supabaseUrl}/rest/v1/wallets`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ phone: phone, balance: newBalance })
            });
        }

        res.status(200).json({ success: true, balance: newBalance });
    } catch (error) {
        res.status(500).json({ success: false, message: "Database error", details: error.message });
    }
}
