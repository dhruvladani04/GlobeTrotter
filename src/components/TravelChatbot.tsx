import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';

interface Message {
  role: "user" | "assistant";
  content: string;
}

/**
 * A more robust function to format the assistant's message content.
 */
function formatAssistantMessage(content: string): string {
  let formatted = content;

  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  formatted = formatted.replace(
    /\[(\d+)\]\s(.*?)\s-\s(https?:\/\/[^\s]+)/g,
    '<br/>[$1] <a href="$3" target="_blank" rel="noopener noreferrer">$2</a>'
  );
  formatted = formatted.replace(/^\s*\*\s(.+)/gm, '<li>$1</li>');
  formatted = formatted.replace(/((?:<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>');
  formatted = formatted
    .split(/\n\n+/)
    .map(p => p.trim() ? `<p>${p.replace(/\n/g, '<br/>')}</p>` : '')
    .join('');
  formatted = formatted.replace(/<p><ul>/g, '<ul>').replace(/<\/ul><\/p>/g, '</ul>');

  return formatted;
}

const TravelChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hi! I'm your travel assistant. I can help you discover amazing places to visit across India.
      \n\nAsk me about a city, like "Tell me about Goa," or try one of the suggestions below!`
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const starterPrompts = [
    "Things to do in Mumbai",
    "Best hotels in Pune",
    "Plan a trip to Ahmedabad",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent, prompt?: string) => {
    e.preventDefault();
    const currentInput = prompt || input;
    if (!currentInput.trim()) return;

    const userMessage: Message = { role: "user", content: currentInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentInput }),
      });

      const contentType = response.headers.get("content-type");
      if (response.ok && contentType && contentType.includes("application/json")) {
        const data = await response.json();
        const assistantMessage: Message = {
          role: "assistant",
          content: data.response
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const errorText = await response.text();
        throw new Error(`Server returned a non-JSON response (status: ${response.status}). Check server logs. Response: ${errorText.slice(0, 200)}...`);
      }

    } catch (error: any) {
      console.error("Failed to fetch response:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: `Sorry, something went wrong. Please check the console for details.`
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePromptClick = (prompt: string) => {
    const mockEvent = { preventDefault: () => {} } as React.FormEvent;
    handleSubmit(mockEvent, prompt);
  };

  return (
    <>
      <style jsx>{`
        .starter-prompts {
          padding: 0 16px 8px;
          background-color: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
        }
        .prompt-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 8px;
        }
        .prompt-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 8px 12px;
          font-size: 13px;
          text-align: left;
          border: 1px solid #e5e7eb;
          background-color: #fff;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.2s, box-shadow 0.2s;
        }
        .prompt-btn:hover {
          background-color: #f3f4f6;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .prompt-btn:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }
        .prompt-icon {
          color: #eab308; /* This is Tailwind's yellow-500 */
        }
        .chatbot-float-button {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 1000;
          background-color: #2563eb;
          color: white;
          border: none;
          border-radius: 50%;
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .chatbot-float-button:hover {
          background-color: #1d4ed8;
          transform: scale(1.1);
        }
        .chatbot-popup {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 1000;
          width: 384px;
          height: 500px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          border: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
        }
        .chatbot-header {
          background-color: #2563eb;
          color: white;
          padding: 16px;
          border-radius: 12px 12px 0 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .chatbot-header-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .chatbot-header h3 {
          margin: 0;
          font-weight: 600;
          font-size: 16px;
        }
        .chatbot-close-btn {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: color 0.2s;
        }
        .chatbot-close-btn:hover {
          color: #d1d5db;
        }
        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          background-color: #f9fafb;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .message-container {
          display: flex;
        }
        .message-container.user {
          justify-content: flex-end;
        }
        .message-container.assistant {
          justify-content: flex-start;
        }
        .message-bubble {
          max-width: 80%;
          padding: 12px;
          border-radius: 12px;
          font-size: 14px;
        }
        .message-bubble.user {
          background-color: #2563eb;
          color: white;
        }
        .message-bubble.assistant {
          background-color: white;
          color: #374151;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }
        .message-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }
        .message-header span {
          font-size: 12px;
          font-weight: 500;
        }
        .message-content {
          line-height: 1.5;
        }
        .loading-indicator {
          display: flex;
          justify-content: flex-start;
        }
        .loading-bubble {
          background-color: white;
          color: #374151;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 12px;
          max-width: 80%;
        }
        .loading-dots {
          display: flex;
          gap: 4px;
          margin-top: 4px;
        }
        .loading-dot {
          width: 8px;
          height: 8px;
          background-color: #9ca3af;
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out;
        }
        .loading-dot:nth-child(1) { animation-delay: -0.32s; }
        .loading-dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        .chatbot-input-area {
          padding: 16px;
          border-top: 1px solid #e5e7eb;
          background: white;
          border-radius: 0 0 12px 12px;
        }
        .chatbot-input-form {
          display: flex;
          gap: 8px;
        }
        .chatbot-input {
          flex: 1;
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }
        .chatbot-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
        .chatbot-input:disabled {
          background-color: #f3f4f6;
          cursor: not-allowed;
        }
        .chatbot-send-btn {
          background-color: #2563eb;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          transition: background-color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .chatbot-send-btn:hover:not(:disabled) {
          background-color: #1d4ed8;
        }
        .chatbot-send-btn:disabled {
          background-color: #93c5fd;
          cursor: not-allowed;
        }
        .message-content ul {
          list-style-type: disc;
          list-style-position: inside;
          margin: 8px 0;
        }
        .message-content li {
          margin: 4px 0;
        }
        .message-content p {
          margin: 0;
        }
        .message-content p + p {
          margin-top: 1em;
        }
        .message-content strong {
          font-weight: 600;
        }
        .message-content a {
          color: #2563eb;
          text-decoration: underline;
        }
        .message-content a:hover {
          color: #1d4ed8;
        }
        @media (max-width: 480px) {
          .chatbot-popup {
            width: calc(100vw - 32px);
            height: 400px;
            right: 16px;
            bottom: 16px;
          }
          .chatbot-float-button {
            right: 16px;
            bottom: 16px;
          }
        }
      `}</style>

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatbot-float-button"
          aria-label="Open travel chat"
        >
          <MessageSquare size={24} />
        </button>
      )}

      {isOpen && (
        <div className="chatbot-popup">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <Bot size={20} />
              <h3>Travel Assistant</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="chatbot-close-btn"
            >
              <X size={20} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`message-container ${message.role}`}
              >
                <div className={`message-bubble ${message.role}`}>
                  <div className="message-header">
                    {message.role === 'user' ? (
                      <User size={14} />
                    ) : (
                      <Bot size={14} />
                    )}
                    <span>
                      {message.role === 'user' ? 'You' : 'Travel Assistant'}
                    </span>
                  </div>
                  {message.role === "assistant" ? (
                    <div
                      className="message-content"
                      dangerouslySetInnerHTML={{
                        __html: formatAssistantMessage(message.content)
                      }}
                    />
                  ) : (
                    <div className="message-content">{message.content}</div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="loading-indicator">
                <div className="loading-bubble">
                  <div className="message-header">
                    <Bot size={14} />
                    <span>Travel Assistant</span>
                  </div>
                  <div className="loading-dots">
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                    <div className="loading-dot"></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
          
          {!isLoading && messages.length <= 1 && (
            <div className='starter-prompts'>
              <div className='prompt-grid'>
                {starterPrompts.map((prompt, i) => (
                  <button key={i} className='prompt-btn' onClick={() => handlePromptClick(prompt)} disabled={isLoading}>
                    <Sparkles size={16} className='prompt-icon' />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chatbot-input-area">
            <form onSubmit={(e) => handleSubmit(e)} className="chatbot-input-form">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="chatbot-input"
                placeholder="Ask about a destination..."
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="chatbot-send-btn"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default TravelChatbot;