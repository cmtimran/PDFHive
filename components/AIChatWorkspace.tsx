import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { ChatMessage } from '../types';
import { getGeminiResponse, summarizeText } from '../services/geminiService';

interface AIChatWorkspaceProps {
  onBack: () => void;
}

// Mocking extracted text since we can't run PyPDF2 client side efficiently
// In a real app, this comes from the backend after upload
const MOCK_EXTRACTED_TEXT = `
  This is a sample rental agreement between Landlord Inc. and Tenant John Doe.
  1. Term: The lease starts on Jan 1, 2024 and ends on Dec 31, 2024.
  2. Rent: Monthly rent is $1,200, due on the 1st of each month.
  3. Security Deposit: $2,400 required upon signing.
  4. Pets: No pets allowed without prior written consent.
  5. Maintenance: Tenant is responsible for minor repairs under $50.
  6. Termination: 30 days notice required for early termination, subject to a penalty of 1 month rent.
`;

export const AIChatWorkspace: React.FC<AIChatWorkspaceProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setIsProcessing(true);
      
      // Simulate Backend Upload & OCR Processing
      setTimeout(() => {
        setIsProcessing(false);
        setExtractedText(MOCK_EXTRACTED_TEXT);
        setMessages([
          {
            id: 'system-1',
            role: 'model',
            text: `I've analyzed **${e.target.files![0].name}**. You can now ask me questions about it, or ask for a summary!`,
            timestamp: new Date()
          }
        ]);
      }, 2500);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !extractedText) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Add thinking state
    const thinkingMsgId = 'thinking-' + Date.now();
    setMessages(prev => [...prev, {
      id: thinkingMsgId,
      role: 'model',
      text: '',
      timestamp: new Date(),
      isThinking: true
    }]);

    const responseText = await getGeminiResponse(extractedText, userMsg.text);

    // Replace thinking with answer
    setMessages(prev => prev.map(msg => 
      msg.id === thinkingMsgId 
        ? { ...msg, text: responseText, isThinking: false } 
        : msg
    ));
  };

  const handleQuickAction = async (action: 'summarize' | 'key-points') => {
      if (!extractedText) return;

      let prompt = "";
      if (action === 'summarize') prompt = "Summarize this document.";
      if (action === 'key-points') prompt = "What are the key dates and monetary figures in this?";

      setInput(prompt);
      // Automatically send
      // Logic duplicated for brevity, ideally refactored
      const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: prompt, timestamp: new Date() };
      setMessages(prev => [...prev, userMsg]);
      
       // Add thinking state
       const thinkingMsgId = 'thinking-' + Date.now();
       setMessages(prev => [...prev, {
         id: thinkingMsgId,
         role: 'model',
         text: '',
         timestamp: new Date(),
         isThinking: true
       }]);

      const responseText = await getGeminiResponse(extractedText, prompt);
      
      setMessages(prev => prev.map(msg => 
        msg.id === thinkingMsgId 
          ? { ...msg, text: responseText, isThinking: false } 
          : msg
      ));
      setInput('');
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-slate-50">
      {/* Left Panel: File Context */}
      <div className="w-1/3 border-r border-slate-200 bg-white p-6 flex flex-col hidden md:flex">
        <button onClick={onBack} className="mb-6 flex items-center text-slate-500 hover:text-slate-800">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Tools
        </button>

        <h2 className="text-xl font-bold text-slate-900 mb-4">Document Context</h2>
        
        {!file ? (
          <div className="flex-1 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
             <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                <Icons.Upload />
             </div>
             <p className="text-slate-600 font-medium mb-1">Upload PDF for AI Analysis</p>
             <p className="text-slate-400 text-sm mb-4">We process files securely.</p>
             <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" id="ai-upload" />
             <label htmlFor="ai-upload" className="bg-red-600 text-white px-6 py-2 rounded-lg cursor-pointer hover:bg-red-700 transition-colors">
                Select PDF
             </label>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <div className="bg-slate-100 p-4 rounded-lg mb-4 flex items-center">
                 <div className="bg-white p-2 rounded text-red-600 mr-3">
                    <Icons.AI />
                 </div>
                 <div className="overflow-hidden">
                     <p className="font-semibold text-slate-800 truncate">{file.name}</p>
                     <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                 </div>
            </div>

            {isProcessing ? (
                <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                    <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 animate-pulse">Extracting text layers...</p>
                </div>
            ) : (
                <div className="flex-1 overflow-auto bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-600 leading-relaxed shadow-inner">
                    <h3 className="font-bold text-slate-400 mb-2 uppercase tracking-wider">Extracted Content Preview</h3>
                    {extractedText}
                </div>
            )}
          </div>
        )}
      </div>

      {/* Right Panel: Chat */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            {messages.length === 0 && !isProcessing && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                    <Icons.AI />
                    <h3 className="mt-4 text-xl font-bold text-slate-800">Ask me anything</h3>
                    <p className="text-slate-500">Upload a PDF to start analyzing content</p>
                </div>
            )}

            {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                        msg.role === 'user' 
                        ? 'bg-red-600 text-white rounded-br-none' 
                        : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200'
                    }`}>
                        {msg.isThinking ? (
                            <div className="flex space-x-2 items-center h-6">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                            </div>
                        ) : (
                           <div className="prose prose-sm max-w-none text-inherit">
                               {msg.text.split('\n').map((line, i) => <p key={i} className="mb-1 last:mb-0">{line}</p>)}
                           </div>
                        )}
                    </div>
                </div>
            ))}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-200 bg-white">
            {messages.length > 0 && extractedText && messages.length < 3 && (
                <div className="flex gap-2 mb-4 overflow-x-auto">
                    <button onClick={() => handleQuickAction('summarize')} className="text-xs font-medium bg-red-50 text-red-700 px-3 py-1.5 rounded-full hover:bg-red-100 border border-red-100 transition-colors whitespace-nowrap">
                        ✨ Summarize Document
                    </button>
                    <button onClick={() => handleQuickAction('key-points')} className="text-xs font-medium bg-red-50 text-red-700 px-3 py-1.5 rounded-full hover:bg-red-100 border border-red-100 transition-colors whitespace-nowrap">
                        🎯 Extract Key Points
                    </button>
                </div>
            )}
            <div className="flex gap-2 relative">
                <input 
                    type="text" 
                    disabled={!extractedText || isProcessing}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={!file ? "Please upload a file first..." : "Ask about your PDF..."}
                    className="flex-1 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:opacity-50"
                />
                <button 
                    onClick={handleSend}
                    disabled={!input.trim() || !extractedText || isProcessing}
                    className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                    </svg>
                </button>
            </div>
            <p className="text-center text-xs text-slate-400 mt-2">AI can make mistakes. Please check important info.</p>
        </div>
      </div>
    </div>
  );
};
