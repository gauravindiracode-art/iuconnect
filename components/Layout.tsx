
import React from 'react';
import { Logo } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  userEmail?: string;
  userName?: string;
  onLogout?: () => void;
  onProfileClick?: () => void;
  onHomeClick?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, userEmail, userName, onLogout, onProfileClick, onHomeClick }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={onHomeClick} className="hover:opacity-80 transition-opacity">
            <Logo />
          </button>
          
          {userEmail && (
            <div className="flex items-center gap-3 sm:gap-6">
              <div className="flex items-center gap-2">
                <button 
                  onClick={onProfileClick}
                  className="w-10 h-10 rounded-full bg-eduTeal/10 flex items-center justify-center text-eduTeal hover:bg-eduTeal hover:text-white transition-all border border-eduTeal/20"
                  title="Profile Settings"
                >
                  <i className="fas fa-user"></i>
                </button>
                <div className="hidden md:flex flex-col items-start leading-tight">
                  <span className="text-sm font-bold text-slate-800">
                    {userName || 'User'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {userEmail}
                  </span>
                </div>
              </div>
              
              <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
              
              <button
                onClick={onLogout}
                className="text-sm font-bold text-red-500 hover:text-red-600 transition-colors flex items-center gap-2"
              >
                <i className="fas fa-sign-out-alt"></i>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="w-full flex justify-center">
          {children}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} IUConnect. Empowering Learning through Secure Data.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
