export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

    const { phone, price } = req.body;
    
    const supabaseUrl = 'https://ikueozugizbkvekkbyso.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrdWVvenVnaXpia3Zla2tieXNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEzNjI2MDgsImV4cCI6MjEwNjkzODYwOH0.SOCJGdaWhDJRE5mX0YfkBgiR5y29dg4RPI1N-U9Uw-g';

    const headers = {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json'
    };

    try {
        let getRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, { headers });
        let users = await getRes.json();

        if (users.length === 0) {
            return res.status(400).json({ success: false, message: "User not found. Please fund your wallet." });
        }

        const currentBalance = Number(users[0].balance);
        if (currentBalance < price) {
            return res.status(400).json({ success: false, message: "Insufficient balance" });
        }

        const newBalance = currentBalance - price;
        const updateRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, {
            method: 'PATCH',
            headers: headers,
            body: JSON.stringify({ balance: newBalance })
        });

        if (!updateRes.ok) {
            return res.status(500).json({ success: false, message: "Database error" });
        }

        res.status(200).json({ success: true, newBalance: newBalance });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
}
