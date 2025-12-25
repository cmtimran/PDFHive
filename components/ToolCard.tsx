import React from 'react';
import { Tool } from '../types';

interface ToolCardProps {
  tool: Tool;
  onClick: (tool: Tool) => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onClick }) => {
  return (
    <div 
      onClick={() => onClick(tool)}
      className="group relative bg-white p-6 rounded-2xl border border-slate-200 hover:border-red-200 hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col items-start gap-4"
    >
      <div className="p-3 bg-red-50 text-red-600 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
        {tool.icon}
      </div>
      
      <div>
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors">
            {tool.title}
        </h3>
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            {tool.description}
        </p>
      </div>

      {tool.isNew && (
        <span className="absolute top-4 right-4 bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">
            NEW
        </span>
      )}
    </div>
  );
};
