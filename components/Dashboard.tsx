
import React, { useState } from 'react';
import { AppId, AppDefinition } from '../types';

interface DashboardProps {
  email: string;
  name?: string;
  selectedAppIds: string[];
  onSelectApp: (appId: AppId) => void;
  onUpdateApps: (apps: string[]) => Promise<boolean>;
}

const ALL_AVAILABLE_APPS: AppDefinition[] = [
  {
    id: 'ums-signoff',
    name: 'UMS Sign-off',
    icon: 'fa-file-signature',
    color: 'bg-eduBlue',
    desc: 'Requirements and UAT sign-off management for UMS'
  },
  {
    id: 'calculator',
    name: 'Calculator',
    icon: 'fa-calculator',
    color: 'bg-slate-500',
    desc: 'Scientific calculator for essential professional tasks.'
  },
  {
    id: 'content-checker',
    name: 'Email Assistant',
    icon: 'fa-spell-check',
    color: 'bg-eduTeal',
    desc: 'AI-powered communication refinement for employees.'
  },
  {
    id: 'work-timer',
    name: 'Work Timer',
    icon: 'fa-briefcase',
    color: 'bg-red-500',
    desc: 'Deep focus time management for peak productivity.'
  },
  {
    id: 'quick-notes',
    name: 'Scratchpad',
    icon: 'fa-sticky-note',
    color: 'bg-orange-400',
    desc: 'Capture meeting notes and rapid ideas instantly.'
  },
  {
    id: 'vocab-builder',
    name: 'Lingo Explorer',
    icon: 'fa-language',
    color: 'bg-indigo-500',
    desc: 'Master professional jargon and linguistic nuances.'
  }
];

const Dashboard: React.FC<DashboardProps> = ({ email, name, selectedAppIds, onSelectApp, onUpdateApps }) => {
  const [isManageMode, setIsManageMode] = useState(false);
  const [tempSelected, setTempSelected] = useState<string[]>(selectedAppIds);
  const [isSaving, setIsSaving] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const displayName = name || email;
  const displayedApps = ALL_AVAILABLE_APPS.filter(app => selectedAppIds.includes(app.id));

  const toggleApp = (id: string) => {
    setTempSelected(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleSaveApps = async () => {
    setIsSaving(true);
    setSyncStatus('idle');
    const success = await onUpdateApps(tempSelected);
    setIsSaving(false);
    
    if (success) {
      setSyncStatus('success');
      setTimeout(() => {
        setIsManageMode(false);
        setSyncStatus('idle');
      }, 1000);
    } else {
      setSyncStatus('error');
    }
  };

  return (
    <div className="w-full max-w-5xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-eduYellow/5 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-eduTeal/5 rounded-full -ml-24 -mb-24"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-black text-eduBlue tracking-tight">
              Welcome, <span className="text-eduTeal">{displayName}</span>
            </h1>
            <p className="text-lg text-slate-500 font-medium max-w-lg leading-relaxed">
              Your professional productivity workspace.
            </p>
          </div>
          
          <button
            onClick={() => {
              if (isSaving) return;
              setTempSelected(selectedAppIds);
              setIsManageMode(!isManageMode);
              setSyncStatus('idle');
            }}
            className={`px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-md
              ${isManageMode ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-eduYellow text-eduBlue hover:bg-yellow-400'}`}
          >
            <i className={`fas ${isManageMode ? 'fa-times' : 'fa-th-large'}`}></i>
            {isManageMode ? 'Cancel' : 'Personalize Dashboard'}
          </button>
        </div>
      </div>

      {isManageMode ? (
        <div className="space-y-6 animate-in zoom-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-800">Customize Workspace</h2>
              <p className="text-slate-400 text-sm">Select the tools that align with your daily workflow.</p>
            </div>
            
            <div className="flex items-center gap-4">
              {syncStatus === 'success' && (
                <span className="text-green-500 font-bold flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                  <i className="fas fa-check-circle"></i> Sync Complete
                </span>
              )}
              {syncStatus === 'error' && (
                <span className="text-red-500 font-bold flex items-center gap-2 animate-in shake">
                  <i className="fas fa-exclamation-triangle"></i> Sync Error
                </span>
              )}
              <button
                onClick={handleSaveApps}
                disabled={isSaving}
                className={`bg-eduTeal text-white px-10 py-4 rounded-2xl font-bold shadow-lg transition-all active:scale-95 flex items-center gap-3
                  ${isSaving ? 'opacity-70 cursor-not-allowed' : 'hover:bg-teal-700 shadow-eduTeal/20'}`}
              >
                {isSaving ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-cloud-upload-alt"></i>}
                {isSaving ? 'Syncing Profile...' : 'Save Preferences'}
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ALL_AVAILABLE_APPS.map(app => {
              const isSelected = tempSelected.includes(app.id);
              return (
                <div
                  key={app.id}
                  onClick={() => !isSaving && toggleApp(app.id)}
                  className={`relative p-8 rounded-[2.5rem] border-4 transition-all cursor-pointer group
                    ${isSelected ? 'bg-white border-eduTeal shadow-xl scale-[1.02]' : 'bg-slate-50/50 border-slate-100 opacity-60 grayscale'}`}
                >
                  <div className={`w-16 h-16 ${app.color} text-white rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg shadow-black/5`}>
                    <i className={`fas ${app.icon}`}></i>
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">{app.name}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium">{app.desc}</p>
                  
                  <div className={`absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center transition-all border-2
                    ${isSelected ? 'bg-eduTeal border-eduTeal text-white' : 'bg-white border-slate-200 text-slate-300'}`}>
                    <i className={`fas ${isSelected ? 'fa-check' : 'fa-plus'}`}></i>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayedApps.length > 0 ? (
            displayedApps.map(app => (
              <button
                key={app.id}
                onClick={() => onSelectApp(app.id as AppId)}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:border-eduTeal/30 hover:-translate-y-2 transition-all text-left group animate-in fade-in"
              >
                <div className={`w-16 h-16 ${app.color} text-white rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:rotate-6 transition-transform shadow-lg shadow-black/5`}>
                  <i className={`fas ${app.icon}`}></i>
                </div>
                <h3 className="text-2xl font-black text-slate-800 mb-2">{app.name}</h3>
                <p className="text-base text-slate-500 leading-relaxed font-medium">{app.desc}</p>
                <div className="mt-6 flex items-center text-eduTeal font-bold text-sm gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  Launch Tool <i className="fas fa-arrow-right text-xs"></i>
                </div>
              </button>
            ))
          ) : (
            <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white rounded-[4rem] border-2 border-dashed border-slate-200 text-slate-400">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <i className="fas fa-layer-group text-5xl opacity-20"></i>
              </div>
              <p className="font-black text-2xl text-slate-600">Workspace is empty</p>
              <p className="mt-2 text-slate-400">Configure your personal suite of professional tools.</p>
              <button
                onClick={() => setIsManageMode(true)}
                className="mt-8 bg-eduTeal text-white px-10 py-4 rounded-2xl font-black hover:bg-teal-700 shadow-xl shadow-eduTeal/20 transition-all active:scale-95"
              >
                Manage Workspace
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
