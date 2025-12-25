import React, { useState } from 'react';
import { Header } from './components/Header';
import { ToolCard } from './components/ToolCard';
import { StandardWorkspace } from './components/StandardWorkspace';
import { AIChatWorkspace } from './components/AIChatWorkspace';
import { PricingPage, BusinessPage } from './components/StaticPages';
import { AuthPage } from './components/Auth';
import { TOOLS } from './constants';
import { Tool, AppView } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [activeTool, setActiveTool] = useState<Tool | null>(null);

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    if (view !== 'workspace') {
      setActiveTool(null);
    }
  };

  const handleToolClick = (tool: Tool) => {
    setActiveTool(tool);
    setCurrentView('workspace');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in-up">
            <div className="text-center mb-16 space-y-4">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Every tool you need to work with PDFs in one place
              </h1>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto">
                Every tool you need to use PDFs, at your fingertips. All are 100% FREE and easy to use! Merge, split, compress, convert, and chat with AI.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {TOOLS.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onClick={handleToolClick} />
              ))}
            </div>

            <div className="mt-20 border-t border-slate-200 pt-10 text-center">
               <p className="text-sm text-slate-400">© 2024 PDF Hive. Securely processed.</p>
            </div>
          </div>
        );

      case 'workspace':
        if (!activeTool) return null; // Should not happen given navigation logic
        return (
          <div className="animate-fade-in-up">
            {activeTool.id === 'ai-chat' ? (
                <AIChatWorkspace onBack={() => handleNavigate('home')} />
            ) : (
                <StandardWorkspace tool={activeTool} onBack={() => handleNavigate('home')} />
            )}
          </div>
        );

      case 'pricing':
        return (
          <div className="animate-fade-in-up">
            <PricingPage />
          </div>
        );

      case 'business':
        return (
          <div className="animate-fade-in-up">
            <BusinessPage />
          </div>
        );

      case 'login':
        return (
          <div className="animate-fade-in-up">
            <AuthPage initialMode="login" onComplete={() => handleNavigate('home')} />
          </div>
        );

      case 'signup':
        return (
          <div className="animate-fade-in-up">
            <AuthPage initialMode="signup" onComplete={() => handleNavigate('home')} />
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header onNavigate={handleNavigate} />
      <main className="flex-grow">
        {renderContent()}
      </main>
    </div>
  );
}