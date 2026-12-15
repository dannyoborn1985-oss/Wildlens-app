```javascript
// Save this file as: api/identify.js in your Vercel / GitHub project
// This keeps your GEMINI_API_KEY 100% hidden on the server.

export default async function handler(req, res) {
    // 1. Only allow POST requests
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    // 2. Retrieve your secret key from Vercel Environment Variables
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: "Server configuration error: Missing GEMINI_API_KEY." });
    }

    try {
        const { payload } = req.body;
        if (!payload) {
            return res.status(400).json({ error: "Missing request payload." });
        }

        const MODEL_NAME = "gemini-3-flash-preview";
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

        const geminiResponse = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await geminiResponse.json();

        if (!geminiResponse.ok) {
            return res.status(geminiResponse.status).json({
                error: data.error?.message || "Upstream AI service error"
            });
        }

        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            return res.status(502).json({ error: "Empty response from AI model." });
        }

        return res.status(200).json(JSON.parse(text));

    } catch (error) {
        console.error("Identification API Error:", error);
        return res.status(500).json({ error: "Failed to process species identification." });
    }
}
```
