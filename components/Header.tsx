import React from 'react';
import { AppView } from '../types';

interface HeaderProps {
    onNavigate: (view: AppView) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 cursor-pointer flex items-center gap-2" onClick={() => onNavigate('home')}>
            <div className="bg-red-600 rounded-lg p-1.5">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">PDF<span className="text-red-600">Hive</span></span>
          </div>

          {/* Nav */}
          <nav className="hidden md:flex space-x-8">
            <button onClick={() => onNavigate('home')} className="text-slate-600 hover:text-red-600 font-medium transition-colors">All Tools</button>
            <button onClick={() => onNavigate('pricing')} className="text-slate-600 hover:text-red-600 font-medium transition-colors">Pricing</button>
            <button onClick={() => onNavigate('business')} className="text-slate-600 hover:text-red-600 font-medium transition-colors">Business</button>
          </nav>

          {/* Auth */}
          <div className="flex items-center space-x-4">
            <button onClick={() => onNavigate('login')} className="text-slate-600 hover:text-slate-900 font-medium">Log in</button>
            <button onClick={() => onNavigate('signup')} className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm">
              Sign up
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};