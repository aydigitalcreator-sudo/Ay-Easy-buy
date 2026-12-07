export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    const { phone } = req.query; 
    const supabaseUrl = 'https://afywjljfumigymgwmyjp.supabase.co';
    const supabaseKey = 'sb_publishable_-rBr4_pfPymgi8_UOEHJiA_xGoMbAb8';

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
