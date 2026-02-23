require('dotenv').config();
const express = require('express');
const Groq = require('groq-sdk');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
    const { messages } = req.body;

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: messages,
            model: "llama-3.3-70b-versatile",
        });

        res.json({ response: chatCompletion.choices[0]?.message?.content || "" });
    } catch (error) {
        console.error("Error calling Groq API:", error.message);
        res.status(500).json({ error: "Failed to get response from Groq" });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
