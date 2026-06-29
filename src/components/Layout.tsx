import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ChatInterface } from './ChatInterface';
import { MessageSquare } from 'lucide-react';

export const Layout = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans relative">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-white relative">
        <div className="max-w-5xl mx-auto p-8 lg:p-12">
          <Outlet />
        </div>
        
        {!isChatOpen && (
          <button
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-xl hover:bg-indigo-500 hover:scale-105 transition-all z-40 flex items-center gap-2"
          >
            <MessageSquare className="w-6 h-6" />
            <span className="font-semibold pr-2">AI Assistant</span>
          </button>
        )}
      </main>
      
      {isChatOpen && (
        <ChatInterface onClose={() => setIsChatOpen(false)} />
      )}
    </div>
  );
};
