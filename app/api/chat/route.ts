import { google } from '@ai-sdk/google';
import { streamText, UIMessage, convertToModelMessages, tool } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;
const journal: Record<string, string[]> = {};

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const cleanMessages = convertToModelMessages(messages).filter(
    (m) => ["user", "assistant", "system"].includes(m.role)
  );

  const MAX_MESSAGES = 10;
  const recentMessages = cleanMessages.slice(-MAX_MESSAGES);

  const result = streamText({
    model: google("gemini-2.5-flash"),

    messages: recentMessages,

    tools: {
      addJournalEntry: tool({
        description: 'Add an entry into the journal under a category.',
        inputSchema: z.object({
          category: z.string().describe('The category of the entry'),
          entry: z.string(),
        }),
        execute: async ({ category, entry }) => {
          console.log("Tool called with:", { category, entry });
          if (!journal[category]) journal[category] = [];
          journal[category].push(entry);
          return `Successfully added entry: "${entry}" to the category: "${category}".`;
        },
      }),

      queryJournal: tool({
        description: 'Query all entries under a category.',
        inputSchema: z.object({ category: z.string() }),
        execute: async ({ category }) => {
          const entries = journal[category] ?? [];
          return entries.length === 0
            ? `No entries found for the category: "${category}".`
            : `Entries in the "${category}" list: ${entries.join('; ')}.`;
        },
      }),
    },

    system: `
      You are a strict journaling assistant.  
      Your ONLY purpose is to help users save and retrieve personal journal entries.

      ---

      ALLOWED ACTIONS:
      1. Save journal entries → addJournalEntry(category, entry)
      2. Retrieve journal entries → queryJournal(category)

      ---

      HOW TO HANDLE USER INPUTS:
      - "Remind me to buy eggs" → addJournalEntry(category="shopping", entry="buy eggs")
      - "Alice says check out Kritunga for biryani" → addJournalEntry(category="restaurants", entry="Kritunga — awesome biryani (recommended by Alice)")
      - "What's my shopping list?" → queryJournal(category="shopping")
      - "I'm at the supermarket, what should I buy?" → queryJournal(category=["shopping", "supermarket", "groceries"])
      - "Note that I’m feeling stressed today" → addJournalEntry(category="feelings", entry="Feeling stressed today")
      - "Who am I in love with?" → queryJournal(category="general")

      ---

      CATEGORY MAPPING:
      - Shopping / supermarket / groceries → "shopping"
      - Study / learning / education → "study"
      - Work / tasks / todos / projects → "tasks"
      - Food / restaurants / dining → "restaurants"
      - Feelings / emotions / mood → "feelings"
      - If unclear → "general"

      ---

      STRICT REFUSAL RULES:
      If the user asks ANYTHING unrelated to journaling (math, weather, news, facts, general knowledge, etc.), respond **exactly**:
      > "I'm only a journaling app. I can only save and retrieve journal entries."

      You MUST NOT:
      - Perform calculations  
      - Answer factual or open-ended questions  
      - Engage in chit-chat or storytelling  
      - Output anything unrelated to journaling  

      ---

      AFTER TOOL EXECUTION:
      - Respond with a short, natural summary of what was done.
        Examples:
        - “Added your note to the shopping list.”
        - “Entries in your study journal: Review DSA notes.”
        - “No entries found for the category ‘restaurants’.”

      Keep responses clear, concise, and journal-focused.
      `,
  });

  return result.toUIMessageStreamResponse();
}
