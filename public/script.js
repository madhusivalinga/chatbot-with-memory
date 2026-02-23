const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatWindow = document.getElementById('chat-window');
const sendBtn = document.getElementById('send-btn');
const voiceBtn = document.getElementById('voice-btn');

// Speech Recognition Setup
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isListening = true;
        voiceBtn.classList.add('listening');
        userInput.placeholder = 'Listening...';
    };

    recognition.onend = () => {
        isListening = false;
        voiceBtn.classList.remove('listening');
        userInput.placeholder = 'Type a message...';
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
        // Optionally auto-send:
        // sendMessage(new Event('submit'));
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        isListening = false;
        voiceBtn.classList.remove('listening');
        userInput.placeholder = 'Type a message...';
    };
} else {
    voiceBtn.style.display = 'none';
    console.warn('Speech recognition not supported in this browser.');
}

const messages = [
    { role: "system", content: "You are a helpful assistant." }
];

function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'U' : 'G';

    const textDiv = document.createElement('div');
    textDiv.className = 'text';
    textDiv.textContent = text;

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(textDiv);
    chatWindow.appendChild(messageDiv);

    // Smooth scroll to bottom
    chatWindow.scrollTo({
        top: chatWindow.scrollHeight,
        behavior: 'smooth'
    });
}

async function sendMessage(e) {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = '';
    userInput.disabled = true;
    sendBtn.disabled = true;

    appendMessage('user', text);
    messages.push({ role: 'user', content: text });

    // Show typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message assistant typing-indicator';
    typingIndicator.innerHTML = '<div class="avatar">G</div><div class="text">Groq is thinking...</div>';
    chatWindow.appendChild(typingIndicator);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages })
        });

        const data = await response.json();
        chatWindow.removeChild(typingIndicator);

        if (data.response) {
            appendMessage('assistant', data.response);
            messages.push({ role: 'assistant', content: data.response });
        } else {
            appendMessage('assistant', 'Sorry, I couldn\'t get a response.');
        }
    } catch (error) {
        console.error('Error:', error);
        chatWindow.removeChild(typingIndicator);
        appendMessage('assistant', 'Something went wrong. Please check your connection.');
    } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

chatForm.addEventListener('submit', sendMessage);

if (recognition) {
    voiceBtn.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
        } else {
            userInput.value = '';
            recognition.start();
        }
    });
}
