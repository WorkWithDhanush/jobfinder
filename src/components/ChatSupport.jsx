import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';

export default function ChatSupport() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I am CareerConnect AI assistant. How can I help you optimize your job search or candidate parsing today?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const faqReplies = {
    'upload': 'To upload your resume, click on "Upload Resume" in the navigation bar. You can drag and drop your PDF/DOCX file. The AI will parse your skills, certifications, and calculate your ATS rating in about 2 seconds!',
    'ats': 'An ATS (Applicant Tracking System) score evaluates your resume readability and skill keyword optimization. CareerConnect AI rates your resume out of 100 and suggests missing keywords to help you pass automated employer screens.',
    'employer': 'Employers can register, post job listings, check matching applicants with match percentage metrics, and shortlist candidates from their analytical Employer Portal.',
    'match': 'Job matches are calculated using our heuristic AI recommendation engine. It weights matching skills at 70%, experience levels at 10%, and general profile keywords at 20% to output an exact fit rating.',
  };

  const handleSend = (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue('');

    // Trigger typing indicator and reply
    setIsTyping(true);
    
    setTimeout(() => {
      let replyText = 'Thank you for your message. Our AI matches your skills with potential jobs. Let me know if you want to know about "upload", "ats score", "matching criteria", or "employer options".';
      
      const normalizedText = text.toLowerCase();
      if (normalizedText.includes('upload') || normalizedText.includes('resume') || normalizedText.includes('file')) {
        replyText = faqReplies.upload;
      } else if (normalizedText.includes('ats') || normalizedText.includes('score') || normalizedText.includes('compatible')) {
        replyText = faqReplies.ats;
      } else if (normalizedText.includes('post') || normalizedText.includes('employer') || normalizedText.includes('hire')) {
        replyText = faqReplies.employer;
      } else if (normalizedText.includes('match') || normalizedText.includes('recommend') || normalizedText.includes('score')) {
        replyText = faqReplies.match;
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-primary-600 to-accent-600 text-white shadow-xl hover:scale-110 active:scale-95 transition-all duration-300"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 md:w-96 h-[480px] rounded-2xl glass-card border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <Bot size={22} className="text-white animate-float" />
              <div>
                <h3 className="font-heading font-bold text-sm">CareerConnect AI Bot</h3>
                <span className="text-[10px] text-accent-100 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-ping" /> Online Assistant
                </span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/40">
            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${msg.sender === 'user' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>
                  {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${msg.sender === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800 rounded-tl-none shadow-sm'}`}>
                  <p>{msg.text}</p>
                  <span className={`block text-[9px] mt-1.5 text-right ${msg.sender === 'user' ? 'text-white/70' : 'text-slate-400'}`}>
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-2.5 max-w-[80%]">
                <div className="h-8 w-8 rounded-full bg-accent-100 text-accent-700 flex items-center justify-center">
                  <Bot size={14} />
                </div>
                <div className="p-3 bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick FAQ replies */}
          <div className="px-4 py-2 border-t border-slate-200/50 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/30 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button 
              onClick={() => handleSend('How do I upload a resume?')} 
              className="px-2.5 py-1 text-[10px] font-semibold bg-primary-50 dark:bg-slate-800 text-primary-600 dark:text-primary-400 rounded-full border border-primary-100 dark:border-slate-700"
            >
              Resume Upload
            </button>
            <button 
              onClick={() => handleSend('What is an ATS score?')} 
              className="px-2.5 py-1 text-[10px] font-semibold bg-accent-50 dark:bg-slate-800 text-accent-600 dark:text-accent-400 rounded-full border border-accent-100 dark:border-slate-700"
            >
              ATS Audit
            </button>
            <button 
              onClick={() => handleSend('How is matching score calculated?')} 
              className="px-2.5 py-1 text-[10px] font-semibold bg-primary-50 dark:bg-slate-800 text-primary-600 dark:text-primary-400 rounded-full border border-primary-100 dark:border-slate-700"
            >
              AI Job Matches
            </button>
          </div>

          {/* Input form */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 input-premium text-xs rounded-xl focus:ring-1 focus:ring-primary-500 py-2.5"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-600 text-white hover:scale-105 active:scale-95 transition-all"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
