
import React, { useState } from 'react';
import { googleSheetService } from '../services/googleSheets';

interface LoginFormProps {
  onSuccess: (email: string, name?: string, selectedApps?: string) => void;
  onSwitchToRegister: () => void;
}

const DUMMY_PERSONAS = [
  { email: 'admin@demo.com', name: 'System Admin', role: 'Admin', icon: 'fa-user-shield', color: 'bg-red-500' },
  { email: 'ba@demo.com', name: 'Requirement BA', role: 'BA', icon: 'fa-file-signature', color: 'bg-eduBlue' },
  { email: 'qa@demo.com', name: 'Quality Lead', role: 'QA', icon: 'fa-check-double', color: 'bg-eduTeal' },
  { email: 'ct-sob@demo.com', name: 'SOB Tech Lead', role: 'CT (SOB)', icon: 'fa-university', color: 'bg-orange-500' },
  { email: 'ct-sop@demo.com', name: 'SOP Tech Lead', role: 'CT (SOP)', icon: 'fa-capsules', color: 'bg-purple-500' },
  { email: 'ct-soit@demo.com', name: 'SOIT Tech Lead', role: 'CT (SOIT)', icon: 'fa-microchip', color: 'bg-blue-400' },
  { email: 'ct-soce@demo.com', name: 'SOCE Tech Lead', role: 'CT (SOCE)', icon: 'fa-building-columns', color: 'bg-emerald-500' },
  { email: 'ct-sola@demo.com', name: 'SOLA Tech Lead', role: 'CT (SOLA)', icon: 'fa-palette', color: 'bg-pink-500' },
  { email: 'viewer@demo.com', name: 'Project Auditor', role: 'Viewer', icon: 'fa-eye', color: 'bg-slate-500' },
];

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await googleSheetService.login(email, password);
      if (res.success) {
        onSuccess(email, res.data?.name, res.data?.selectedApps);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handlePersonaLogin = (persona: typeof DUMMY_PERSONAS[0]) => {
    onSuccess(persona.email, persona.name, 'ums-signoff,content-checker,vocab-builder,calculator,work-timer,quick-notes');
  };

  return (
    <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-500">
      <div className="bg-eduBlue p-8 text-white text-center">
        <h2 className="text-2xl font-black tracking-tight">Access Portal</h2>
        <p className="text-blue-200 mt-2 text-sm font-medium">Log in to your IUConnect account</p>
      </div>
      
      <div className="p-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs border border-red-100 flex items-center gap-3 font-bold">
              <i className="fas fa-exclamation-circle text-lg"></i>
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                <i className="fas fa-envelope"></i>
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:border-eduTeal focus:ring-4 focus:ring-eduTeal/5 outline-none transition-all font-medium text-slate-700"
                placeholder="you@school.edu"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
                <i className="fas fa-lock"></i>
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:border-eduTeal focus:ring-4 focus:ring-eduTeal/5 outline-none transition-all font-medium text-slate-700"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-eduBlue hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-xl shadow-eduBlue/20 transform active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center uppercase text-sm tracking-widest"
          >
            {loading ? (
              <i className="fas fa-circle-notch fa-spin text-xl"></i>
            ) : (
              'Authenticate'
            )}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Demo Personas</span>
            <div className="flex-grow border-t border-slate-100"></div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {DUMMY_PERSONAS.map(p => (
            <button
              key={p.email}
              onClick={() => handlePersonaLogin(p)}
              className="flex flex-col items-center gap-1 p-2 rounded-2xl border border-slate-50 hover:border-eduTeal hover:bg-slate-50 transition-all text-center group"
            >
              <div className={`w-8 h-8 ${p.color} text-white rounded-lg flex items-center justify-center text-xs group-hover:scale-110 transition-transform`}>
                <i className={`fas ${p.icon}`}></i>
              </div>
              <div className="w-full">
                <p className="text-[8px] font-black text-slate-800 truncate leading-none mb-0.5">{p.name.split(' ')[0]}</p>
                <p className="text-[7px] font-bold text-slate-400 uppercase tracking-tighter">{p.role}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="text-center pt-2">
          <p className="text-slate-400 text-xs font-medium">
            New here?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-eduTeal font-black hover:underline uppercase tracking-widest"
            >
              Join IUConnect
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
