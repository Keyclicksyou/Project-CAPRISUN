CAPRISUN

An Electron desktop AI companion prototype, with Claude-powered conversation and file-based memory.
Features. npm run start is the run cmd

    Desktop chat: type a message and press Enter to receive a text response from Capri through the Claude API.
    Character prompting: loads Capri’s character instructions from capri.md to shape her responses.
    Conversation context: keeps the current session’s user messages and replies in memory so later responses can refer to the conversation.
    Persistent memory: loads dated summaries from memory.json and includes them in the context for future conversations.
    Memory log: generates a dated session summary when quitting after a conversation, then writes the updated log to memory.json.
    Memory compression: when more than ten saved summaries are loaded at startup, requests a combined summary and saves it back to the memory file.
    Separate memory prompts: uses memoryprompt.md for session summaries and compressprompt.md for combining saved entries.
    Desktop overlay: a transparent, frameless, always-on-top Electron window with click-through behaviour outside designated interactive elements.
    Visual feedback: changes Capri’s image while a reply is being requested and briefly after displaying it.
    Quick exit: uses Ctrl+Shift+Q on Windows/Linux or Command+Shift+Q on macOS to initiate quitting and the session-memory save flow.
    API configuration: reads the Claude API key from an environment variable through dotenv.

Memory stores generated summaries rather than a complete conversation transcript. API access is required for replies, summary generation and compression. The current code expects memory.json to exist at startup.

Feature descriptions are based on source review of commit 52341dcadf465b8d2f8456bb795a862341b2235b on 26 December 2026; runtime behaviour has not been tested.
