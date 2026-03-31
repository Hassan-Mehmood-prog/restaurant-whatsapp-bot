"use client";

import { useState, useRef, useEffect } from "react";
import { fetchAPI } from "@/lib/api";

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export default function ChatSimulator() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "bot",
      text: "👋 Hi there! Send 'hi' or 'menu' to start chatting with the Demo Restaurant.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate a random mocked phone number for this session
  const [phone] = useState(() => Math.floor(1000000000 + Math.random() * 9000000000).toString());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add user message
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      time
    }]);
    setInput("");
    setIsTyping(true);

    try {
      // Direct call to our new simulator backend route
      const response = await fetch("http://localhost:5000/api/chat-simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, text: userText })
      });
      
      const data = await response.json();
      
      // Simulate network delay for realism
      setTimeout(() => {
        setIsTyping(false);
        if (data.replies && data.replies.length > 0) {
          data.replies.forEach((replyText: string, idx: number) => {
            setMessages(prev => [...prev, {
              id: Date.now().toString() + idx,
              sender: 'bot',
              text: replyText,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
          });
        }
      }, 600);
      
    } catch (err) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now().toString() + 'err',
        sender: 'bot',
        text: "❌ Error connecting to the backend simulator. Is the backend running?",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b141a] text-[#e9edef] flex flex-col font-sans">
      {/* WhatsApp Header */}
      <header className="bg-[#202c33] px-4 py-3 flex items-center shadow-md z-10 sticky top-0">
        <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-xl mr-4 shadow-sm">
          🍔
        </div>
        <div className="flex-1">
          <h1 className="font-medium text-[16px]">Demo Restaurant Bot</h1>
          <p className="text-[13px] text-[#8696a0]">
            {isTyping ? "typing..." : "Online"}
          </p>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0b141a] relative" 
            style={{ backgroundImage: "url('https://whatsapp-clone-web.netlify.app/bg-chat-tile-dark_a4be512e7195b6b733d9110b408f075d.png')", backgroundRepeat: 'repeat', backgroundSize: '400px' }}>
        <div className="max-w-3xl mx-auto space-y-4 pb-2">
          
          <div className="flex justify-center mb-6">
            <span className="bg-[#182229] text-[#8696a0] text-xs px-3 py-1.5 rounded-lg shadow-sm">
              Session Phone: {phone}
            </span>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[85%] sm:max-w-[70%] rounded-lg px-3 py-2 shadow-sm relative text-[15px] leading-relaxed
                  ${msg.sender === 'user' 
                    ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' 
                    : 'bg-[#202c33] text-[#e9edef] rounded-tl-none'
                  }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div className={`text-[11px] text-right mt-1 -mb-1 ml-4 ${msg.sender === 'user' ? 'text-emerald-100/70' : 'text-[#8696a0]'}`}>
                  {msg.time}
                  {msg.sender === 'user' && <span className="ml-1 inline-block">✓✓</span>}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#202c33] rounded-lg rounded-tl-none px-4 py-3 shadow-sm inline-flex items-center space-x-1">
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-[#202c33] px-4 py-3 sm:p-4">
        <form onSubmit={sendMessage} className="max-w-3xl mx-auto flex items-end gap-2">
          <div className="flex-1 bg-[#2a3942] rounded-xl flex items-center px-4 py-1 border border-transparent focus-within:border-emerald-600/50 transition-colors">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message"
              className="w-full bg-transparent text-[#e9edef] placeholder-[#8696a0] p-2 focus:outline-none h-10"
              autoComplete="off"
            />
          </div>
          <button 
            type="submit" 
            disabled={!input.trim() || isTyping}
            className="w-12 h-12 bg-[#00a884] enabled:hover:bg-[#008f6f] disabled:opacity-50 text-white rounded-full flex items-center justify-center transition-all disabled:cursor-not-allowed flex-shrink-0 focus:outline-none"
          >
            <svg viewBox="0 0 24 24" height="24" width="24" preserveAspectRatio="xMidYMid meet" version="1.1" x="0px" y="0px" enableBackground="new 0 0 24 24"><path fill="currentColor" d="M1.101,21.757L23.8,12.028L1.101,2.3l0.011,7.912l13.623,1.816L1.112,13.845 L1.101,21.757z"></path></svg>
          </button>
        </form>
      </footer>
    </div>
  );
}
