import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, X } from 'lucide-react';
import { chatSession } from '../services/aiService';
import { MarkdownRenderer } from './MarkdownRenderer';
import { usePlanStore } from '../store/usePlanStore';

export const ChatInterface = ({ onClose }: { onClose: () => void }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'Hi! I am your AI Agent Orchestrator. Let\'s build a detailed, technical game design document so an AI coding agent can implement it in Unity. We\'ll focus on code architecture, component interfaces, editor setup instructions, and unit tests. What part of the game should we detail first?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [customAnswer, setCustomAnswer] = useState('');
  
  const activeQuestion = usePlanStore((state) => state.activeQuestion);
  const setActiveQuestion = usePlanStore((state) => state.setActiveQuestion);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, status]);

  const sendMessageToAI = async (text: string) => {
    if (!text.trim() || isLoading) return;
    
    setInput('');
    setCustomAnswer('');
    setActiveQuestion(null);
    
    // Debug: log outgoing user message for testing
    console.debug('AI outgoing message:', { text, timestamp: Date.now() });

    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsLoading(true);
    setStatus('Thinking...');

    try {
      const responseText = await chatSession.sendMessage(text, (msg) => {
        // Debug: log status updates coming from the AI adapter
        console.debug('AI status update:', msg);
        setStatus(msg);
      });

      // Debug: log full AI response for testing
      console.debug('AI response received:', responseText);

      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error: any) {
      // Debug: log error details
      console.error('AI sendMessage error:', error);
      setMessages(prev => [...prev, { role: 'model', text: `Error: ${error.message}` }]);
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageToAI(input);
  };

  return (
    <div className="w-96 h-screen bg-white border-l border-slate-200 flex flex-col shadow-2xl shrink-0 z-50 relative">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          <h2 className="font-semibold text-slate-800">AI Orchestrator</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'}`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`px-4 py-2 rounded-2xl max-w-[80%] ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
              {msg.role === 'user' ? (
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="text-sm markdown-body prose prose-sm max-w-none">
                  <MarkdownRenderer content={msg.text} />
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-500 rounded-tl-none shadow-sm flex items-center gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              {status}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI to update the plan..."
            className="w-full pl-4 pr-12 py-3 rounded-full border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm shadow-sm"
            disabled={isLoading || !!activeQuestion}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading || !!activeQuestion}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {activeQuestion && (
        <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm z-10 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-xl p-5 w-full max-w-sm flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h3 className="font-semibold text-slate-800 leading-snug">{activeQuestion.question}</h3>
            <div className="flex flex-col gap-2">
              {activeQuestion.suggestions.map((sug, i) => (
                <button 
                  key={i}
                  onClick={() => sendMessageToAI(sug)}
                  className="text-left px-4 py-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm transition-colors border border-indigo-100"
                >
                  {sug}
                </button>
              ))}
            </div>
            <div className="relative mt-2">
              <input 
                type="text" 
                value={customAnswer}
                onChange={e => setCustomAnswer(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessageToAI(customAnswer)}
                placeholder="Or type a custom answer..."
                className="w-full pl-3 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm shadow-sm"
              />
              <button 
                onClick={() => sendMessageToAI(customAnswer)}
                disabled={!customAnswer.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
