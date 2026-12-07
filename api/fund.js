export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ message: 'Method Not Allowed' });

    const { phone, amount } = req.body;
    
    const supabaseUrl = 'https://ikueozugizbkvekkbyso.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrdWVvenVnaXpia3Zla2tieXNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEzNjI2MDgsImV4cCI6MjEwNjkzODYwOH0.SOCJGdaWhDJRE5mX0YfkBgiR5y29dg4RPI1N-U9Uw-g';

    const headers = {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
    };

    try {
        let getRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, { headers });
        let users = await getRes.json();
        
        let newBalance = Number(amount);
        if (users.length > 0) {
            newBalance = Number(users[0].balance) + Number(amount);
        }

        const upsertRes = await fetch(`${supabaseUrl}/rest/v1/wallets`, {
            method: 'POST',
            headers: {
                ...headers,
                'Prefer': 'resolution=merge-duplicates,return=representation'
            },
            body: JSON.stringify({ phone: phone, balance: newBalance })
        });

        if (!upsertRes.ok) {
            const errorData = await upsertRes.json();
            return res.status(500).json({ success: false, message: "Database error", details: errorData });
        }

        res.status(200).json({ success: true, balance: newBalance });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error", details: error.message });
    }
}
