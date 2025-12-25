export type ToolCategory = 'core' | 'convert' | 'security' | 'ai';

export interface Tool {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: ToolCategory;
  isPremium?: boolean;
  isNew?: boolean;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  resultUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export type AppView = 'home' | 'workspace' | 'pricing' | 'business' | 'login' | 'signup';

export interface WorkspaceState {
  activeToolId: string | null;
  files: UploadedFile[];
}