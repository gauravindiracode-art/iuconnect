
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { googleSheetService } from '../../services/googleSheets';
import { Story, StoryComment, StoryHistory, School, UserRole, SchoolReqStatus, StoryStatus, PortalIssue } from '../../types';
import { marked } from 'marked';

const SCHOOLS: School[] = ['SOB', 'SOCE', 'SOIT', 'SOP', 'SOLA', 'None'];
const ROLES: UserRole[] = ['Admin', 'BA', 'QA', 'CT', 'Viewer'];
const ALL_STATUSES: StoryStatus[] = ['Draft', 'Requirements in review', 'Development', 'UAT in review', 'UAT approved', 'Req_Rejected', 'UAT_Rejected'];

// Cache Key for persistent storage
const CACHE_KEY = 'ums_global_data_v2';

const UMSSignOff: React.FC<{ userEmail: string; userName?: string }> = ({ userEmail }) => {
  // 1. ARCHITECTURE: Instant-On Initialization
  const initialData = useMemo(() => {
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      return stored ? JSON.parse(stored) : { stories: [], comments: [], history: [], users: [], issues: [] };
    } catch { 
      return { stories: [], comments: [], history: [], users: [], issues: [] }; 
    }
  }, []);

  const [data, setData] = useState<any>(initialData);
  const [loading, setLoading] = useState(data.stories.length === 0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState(sessionStorage.getItem('ums_tab') || 'dashboard');
  const [selectedStoryId, setSelectedStoryId] = useState(sessionStorage.getItem('ums_story_id') || null);
  const [innerTab, setInnerTab] = useState(sessionStorage.getItem('ums_inner_tab') || 'details');
  const [showForm, setShowForm] = useState(sessionStorage.getItem('ums_show_form') === 'true');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [campusFilter, setCampusFilter] = useState<string>('All');
  const [userSearch, setUserSearch] = useState('');

  const [selectedSchools, setSelectedSchools] = useState<School[]>(['SOB', 'SOCE', 'SOIT', 'SOP', 'SOLA']);
  const richTextRef = useRef<HTMLDivElement>(null);

  // Issue Management State
  const [selectedIssue, setSelectedIssue] = useState<PortalIssue | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  useEffect(() => { 
    fetch(); 
  }, []);
  
  useEffect(() => {
    sessionStorage.setItem('ums_tab', activeTab);
    sessionStorage.setItem('ums_story_id', selectedStoryId || '');
    sessionStorage.setItem('ums_inner_tab', innerTab);
    sessionStorage.setItem('ums_show_form', String(showForm));
  }, [activeTab, selectedStoryId, innerTab, showForm]);

  const fetch = async () => {
    setIsSyncing(true);
    try {
      const res = await googleSheetService.getUMSData();
      let issueRes = null;
      
      const roles = data.users?.find((u: any) => u.email.toLowerCase() === userEmail.toLowerCase())?.roles || [];
      if (userEmail.includes('admin') || roles.includes('Admin')) {
        issueRes = await googleSheetService.getIssues();
      }

      if (res.success) {
        const newData = { 
          ...res.data, 
          issues: issueRes?.success ? issueRes.data : (data.issues || []) 
        };
        setData(newData);
        localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
      }
    } catch (e) {
      console.error("Background sync failed", e);
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  const safeParse = (str: any) => {
    if (typeof str !== 'string' || !str.trim()) return {};
    try {
      const parsed = JSON.parse(str);
      return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch (e) { return {}; }
  };

  const stories = useMemo(() => {
    const raw = (data.stories || []).map((s: any) => ({
      ...s,
      schools: String(s.school || '').split(',').map((x: string) => x.trim()).filter(Boolean) as School[],
      reqSignoffs: safeParse(s.reqSignoffs),
      uatSignoffs: safeParse(s.uatSignoffs)
    }));
    return raw.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.stories]);

  const filteredStories = useMemo(() => {
    return stories.filter(s => {
      const search = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || 
        String(s.id || '').toLowerCase().includes(search) || 
        String(s.title || '').toLowerCase().includes(search) ||
        String(s.description || '').toLowerCase().includes(search);
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesCampus = campusFilter === 'All' || s.schools.includes(campusFilter as School);
      return matchesSearch && matchesStatus && matchesCampus;
    });
  }, [stories, searchTerm, statusFilter, campusFilter]);

  const story = useMemo(() => stories.find((s: any) => s.id === selectedStoryId), [stories, selectedStoryId]);

  // Enhanced User Detection with Demo Fallbacks for CT/School
  const user = useMemo(() => {
    const found = (data.users || []).find((u: any) => u.email.toLowerCase() === userEmail.toLowerCase());
    if (found) return found;
    
    // Infer school for demo accounts if not in database yet
    let inferredSchool: School = 'None';
    const emailLower = userEmail.toLowerCase();
    if (emailLower.includes('ct-sob')) inferredSchool = 'SOB';
    else if (emailLower.includes('ct-soce')) inferredSchool = 'SOB';
    else if (emailLower.includes('ct-soit')) inferredSchool = 'SOB';
    else if (emailLower.includes('ct-sop')) inferredSchool = 'SOB';
    else if (emailLower.includes('ct-sola')) inferredSchool = 'SOB';

    return { email: userEmail, school: inferredSchool, roles: [] };
  }, [data.users, userEmail]);
  
  const isAdmin = useMemo(() => {
    const roles = user?.roles || [];
    return userEmail.includes('admin') || roles.includes('Admin');
  }, [user, userEmail]);

  const isBA = useMemo(() => {
    const roles = user?.roles || [];
    return userEmail.includes('ba') || isAdmin || roles.includes('BA');
  }, [user, userEmail, isAdmin]);

  const isQA = useMemo(() => {
    const roles = user?.roles || [];
    return userEmail.includes('qa') || isAdmin || roles.includes('QA');
  }, [user, userEmail, isAdmin]);

  const isCT = useMemo(() => {
    const roles = user?.roles || [];
    return userEmail.includes('ct-') || roles.includes('CT');
  }, [user, userEmail]);

  const handleStatusUpdate = async (newStatus: string, details: string, reqS?: any, uatS?: any) => {
    if (!story) return;
    const previousData = { ...data };
    const updatedStories = data.stories.map((s: any) => {
      if (s.id === story.id) {
        return { 
          ...s, 
          status: newStatus, 
          reqSignoffs: reqS ? JSON.stringify(reqS) : s.reqSignoffs,
          uatSignoffs: uatS ? JSON.stringify(uatS) : s.uatSignoffs,
          updatedAt: new Date().toISOString()
        };
      }
      return s;
    });

    setData({ ...data, stories: updatedStories });
    setIsSubmitting(true);

    try {
      const res = await googleSheetService.updateStoryStatus(
        story.id, newStatus, userEmail, details, 
        reqS ? JSON.stringify(reqS) : undefined,
        uatS ? JSON.stringify(uatS) : undefined
      );
      if (!res.success) {
        setData(previousData);
        alert(res.message);
      } else {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ...data, stories: updatedStories }));
      }
    } catch (e) {
      setData(previousData);
      alert("Sync error. Change reverted.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCampusSignoff = async (type: 'req' | 'uat', campus: School, val: SchoolReqStatus) => {
    if (!story) return;
    const currentSignoffs = type === 'req' ? { ...story.reqSignoffs } : { ...story.uatSignoffs };
    currentSignoffs[campus] = val;
    
    let newStatus = story.status;
    if (val === 'Rejected') {
      newStatus = type === 'req' ? 'Req_Rejected' : 'UAT_Rejected';
    } else {
      // If accepting, and we were in a rejected state, bring it back to active review for BA/QA visibility
      if (newStatus === 'Req_Rejected' && type === 'req') newStatus = 'Requirements in review';
      if (newStatus === 'UAT_Rejected' && type === 'uat') newStatus = 'UAT in review';
    }

    await handleStatusUpdate(
      newStatus, 
      `${type.toUpperCase()} sign-off from ${campus}: ${val}`,
      type === 'req' ? currentSignoffs : undefined,
      type === 'uat' ? currentSignoffs : undefined
    );
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedSchools.length === 0) {
      alert("Please select at least one institutional scope.");
      return;
    }
    const titleInput = (e.currentTarget.elements.namedItem('title') as HTMLInputElement);
    const title = titleInput?.value || '';
    if (!title.trim()) { alert("Title is required."); return; }
    setIsSubmitting(true);
    const description = richTextRef.current?.innerText || richTextRef.current?.textContent || '';
    try {
      const res = await googleSheetService.createStory({ title, description, schools: selectedSchools, status: 'Draft' }, userEmail);
      if (res.success) { setShowForm(false); fetch(); } else { alert(res.message); }
    } catch (e) { alert("Failed to connect to governance backend."); } finally { setIsSubmitting(false); }
  };

  const handleIssueResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue || !adminResponse.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await googleSheetService.respondToIssue(selectedIssue.id, adminResponse, userEmail);
      if (res.success) {
        setAdminResponse('');
        setSelectedIssue(null);
        fetch();
      } else {
        alert(res.message);
      }
    } catch (e) {
      alert("Failed to send response.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const commentInput = (e.target as HTMLFormElement).elements.namedItem('comment') as HTMLInputElement;
    const txt = commentInput?.value?.trim() || '';
    if (!txt || !story) return;
    const tempId = 'temp-' + Date.now();
    const newComment = { id: tempId, storyId: story.id, userEmail: userEmail, text: txt, timestamp: new Date().toISOString() };
    setData((prev: any) => ({ ...prev, comments: [...(prev.comments || []), newComment] }));
    commentInput.value = '';
    try {
      const res = await googleSheetService.addComment(story.id, userEmail, txt);
      if (!res.success) {
        setData((prev: any) => ({ ...prev, comments: prev.comments.filter((c: any) => c.id !== tempId) }));
        alert("Failed to post comment.");
      }
    } catch (e) { setData((prev: any) => ({ ...prev, comments: prev.comments.filter((c: any) => c.id !== tempId) })); }
  };

  const statusColor = (s: string) => {
    switch(s) {
      case 'UAT approved': return 'bg-green-100 text-green-700';
      case 'Draft': return 'bg-slate-100 text-slate-500';
      case 'Requirements in review': return 'bg-blue-100 text-blue-700';
      case 'Development': return 'bg-orange-100 text-orange-700';
      case 'UAT in review': return 'bg-purple-100 text-purple-700';
      case 'Req_Rejected':
      case 'UAT_Rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  const renderSignoffTiles = (story: any, type: 'req' | 'uat') => {
    const signoffs = type === 'req' ? story.reqSignoffs : story.uatSignoffs;
    return (
      <div className="flex gap-1 justify-center">
        {SCHOOLS.filter(x => x !== 'None').map(sc => {
          const isImpacted = story.schools.includes(sc);
          const status = signoffs[sc] || 'Pending';
          let tileClass = "bg-slate-50 border-transparent text-slate-200 opacity-20";
          if (isImpacted) {
            if (status === 'Accepted') tileClass = "bg-green-500 border-green-600 text-white shadow-sm";
            else if (status === 'Rejected') tileClass = "bg-red-500 border-red-600 text-white shadow-sm";
            else tileClass = "bg-yellow-400 border-yellow-500 text-white shadow-sm animate-pulse";
          }
          return (
            <div key={sc} title={`${sc}: ${isImpacted ? status : 'N/A'}`} className={`w-7 h-7 rounded-lg flex items-center justify-center text-[8px] font-black border transition-all ${tileClass}`}>
              {sc.replace('SO', '')}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMarkdown = (content: string) => {
    return { __html: marked.parse(String(content || ''), { breaks: true, gfm: true }) };
  };

  if (loading) return (
    <div className="p-20 flex flex-col items-center justify-center space-y-4 min-h-[400px]">
      <div className="w-12 h-12 border-4 border-eduTeal/20 border-t-eduTeal rounded-full animate-spin"></div>
      <p className="font-black text-slate-300 animate-pulse uppercase tracking-[0.2em] text-xs">Warming Governance Engine</p>
    </div>
  );

  return (
    <div className="w-full space-y-8 animate-in fade-in pb-20">
      <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-eduBlue p-8 text-white flex justify-between items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-black">Governance Hub</h2>
            <div className="flex items-center gap-2">
               <p className="text-blue-200 text-xs font-bold uppercase tracking-[0.2em]">UMS Sign-Off & Compliance</p>
               {isSyncing && <span className="flex items-center gap-1.5 px-2 py-0.5 bg-white/10 rounded-full text-[8px] font-black animate-pulse"><i className="fas fa-sync-alt fa-spin"></i> SYNCING</span>}
            </div>
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end mr-4">
               <span className="text-[10px] font-black text-blue-300 uppercase leading-none mb-1">Access Level</span>
               <span className="text-xs font-bold text-white uppercase">{user?.roles?.length ? user.roles[0] : (isAdmin ? 'Admin' : (isBA ? 'BA' : (isQA ? 'QA' : (isCT ? 'CT' : 'Viewer'))))}</span>
            </div>
            <button onClick={fetch} className={`w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/20 transition-all border border-white/10 flex items-center justify-center shadow-lg active:scale-95`}>
              <i className={`fas fa-sync-alt ${isSyncing ? 'animate-spin text-eduYellow' : ''}`}></i>
            </button>
          </div>
        </div>
        <nav className="flex px-8 gap-8 bg-slate-50/50">
          {[
            {id:'dashboard', label:'Compliance Matrix', icon: 'fa-table-cells'}, 
            {id:'stories', label:'Workflow Hub', icon: 'fa-diagram-project'},
            isAdmin && {id:'users', label:'User Management', icon: 'fa-users-cog'},
            isAdmin && {id:'issues', label:'Support Inbox', icon: 'fa-ticket-alt'}
          ].filter(Boolean).map((t: any) => (
            <button key={t.id} onClick={() => { setActiveTab(t.id); setSelectedStoryId(null); setShowForm(false); }} className={`py-6 text-xs font-black uppercase tracking-wider border-b-4 flex items-center gap-2 transition-all ${activeTab === t.id ? 'border-eduTeal text-eduTeal' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>
              <i className={`fas ${t.icon} text-[10px]`}></i>
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'dashboard' ? (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
               <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Institutional Compliance Grid</h3>
               {isBA && (
                <button onClick={() => { setActiveTab('stories'); setShowForm(true); setSelectedStoryId(null); }} className="bg-eduTeal text-white px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-eduTeal/20 hover:brightness-110 active:scale-95 transition-all flex items-center gap-2">
                  <i className="fas fa-plus-circle"></i> Add Requirement
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-4 items-center w-full lg:w-auto">
              <div className="relative flex-grow sm:flex-grow-0">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400"></i>
                <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-white border border-slate-100 rounded-full text-xs font-bold text-slate-700 focus:border-eduTeal outline-none shadow-sm min-w-[200px]" />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 bg-white border border-slate-100 rounded-full text-[10px] font-black uppercase text-slate-600 focus:border-eduTeal outline-none shadow-sm cursor-pointer">
                <option value="All">All Statuses</option>
                {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="p-8">Requirement Specification</th>
                  <th className="p-4">Global Status</th>
                  <th className="p-4 text-center">Req Sign-offs</th>
                  <th className="p-4 text-center">UAT Sign-offs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredStories.map((s: any) => (
                  <tr key={s.id} onClick={() => { setSelectedStoryId(s.id); setActiveTab('stories'); setInnerTab('details'); setShowForm(false); }} className="hover:bg-slate-50/80 cursor-pointer transition-colors group">
                    <td className="p-8">
                      <p className="text-[10px] font-black text-eduTeal uppercase mb-1 tracking-tighter">{s.id}</p>
                      <p className="font-black text-slate-800 text-lg group-hover:text-eduBlue transition-colors">{s.title}</p>
                    </td>
                    <td className="p-4">
                      <span className={`text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-wider shadow-sm whitespace-nowrap ${statusColor(s.status)}`}>
                        {s.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-4 border-l border-slate-50">{renderSignoffTiles(s, 'req')}</td>
                    <td className="p-4 border-l border-slate-50">{renderSignoffTiles(s, 'uat')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'issues' && isAdmin ? (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30">
            <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">Portal Issues & Bug Reports</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="p-8">Issue Details</th>
                  <th className="p-4">Reporter</th>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right pr-8">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(data.issues || []).map((issue: PortalIssue) => {
                  // Fallback to check for screenshotBase64 if screenshot is undefined
                  const screenshot = issue.screenshot || (issue as any).screenshotBase64;
                  
                  return (
                    <tr key={issue.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-8">
                        <div className="flex gap-4">
                          {screenshot && (
                            <div 
                              onClick={() => setViewingImage(screenshot)}
                              className="w-16 h-16 rounded-xl border border-slate-200 overflow-hidden cursor-pointer flex-shrink-0 hover:scale-105 transition-transform bg-slate-100"
                            >
                              <img src={screenshot} className="w-full h-full object-cover" alt="Thumb" />
                            </div>
                          )}
                          <div className="flex-grow">
                            <p className="text-[10px] font-black text-eduTeal uppercase mb-1">{issue.id}</p>
                            <p className="text-sm font-medium text-slate-700 leading-relaxed max-w-md">{issue.description}</p>
                            {screenshot && (
                              <button 
                                onClick={() => setViewingImage(screenshot)}
                                className="mt-2 flex items-center gap-2 text-[10px] font-black text-eduBlue uppercase hover:text-eduTeal transition-colors"
                              >
                                <i className="fas fa-search-plus"></i> View Attachment
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs font-bold text-slate-600">{issue.userEmail}</td>
                      <td className="p-4 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                        {new Date(issue.timestamp).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className={`text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-wider ${issue.status === 'New' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                          {issue.status}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-8">
                        {issue.status === 'New' && (
                          <button 
                            onClick={() => setSelectedIssue(issue)}
                            className="bg-eduTeal text-white px-5 py-2 rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-eduTeal/20 hover:brightness-110 active:scale-95 transition-all"
                          >
                            Respond
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Response Modal */}
          {selectedIssue && (
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in duration-300">
                <div className="bg-eduBlue p-8 text-white flex justify-between items-center">
                  <div>
                    <h4 className="text-lg font-black uppercase tracking-tight">Direct Response</h4>
                    <p className="text-blue-200 text-[9px] font-black uppercase tracking-widest">Replying to: {selectedIssue.userEmail}</p>
                  </div>
                  <button onClick={() => setSelectedIssue(null)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={handleIssueResponse} className="p-8 space-y-6">
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 mb-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Issue Reported:</p>
                    <p className="text-xs text-slate-600 italic">"{selectedIssue.description}"</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Resolution/Response</label>
                    <textarea 
                      required
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      placeholder="Type your response to the user here..."
                      className="w-full h-40 p-5 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white focus:border-eduTeal outline-none transition-all text-sm font-medium shadow-inner"
                    />
                  </div>
                  <button 
                    disabled={isSubmitting}
                    className="w-full bg-eduTeal text-white py-4 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-eduTeal/20 hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    {isSubmitting ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-paper-plane mr-2"></i>}
                    {isSubmitting ? 'Sending Email...' : 'Send Response & Resolve'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Full Image Lightbox */}
          {viewingImage && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-8 bg-slate-900/90 backdrop-blur-md animate-in fade-in" onClick={() => setViewingImage(null)}>
              <div className="relative max-w-5xl max-h-full">
                <img src={viewingImage} className="rounded-3xl shadow-2xl border-4 border-white/20" alt="Full Screenshot" />
                <button 
                  className="absolute -top-12 right-0 text-white text-2xl hover:text-eduTeal transition-colors"
                  onClick={() => setViewingImage(null)}
                >
                  <i className="fas fa-times-circle"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'users' && isAdmin ? (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-20 text-center">
          <i className="fas fa-users-cog text-5xl text-slate-100 mb-4"></i>
          <p className="text-slate-400 font-black uppercase text-xs tracking-widest">User Management Engine Active</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 items-start">
          <div className={`${(story || showForm) ? 'hidden lg:block lg:col-span-3' : 'lg:col-span-12'} space-y-4`}>
             <div className="space-y-4 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
                <div className="space-y-3 pb-2">
                   <div className="flex items-center justify-between px-2">
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Workflow Queue</h4>
                     {isBA && (
                       <button onClick={() => { setShowForm(true); setSelectedStoryId(null); }} className="text-[10px] font-black text-eduTeal uppercase tracking-widest hover:brightness-110">
                         <i className="fas fa-plus"></i> New
                       </button>
                     )}
                   </div>
                   <div className="relative">
                      <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-300"></i>
                      <input type="text" placeholder="Filter..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-transparent rounded-2xl text-[10px] font-bold text-slate-700 focus:bg-white focus:border-eduTeal outline-none transition-all" />
                   </div>
                </div>
                <div className="space-y-3 overflow-y-auto flex-grow pr-1">
                  {filteredStories.map((s: any) => (
                    <div key={s.id} onClick={() => { setSelectedStoryId(s.id); setShowForm(false); }} className={`p-5 rounded-3xl border-2 transition-all cursor-pointer group ${selectedStoryId === s.id ? 'border-eduTeal bg-eduTeal/5 shadow-inner' : 'border-transparent hover:border-slate-100 bg-slate-50/50'}`}>
                      <p className="text-[7px] font-black text-eduTeal uppercase mb-1">{s.id}</p>
                      <h5 className="font-black text-slate-800 text-[11px] leading-tight line-clamp-2">{s.title}</h5>
                      <div className="mt-2 flex items-center justify-between gap-2">
                         <span className={`text-[7px] font-black uppercase px-2 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap ${statusColor(s.status)}`}>{s.status.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          </div>

          <div className="lg:col-span-9">
             {showForm ? (
               <form onSubmit={handleCreate} className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl p-10 space-y-8 animate-in zoom-in duration-300">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Requirement Title</label>
                   <input required name="title" placeholder="Requirement title..." className="w-full p-6 rounded-[2rem] bg-slate-50 focus:bg-white focus:border-eduTeal outline-none font-black text-slate-800 text-xl border border-slate-100 transition-all" />
                 </div>
                 <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Impacted Institutional Scopes</label>
                   <div className="flex flex-wrap gap-2">
                     {SCHOOLS.filter(x => x !== 'None').map(sc => (
                       <button key={sc} type="button" onClick={() => setSelectedSchools(p => p.includes(sc) ? p.filter(x => x !== sc) : [...p, sc])} className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase border-2 transition-all ${selectedSchools.includes(sc) ? 'bg-eduTeal border-eduTeal text-white' : 'bg-white border-slate-100 text-slate-400'}`}>{sc}</button>
                     ))}
                   </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Technical Specification (Supports Markdown)</label>
                    <div ref={richTextRef} contentEditable className="p-8 min-h-[350px] outline-none border border-slate-100 rounded-[2.5rem] bg-slate-50 focus:bg-white focus:border-eduTeal transition-all prose prose-slate max-w-none text-slate-700 font-medium"></div>
                 </div>
                 <div className="flex gap-4">
                   <button type="button" onClick={() => setShowForm(false)} className="px-10 py-5 bg-slate-100 rounded-3xl font-black uppercase text-xs text-slate-500">Discard</button>
                   <button type="submit" disabled={isSubmitting} className="flex-grow bg-eduTeal text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl shadow-eduTeal/20 hover:brightness-110 active:scale-[0.98] transition-all">{isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : 'Publish to Review'}</button>
                 </div>
               </form>
             ) : story ? (
               <div className="bg-white rounded-[3.5rem] shadow-2xl flex flex-col overflow-visible animate-in slide-in-from-right-4 duration-500 border border-slate-100">
                  <div className="p-10 bg-slate-50/50 flex flex-col md:flex-row justify-between md:items-center gap-6 shrink-0 border-b border-slate-100">
                    <div className="flex items-center gap-6">
                      <button onClick={() => setSelectedStoryId(null)} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 hover:text-eduBlue hover:shadow-lg transition-all border border-slate-100"><i className="fas fa-arrow-left"></i></button>
                      <div>
                        <h2 className="font-black text-slate-800 text-2xl tracking-tight leading-none mb-1">{story.title}</h2>
                        <p className="text-[10px] font-black text-eduTeal uppercase tracking-[0.2em]">{story.id} · {new Date(story.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 bg-white p-1.5 rounded-[1.5rem] border border-slate-200 shadow-inner">
                      {[
                        {id:'details', label:'Details', icon: 'fa-file-lines'}, 
                        {id:'discussion', label:'Discussion', icon: 'fa-comments'}, 
                        {id:'ledger', label:'Governance Ledger', icon: 'fa-history'}
                      ].map(t => (
                        <button key={t.id} onClick={() => setInnerTab(t.id)} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all ${innerTab === t.id ? 'bg-eduBlue shadow-lg text-white' : 'text-slate-400 hover:text-slate-600'}`}>
                          <i className={`fas ${t.icon} text-[9px]`}></i>
                          <span className="hidden sm:inline">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-10 bg-white min-h-[400px]">
                    {innerTab === 'details' && (
                       <div className="space-y-10">
                          <div className="bg-[#1b2537] p-8 rounded-[2.5rem] text-white shadow-2xl flex flex-col md:flex-row justify-between items-center gap-6">
                             <div className="flex-shrink-0">
                               <p className="text-[10px] font-black text-eduTeal uppercase tracking-widest mb-1">Status Controller</p>
                               <p className="text-xl md:text-2xl font-black uppercase leading-tight whitespace-nowrap">{story.status.replace(/_/g, ' ')}</p>
                             </div>
                             <div className="relative z-10 flex flex-wrap gap-3 mt-4 md:mt-0 justify-end">
                                {isBA && story.status === 'Draft' && (
                                   <button onClick={() => handleStatusUpdate('Requirements in review', 'Requirement published')} disabled={isSubmitting} className="bg-eduTeal px-6 py-3 rounded-2xl font-black uppercase text-[10px] shadow-lg flex items-center gap-2 whitespace-nowrap"><i className="fas fa-paper-plane"></i> Publish</button>
                                )}
                                {/* BA Override: Push to Development irrespective of individual school sign-offs */}
                                {isBA && (story.status === 'Requirements in review' || story.status === 'Req_Rejected') && (
                                   <button onClick={() => handleStatusUpdate('Development', 'BA bypassed review and pushed to Development')} disabled={isSubmitting} className="bg-eduTeal px-6 py-3 rounded-2xl font-black uppercase text-[10px] shadow-lg flex items-center gap-2 whitespace-nowrap"><i className="fas fa-code"></i> Push to Development</button>
                                )}
                                {isQA && story.status === 'Development' && (
                                   <button onClick={() => handleStatusUpdate('UAT in review', 'Ready for UAT')} disabled={isSubmitting} className="bg-purple-500 px-6 py-3 rounded-2xl font-black uppercase text-[10px] shadow-lg flex items-center gap-2 whitespace-nowrap"><i className="fas fa-vial"></i> Release to UAT</button>
                                )}
                                {/* QA Override: Push to Production irrespective of individual school rejections during UAT */}
                                {isQA && (story.status === 'UAT in review' || story.status === 'UAT_Rejected') && (
                                   <button onClick={() => handleStatusUpdate('UAT approved', 'QA bypassed review and pushed to Production')} disabled={isSubmitting} className="bg-green-500 px-6 py-3 rounded-2xl font-black uppercase text-[10px] shadow-lg flex items-center gap-2 whitespace-nowrap"><i className="fas fa-rocket"></i> Push to Production</button>
                                )}
                                {isCT && user?.school && user.school !== 'None' && story.schools.includes(user.school) && (
                                  ((story.status === 'Requirements in review' || story.status === 'Req_Rejected') || 
                                   (story.status === 'UAT in review' || story.status === 'UAT_Rejected')) && 
                                  (story[(story.status.includes('UAT') || story.status === 'UAT_Rejected') ? 'uatSignoffs' : 'reqSignoffs'][user.school] !== 'Accepted') && (
                                    <div className="flex gap-2">
                                      <button onClick={() => handleCampusSignoff((story.status.includes('UAT') || story.status === 'UAT_Rejected') ? 'uat' : 'req', user.school as School, 'Accepted')} disabled={isSubmitting} className="bg-green-500 px-6 py-3 rounded-2xl font-black uppercase text-[10px] flex items-center gap-2 whitespace-nowrap"><i className="fas fa-check"></i> Accept</button>
                                      <button onClick={() => handleCampusSignoff((story.status.includes('UAT') || story.status === 'UAT_Rejected') ? 'uat' : 'req', user.school as School, 'Rejected')} disabled={isSubmitting} className="bg-red-500 px-6 py-3 rounded-2xl font-black uppercase text-[10px] flex items-center gap-2 whitespace-nowrap"><i className="fas fa-times"></i> Reject</button>
                                    </div>
                                  )
                                )}
                             </div>
                          </div>
                          <div className="space-y-4">
                             <h3 className="text-xl font-black text-slate-800 flex items-center gap-3"><i className="fas fa-align-left text-eduTeal"></i> Technical Requirement</h3>
                             <div className="prose prose-slate prose-lg max-w-none prose-headings:text-eduBlue prose-headings:font-black prose-a:text-eduTeal leading-relaxed text-slate-600 font-medium" dangerouslySetInnerHTML={renderMarkdown(story.description || '')}></div>
                          </div>
                       </div>
                    )}
                    {innerTab === 'discussion' && (
                       <div className="space-y-6">
                          <form onSubmit={addComment} className="flex gap-2">
                             <input name="comment" className="flex-grow p-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:border-eduTeal font-medium text-sm" placeholder="Post a remark..." />
                             <button type="submit" className="px-6 rounded-2xl bg-eduBlue text-white font-black uppercase text-[10px]">Post</button>
                          </form>
                          <div className="space-y-4">
                             {(data.comments || []).filter((c: any) => c.storyId === story.id).reverse().map((c: any) => (
                                <div key={c.id} className="p-4 rounded-3xl bg-slate-50 border border-slate-100">
                                   <div className="flex justify-between mb-1"><span className="text-[10px] font-black text-slate-800 uppercase">{c.userEmail}</span><span className="text-[8px] text-slate-400">{new Date(c.timestamp).toLocaleString()}</span></div>
                                   <p className="text-sm text-slate-600 font-medium">{c.text}</p>
                                </div>
                             ))}
                          </div>
                       </div>
                    )}
                    {innerTab === 'ledger' && (
                      <div className="space-y-6">
                         <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between border border-slate-100">
                            <h4 className="font-black text-slate-800 flex items-center gap-3"><i className="fas fa-clipboard-list text-eduTeal"></i> Governance Audit History</h4>
                         </div>
                         {(data.history || []).filter((h: any) => h.storyId === story.id).reverse().map((h: any) => (
                             <div key={h.id} className="relative pl-12 pb-8 border-l-2 border-slate-100 last:pb-0">
                                <div className="absolute left-0 top-0 -translate-x-[50%] w-6 h-6 rounded-lg bg-white border-2 border-slate-200 flex items-center justify-center text-[8px] z-10"><i className="fas fa-circle text-eduTeal"></i></div>
                                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                                   <div className="flex justify-between items-start mb-2"><p className="font-black text-xs text-slate-800 uppercase tracking-tight">{h.action}</p><span className="text-[8px] font-black text-slate-300">{new Date(h.timestamp).toLocaleString()}</span></div>
                                   <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">"{h.details}"</p>
                                   <div className="mt-3 pt-3 border-t border-slate-50 flex items-center gap-2"><span className="text-[8px] font-black text-slate-400 uppercase">Actor:</span><span className="text-[8px] font-bold text-eduBlue">{h.userEmail}</span></div>
                                </div>
                             </div>
                           ))}
                      </div>
                    )}
                  </div>
               </div>
             ) : (
               <div className="h-[400px] flex flex-col items-center justify-center text-slate-200 bg-white rounded-[3rem] border border-dashed border-slate-100">
                  <i className="fas fa-diagram-project text-6xl mb-4 opacity-10"></i>
                  <p className="font-black uppercase tracking-widest text-xs">Governance Hub Idle</p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UMSSignOff;
