# Journal Chat App

A simple journaling app with a chat interface powered by Google Gemini AI and Vercel AI SDK, where users can add and query journal entries through a chat like interface.

[GitHub Repository](https://github.com/lilypandey/journal-ai)

## Features

- **Add entries** - e.g.  
  “Remind me to buy eggs next time I'm at the supermarket.”  
   saved under category **shopping**.

- **Query your journal** - e.g.  
  “What's my shopping list?”  
  returns all entries saved under **shopping**.

- **Smart categorization** - automatically maps phrases to categories like:
  - Shopping / groceries: `shopping`
  - Study / learning: `study`
  - Work / todos: `tasks`
  - Feelings / mood: `feelings`
  - Restaurants / food: `restaurants`
  - Anything else: `general`

- **Tools**: Two functions the AI can call:
  - `addJournalEntry` - Saves entries to categories
  - `queryJournal` - Retrieves entries from categories

- **In-memory storage** 
  - uses server memory to store journal data.
  - Only last 10 messages sent to AI (to stay within token limits)
  - Journal entries persist on server and are always queryable

- **Strict journaling mode** - if user asks anything unrelated (like math or trivia), the assistant replies:  
    “I'm only a journaling app. I can only save and retrieve journal entries.”

- **Smooth UI** - Chat interface with auto-scrolling, light/dark theme support.


## Setup

1. **Install**
   ```bash
   npm install
   ```

2. **Add your Gemini API key**
   
   Create a `.env.local` file:
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```

3. **Run the app**
   ```bash
   npm run dev
   ```

4. **Open** `http://localhost:3000`


![light theme](public/ui-0.png)
![dark theme](public/ui-1.png)