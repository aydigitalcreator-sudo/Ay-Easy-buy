export default function handler(request, response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (request.method === 'OPTIONS') return response.status(200).end();
    if (request.method !== 'POST') return response.status(405).json({ message: 'Method Not Allowed' });

    const { phone, plan, price } = request.body;
    global.users = global.users || {};
    
    if (!global.users[phone] || global.users[phone].balance < price) {
        return response.status(400).json({ success: false, message: "Insufficient balance" });
    }

    global.users[phone].balance -= price;
    response.status(200).json({ success: true, newBalance: global.users[phone].balance });
}
