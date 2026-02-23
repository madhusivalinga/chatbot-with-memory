require('dotenv').config();
const Groq = require('groq-sdk');
const readline = require('readline');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const messages = [
    {
        role: "system",
        content: "You are a helpful assistant."
    }
];

async function getGroqChatCompletion(userMessage) {
    messages.push({ role: "user", content: userMessage });
    
    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: messages,
            model: "llama-3.3-70b-versatile",
        });

        const response = chatCompletion.choices[0]?.message?.content || "";
        messages.push({ role: "assistant", content: response });
        return response;
    } catch (error) {
        console.error("Error calling Groq API:", error.message);
        return "Sorry, I encountered an error.";
    }
}

function chat() {
    rl.question('You: ', async (input) => {
        if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
            console.log('Goodbye!');
            rl.close();
            return;
        }

        const response = await getGroqChatCompletion(input);
        console.log(`Groq: ${response}\n`);
        chat();
    });
}

console.log("Groq Chatbot started! Type 'exit' to quit.");
if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_api_key_here') {
    console.warn("WARNING: GROQ_API_KEY is not set in .env file.");
}
chat();
