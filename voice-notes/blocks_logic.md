# MIT App Inventor Blocks Logic

To replicate this app in MIT App Inventor, use the following component structure and blocks.

## Components
1. **VerticalArrangement** (AlignHorizontal: Center, Width: Fill Parent)
   - **Label** (Text: "Voice to Text Notes", FontSize: 24, Bold: True)
   - **TextBox** (Hint: "Your notes...", MultiLine: True, Height: 30%, Width: Fill Parent)
   - **Button_Start** (Text: "Start Speaking", Width: Fill Parent)
   - **Button_Clear** (Text: "Clear Text", Width: Fill Parent)
   - **Button_Save** (Text: "Save Note", Width: Fill Parent)
   - **Label_Status** (Text: "Ready")
2. **SpeechRecognizer**
3. **TinyDB**
4. **Notifier**

## Logic Blocks

### 1. Start Speaking
When `Button_Start.Click`:
- Call `SpeechRecognizer.GetText`
- Set `Label_Status.Text` to "Listening..."

### 2. After Getting Text
When `SpeechRecognizer.AfterGettingText` (results):
- Set `TextBox.Text` to `TextBox.Text` + " " + `get results`
- Set `Label_Status.Text` to "Ready"

### 3. Clear Text
When `Button_Clear.Click`:
- Set `TextBox.Text` to ""

### 4. Save Note
When `Button_Save.Click`:
- If `TextBox.Text` is not empty:
  - Call `TinyDB.StoreValue` (Tag: "Notes", Value: `TextBox.Text`)
  - Show Alert "Note Saved!"
  - Set `TextBox.Text` to ""

### 5. Handle Errors
When `SpeechRecognizer.ErrorOccurred` (errorMessage):
- Set `Label_Status.Text` to `get errorMessage`
- Call `Notifier.ShowAlert` (Notice: `get errorMessage`)
