export default function handler(request, response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (request.method === 'OPTIONS') return response.status(200).end();
    if (request.method !== 'POST') return response.status(405).json({ message: 'Method Not Allowed' });

    const { phone, amount } = request.body;
    global.users = global.users || {};
    if (!global.users[phone]) global.users[phone] = { balance: 0 };
    
    global.users[phone].balance += amount;
    
    response.status(200).json({ success: true, balance: global.users[phone].balance });
}
