import sqlite3
import os
from dotenv import load_dotenv
from openai import OpenAI
from datetime import datetime

# Load environment variables (API Key)
load_dotenv()

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

DB_FILE = "chatbot_memory.db"

def init_db():
    """ Initializes the SQLite database and creates the conversations table if it doesn't exist. """
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        # Create table requirements: id, role, content, timestamp
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    except sqlite3.Error as e:
        print(f"Database Initialization Error: {e}")

def load_messages():
    """ Loads all previous messages from the database and formats them for OpenAI. """
    messages = []
    # System message to define the bot's behavior
    messages.append({"role": "system", "content": "You are a helpful assistant with permanent memory."})
    
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        # Fetch role and content to reconstruct conversation context
        cursor.execute("SELECT role, content FROM conversations ORDER BY timestamp ASC")
        rows = cursor.fetchall()
        
        for row in rows:
            messages.append({"role": row[0], "content": row[1]})
            
        conn.close()
    except sqlite3.Error as e:
        print(f"Error loading messages: {e}")
        
    return messages

def save_message(role, content):
    """ Saves a new message (user or assistant) into the database. """
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        cursor.execute("INSERT INTO conversations (role, content) VALUES (?, ?)", (role, content))
        
        conn.commit()
        conn.close()
    except sqlite3.Error as e:
        print(f"Error saving message: {e}")

def clear_history():
    """ Clears the entire conversation history from the database. """
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        cursor.execute("DELETE FROM conversations")
        
        conn.commit()
        conn.close()
        print("\n[System] Conversation history cleared.")
    except sqlite3.Error as e:
        print(f"Error clearing history: {e}")

def get_chat_response(messages):
    """ Sends the full conversation context to OpenAI and returns the assistant's reply. """
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini", # or "gpt-3.5-turbo"
            messages=messages
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"AI Error: {e}"

def main():
    """ Main CLI loop for the chatbot. """
    print("=== OpenAI Memory Chatbot ===")
    print("Type 'exit' to quit or 'clear' to wipe memory.\n")
    
    # Ensure DB is ready
    init_db()
    
    while True:
        # Load messages every time we enter the loop to maintain full context
        messages = load_messages()
        
        user_input = input("You: ").strip()
        
        if user_input.lower() == 'exit':
            print("Goodbye!")
            break
            
        if user_input.lower() == 'clear':
            clear_history()
            continue
            
        if not user_input:
            continue
            
        # 1. Save user message to DB
        save_message("user", user_input)
        
        # 2. Update local message list for the API call
        messages.append({"role": "user", "content": user_input})
        
        # 3. Get response from OpenAI
        print("Thinking...")
        assistant_reply = get_chat_response(messages)
        
        # 4. Save assistant reply to DB
        save_message("assistant", assistant_reply)
        
        # 5. Output response
        print(f"\nAssistant: {assistant_reply}\n")

if __name__ == "__main__":
    main()
