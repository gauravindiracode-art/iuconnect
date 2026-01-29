
import React, { useState, useEffect } from 'react';

const QuickNotes: React.FC = () => {
  const [notes, setNotes] = useState<string>(() => localStorage.getItem('edu_quick_notes') || '');
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  useEffect(() => {
    localStorage.setItem('edu_quick_notes', notes);
  }, [notes]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(notes);
    alert('Copied to clipboard!');
  };

  const downloadNote = () => {
    const element = document.createElement("a");
    const file = new Blob([notes], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `scratchpad-${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const clearNotes = () => {
    setNotes('');
    setShowConfirmClear(false);
  };

  return (
    <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 space-y-4">
      <div className="flex justify-end gap-2">
        <button 
          onClick={copyToClipboard}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
        >
          <i className="fas fa-copy"></i> Copy
        </button>
        <button 
          onClick={downloadNote}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
        >
          <i className="fas fa-download"></i> Download
        </button>
        <div className="relative">
           <button 
            onClick={() => setShowConfirmClear(!showConfirmClear)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-red-400 hover:bg-red-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <i className="fas fa-trash-alt"></i> Clear
          </button>
          {showConfirmClear && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-10 animate-in fade-in zoom-in">
              <p className="text-xs font-bold text-slate-600 mb-2">Delete all notes?</p>
              <div className="flex gap-2">
                <button onClick={clearNotes} className="flex-1 bg-red-500 text-white text-[10px] font-bold py-1 rounded-lg">Yes, Clear</button>
                <button onClick={() => setShowConfirmClear(false)} className="flex-1 bg-slate-100 text-slate-500 text-[10px] font-bold py-1 rounded-lg">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#FFF9C4] p-8 rounded-[2.5rem] border border-yellow-200 shadow-xl relative min-h-[550px] flex flex-col group overflow-hidden">
        {/* Paper Texture/Lines Effect */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', backgroundSize: '100% 2.5rem' }}></div>
        
        <div className="absolute top-0 left-0 w-full h-14 bg-yellow-200/30 rounded-t-[2.5rem] border-b border-yellow-300/50 flex items-center px-8">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400/50"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400/50"></div>
            <div className="w-3 h-3 rounded-full bg-green-400/50"></div>
          </div>
          <span className="ml-4 text-[10px] font-black text-yellow-800/40 uppercase tracking-[0.2em]">Personal Scratchpad</span>
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full flex-grow mt-10 bg-transparent border-none outline-none resize-none text-slate-800 font-medium leading-[2.5rem] text-xl z-10 placeholder:text-yellow-700/20"
          placeholder="Start typing your thoughts, ideas, or study notes here..."
          autoFocus
        />

        <div className="mt-4 pt-4 border-t border-yellow-300/30 flex justify-between items-center text-[10px] text-yellow-800/40 font-black uppercase tracking-widest z-10">
          <span className="flex items-center gap-2">
            <i className="fas fa-cloud-upload-alt"></i> Local Autosave
          </span>
          <span>{notes.trim().split(/\s+/).filter(x => x).length} words · {notes.length} chars</span>
        </div>
      </div>
    </div>
  );
};

export default QuickNotes;
