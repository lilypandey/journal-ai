'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useEffect, useRef } from 'react';

export default function JournalChat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, setMessages } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedMessages = sessionStorage.getItem('journalMessages');
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages));
      } catch {
        console.error('Failed to parse saved messages.');
      }
    }
  }, [setMessages]);

  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem('journalMessages', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col w-full max-w-md h-[90vh] mx-auto py-6">
      <div className="flex-1 overflow-y-auto border rounded-md p-4 bg-white dark:bg-zinc-900 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[75%] p-3 rounded-2xl text-sm shadow-md ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-gray-100 rounded-bl-none'
              }`}
            >
              {message.parts.map((part, i) => {
                switch (part.type) {
                  case 'text':
                    return <div key={`${message.id}-${i}`}>{part.text}</div>;
                  case 'tool-addJournalEntry':
                  case 'tool-queryJournal':
                    return (
                      <div key={`${message.id}-${i}`}>
                        {(part as any).output || 'Done.'}
                      </div>
                    );
                  default:
                    return null;
                }
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) {
            sendMessage({ text: input });
            setInput('');
          }
        }}
        className="mt-3 flex"
      >
        <input
          className="flex-1 p-3 border rounded-l-md dark:bg-zinc-800 dark:text-white border-zinc-300 dark:border-zinc-700"
          value={input}
          placeholder="Write or ask something..."
          onChange={(e) => setInput(e.currentTarget.value)}
        />
        <button
          type="submit"
          className="px-4 bg-blue-600 text-white rounded-r-md hover:bg-blue-700"
        >
          Send
        </button>
      </form>
    </div>
  );
}
