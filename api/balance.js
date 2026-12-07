export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    const { phone } = req.query; 
    
    const supabaseUrl = 'https://ikueozugizbkvekkbyso.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrdWVvenVnaXpia3Zla2tieXNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEzNjI2MDgsImV4cCI6MjEwNjkzODYwOH0.SOCJGdaWhDJRE5mX0YfkBgiR5y29dg4RPI1N-U9Uw-g';

    if (!phone) {
        return res.status(400).json({ success: false, message: "Phone number is required" });
    }

    const headers = {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
    };

    try {
        let getRes = await fetch(`${supabaseUrl}/rest/v1/wallets?phone=eq.${phone}`, { headers });
        let users = await getRes.json();

        if (users.length > 0) {
            res.status(200).json({ success: true, balance: Number(users[0].balance) });
        } else {
            res.status(200).json({ success: true, balance: 0 });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: "Database error" });
    }
}
