
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Dashboard from './components/Dashboard';
import PasswordChange from './components/PasswordChange';
import ProfileEdit from './components/ProfileEdit';
import Calculator from './components/apps/Calculator';
import ContentChecker from './components/apps/ContentChecker';
import WorkTimer from './components/apps/WorkTimer';
import QuickNotes from './components/apps/QuickNotes';
import VocabBuilder from './components/apps/VocabBuilder';
import UMSSignOff from './components/apps/UMSSignOff';
import IssueReporter from './components/IssueReporter';
import { AuthMode, AppId } from './types';
import { googleSheetService } from './services/googleSheets';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(sessionStorage.getItem('edu_session'));
  const [currentUserName, setCurrentUserName] = useState(sessionStorage.getItem('edu_name') || '');
  const [userSelectedApps, setUserSelectedApps] = useState((sessionStorage.getItem('edu_apps') || 'calculator,content-checker,work-timer,ums-signoff').split(','));
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [activeView, setActiveView] = useState(sessionStorage.getItem('app_view') || 'home');
  const [activeApp, setActiveApp] = useState<AppId>(sessionStorage.getItem('active_app') as AppId || null);
  const [verifyStatus, setVerifyStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Background Pre-fetcher for UMS Data
  useEffect(() => {
    if (currentUser && userSelectedApps.includes('ums-signoff')) {
      const prefetch = async () => {
        try {
          const res = await googleSheetService.getUMSData();
          if (res.success) {
            sessionStorage.setItem('ums_data_cache', JSON.stringify(res.data));
            sessionStorage.setItem('ums_cache_time', Date.now().toString());
          }
        } catch (e) {
          console.warn("Pre-fetch failed, will retry on app mount.");
        }
      };
      prefetch();
    }
  }, [currentUser, userSelectedApps]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    if (params.get('action') === 'verify' && email) {
      googleSheetService.verifyEmail(email).then(res => setVerifyStatus({ success: res.success, message: res.message }));
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (activeView) sessionStorage.setItem('app_view', activeView);
    sessionStorage.setItem('active_app', activeApp || '');
  }, [activeView, activeApp]);

  const handleLogin = (email: string, name?: string, apps?: string) => {
    setCurrentUser(email);
    setCurrentUserName(name || '');
    const appList = apps ? apps.split(',') : ['calculator', 'content-checker', 'work-timer', 'ums-signoff'];
    setUserSelectedApps(appList);
    sessionStorage.setItem('edu_session', email);
    sessionStorage.setItem('edu_name', name || '');
    sessionStorage.setItem('edu_apps', appList.join(','));
  };

  const logout = () => {
    sessionStorage.clear();
    setCurrentUser(null);
    setActiveApp(null);
    setActiveView('home');
  };

  const renderApp = () => {
    const props = { userEmail: currentUser!, userName: currentUserName };
    switch (activeApp) {
      case 'calculator': return <Calculator />;
      case 'content-checker': return <ContentChecker />;
      case 'work-timer': return <WorkTimer />;
      case 'quick-notes': return <QuickNotes />;
      case 'vocab-builder': return <VocabBuilder />;
      case 'ums-signoff': return <UMSSignOff {...props} />;
      default: return null;
    }
  };

  if (verifyStatus) return (
    <Layout>
      <div className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-xl text-center space-y-6">
        <i className={`fas ${verifyStatus.success ? 'fa-check-circle text-green-500' : 'fa-times-circle text-red-500'} text-5xl`}></i>
        <h2 className="text-2xl font-black">{verifyStatus.success ? 'Identity Verified' : 'Error'}</h2>
        <p className="text-slate-600 text-sm">{verifyStatus.message}</p>
        <button onClick={() => setVerifyStatus(null)} className="w-full bg-eduBlue text-white py-4 rounded-2xl font-black">Back to Portal</button>
      </div>
    </Layout>
  );

  return (
    <Layout 
      userEmail={currentUser || undefined} userName={currentUserName || undefined}
      onLogout={logout} onProfileClick={() => setActiveView('security')}
      onHomeClick={() => { setActiveView('home'); setActiveApp(null); }}
    >
      {!currentUser ? (
        <div className="w-full max-w-md">
          {authMode === 'login' ? <LoginForm onSuccess={handleLogin} onSwitchToRegister={() => setAuthMode('register')} /> : <RegisterForm onSuccess={() => setAuthMode('login')} onSwitchToLogin={() => setAuthMode('login')} />}
        </div>
      ) : activeView === 'security' ? (
        <div className="w-full max-w-3xl space-y-8 pb-12">
          <button onClick={() => setActiveView('home')} className="text-eduBlue font-black flex items-center gap-2"><i className="fas fa-arrow-left"></i> Workspace</button>
          <ProfileEdit email={currentUser} initialName={currentUserName} onUpdate={n => { setCurrentUserName(n); sessionStorage.setItem('edu_name', n); }} />
          <PasswordChange email={currentUser} />
        </div>
      ) : activeApp ? (
        <div className="w-full max-w-7xl space-y-6 pb-20">
          <button onClick={() => setActiveApp(null)} className="text-eduBlue font-black flex items-center gap-2"><i className="fas fa-th-large"></i> Dashboard</button>
          {renderApp()}
        </div>
      ) : (
        <Dashboard email={currentUser} name={currentUserName} selectedAppIds={userSelectedApps} onSelectApp={setActiveApp} onUpdateApps={async a => {
          const res = await googleSheetService.updateSelectedApps(currentUser, a);
          if (res.success) { 
            setUserSelectedApps(a); 
            sessionStorage.setItem('edu_apps', a.join(',')); 
            window.location.reload();
          }
          return res.success;
        }} />
      )}
      
      {/* Global Issue Reporter for logged-in users */}
      {currentUser && <IssueReporter userEmail={currentUser} />}
    </Layout>
  );
};

export default App;
