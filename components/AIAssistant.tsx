import React, { useState, useRef, useEffect } from 'react';
import { BotIcon, CloseIcon, SendIcon, UserIcon, MinimizeIcon, LoaderIcon } from './Icons';
import { createAssistantChat } from '../services/geminiService';
import { Chat } from '@google/genai';

const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: 'Greetings. I am C4-Bot. How can I assist with your visual evolution today?' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom on new message
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  useEffect(() => {
      // Initialize chat session if API key is likely available (simple check)
      if (process.env.API_KEY && !chatSession) {
          try {
              const chat = createAssistantChat();
              setChatSession(chat);
          } catch (e) {
              console.warn("Chat init failed (key might not be ready)");
          }
      }
  }); // Run on every render to check for key, but only set if null

  const handleSend = async () => {
      if (!input.trim()) return;
      
      const userMsg = input.trim();
      setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
      setInput('');
      setIsThinking(true);

      try {
          // Initialize session just in time if needed
          let currentSession = chatSession;
          if (!currentSession) {
             currentSession = createAssistantChat();
             setChatSession(currentSession);
          }

          const response = await currentSession.sendMessage({ message: userMsg });
          const text = response.text || "I apologize, my neural link was interrupted. Please try again.";
          
          setMessages(prev => [...prev, { role: 'model', text }]);
      } catch (e) {
          setMessages(prev => [...prev, { role: 'model', text: "Error connecting to neural mainframe. Please check your connection." }]);
      } finally {
          setIsThinking(false);
      }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
        
        {/* Chat Window */}
        <div 
            className={`pointer-events-auto bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.6)] w-80 sm:w-96 overflow-hidden transition-all duration-300 origin-bottom-right mb-4 flex flex-col
            ${isOpen ? 'opacity-100 scale-100 h-[500px]' : 'opacity-0 scale-90 h-0 overflow-hidden pointer-events-none'}
            `}
        >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-white/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 text-orange-500 font-bold font-orbitron text-xs tracking-widest uppercase">
                    <BotIcon className="w-4 h-4" />
                    C4-Bot // Online
                </div>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                    <MinimizeIcon className="w-4 h-4" />
                </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/20">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${msg.role === 'model' ? 'bg-orange-500/10 border-orange-500/30 text-orange-500' : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'}`}>
                            {msg.role === 'model' ? <BotIcon className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                        </div>
                        <div className={`text-xs p-3 rounded-lg leading-relaxed max-w-[80%] ${msg.role === 'model' ? 'bg-white/5 text-slate-300 border border-white/5 rounded-tl-none' : 'bg-indigo-600/20 text-indigo-100 border border-indigo-500/30 rounded-tr-none'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isThinking && (
                    <div className="flex items-center gap-2 text-orange-500/50 text-xs ml-9">
                        <LoaderIcon className="w-3 h-3 animate-spin" />
                        <span className="font-mono">Processing...</span>
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="p-3 bg-black/40 border-t border-white/10 shrink-0">
                <div className="relative">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask for help or ideas..."
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-3 pr-10 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50 transition-colors"
                    />
                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isThinking}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-orange-400 transition-colors disabled:opacity-50"
                    >
                        <SendIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>

        {/* Toggle Button */}
        <button 
            onClick={() => setIsOpen(!isOpen)}
            className={`pointer-events-auto w-12 h-12 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all duration-300 border border-white/20
            ${isOpen ? 'bg-slate-800 text-slate-400 rotate-90' : 'bg-gradient-to-br from-orange-600 to-red-600 text-white hover:scale-110'}
            `}
        >
            {isOpen ? <CloseIcon className="w-5 h-5" /> : <BotIcon className="w-6 h-6" />}
        </button>
    </div>
  );
};

export default AIAssistant;