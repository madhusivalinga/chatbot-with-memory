const startBtn = document.getElementById('start-btn');
const clearBtn = document.getElementById('clear-btn');
const saveBtn = document.getElementById('save-btn');
const textarea = document.getElementById('note-text');
const statusLabel = document.getElementById('status');
const notesList = document.getElementById('notes-list');

// Speech Recognition Setup
window.SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition;
let isRecording = false;

if (window.SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isRecording = true;
        startBtn.innerHTML = `<span class="material-symbols-rounded">stop</span> Stop Speaking`;
        startBtn.classList.add('recording');
        statusLabel.textContent = "Listening...";
        statusLabel.classList.add('listening');
    };

    recognition.onend = () => {
        isRecording = false;
        startBtn.innerHTML = `<span class="material-symbols-rounded">mic</span> Start Speaking`;
        startBtn.classList.remove('recording');
        statusLabel.textContent = "Click to start recording";
        statusLabel.classList.remove('listening');
    };

    recognition.onresult = (event) => {
        let transcript = Array.from(event.results)
            .map(result => result[0])
            .map(result => result.transcript)
            .join('');

        textarea.value = transcript;
    };

    recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        statusLabel.textContent = `Error: ${event.error}`;
        statusLabel.classList.remove('listening');
    };
} else {
    statusLabel.textContent = "Speech recognition not supported in this browser.";
    startBtn.disabled = true;
}

// Event Listeners
startBtn.addEventListener('click', () => {
    if (isRecording) {
        recognition.stop();
    } else {
        recognition.start();
    }
});

clearBtn.addEventListener('click', () => {
    textarea.value = "";
});

saveBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (!text) return;

    saveNote(text);
    textarea.value = "";
    loadNotes();
});

// Storage Functions (TinyDB Simulation)
function saveNote(content) {
    const notes = JSON.parse(localStorage.getItem('voice_notes') || '[]');
    const newNote = {
        id: Date.now(),
        content: content,
        date: new Date().toLocaleString()
    };
    notes.unshift(newNote);
    localStorage.setItem('voice_notes', JSON.stringify(notes));
}

function loadNotes() {
    const notes = JSON.parse(localStorage.getItem('voice_notes') || '[]');
    notesList.innerHTML = notes.map(note => `
        <div class="note-item">
            <p>${note.content}</p>
            <span class="note-date">${note.date}</span>
        </div>
    `).join('');
}

// Initialize
loadNotes();
