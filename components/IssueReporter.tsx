
import React, { useState, useEffect, useRef } from 'react';
import { googleSheetService } from '../services/googleSheets';

interface IssueReporterProps {
  userEmail: string;
}

const IssueReporter: React.FC<IssueReporterProps> = ({ userEmail }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  const handlePaste = (e: ClipboardEvent) => {
    if (!isOpen) return;
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setScreenshot(event.target?.result as string);
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      const res = await googleSheetService.submitIssue(userEmail, description, screenshot || undefined);
      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsOpen(false);
          setIsSuccess(false);
          setDescription('');
          setScreenshot(null);
        }, 2000);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Failed to submit issue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-eduBlue text-white rounded-full shadow-2xl flex items-center justify-center text-2xl hover:scale-110 active:scale-95 transition-all z-50 group border-4 border-white"
        title="Report an Issue"
      >
        <i className="fas fa-bug group-hover:animate-pulse"></i>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            ref={modalRef}
            className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in duration-300"
          >
            <div className="bg-eduBlue p-8 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight">Report Portal Issue</h3>
                <p className="text-blue-200 text-[10px] font-black uppercase tracking-widest mt-1">Help us improve IUConnect</p>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {isSuccess ? (
                <div className="py-12 text-center space-y-4 animate-in zoom-in">
                  <div className="w-20 h-20 bg-eduTeal/10 text-eduTeal rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <h4 className="text-xl font-black text-slate-800">Issue Logged!</h4>
                  <p className="text-sm text-slate-500 font-medium">Thank you for your feedback.</p>
                </div>
              ) : (
                <>
                  {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100">
                      <i className="fas fa-exclamation-triangle mr-2"></i> {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">What's wrong?</label>
                    <textarea
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the issue or error you're facing..."
                      className="w-full h-32 p-4 rounded-3xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-eduTeal outline-none transition-all text-sm font-medium resize-none shadow-inner"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Screenshot (Optional)</label>
                    {screenshot ? (
                      <div className="relative rounded-3xl overflow-hidden border-4 border-slate-100 shadow-lg group">
                        <img src={screenshot} alt="Screenshot" className="w-full h-40 object-cover" />
                        <button
                          type="button"
                          onClick={() => setScreenshot(null)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="h-40 border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300 transition-colors hover:bg-slate-50">
                        <i className="fas fa-paste text-4xl mb-3"></i>
                        <p className="text-xs font-black uppercase tracking-widest">Paste Image Here</p>
                        <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase leading-none">(Ctrl + V)</p>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !description.trim()}
                    className="w-full bg-eduTeal text-white py-4 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-eduTeal/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-paper-plane mr-2"></i>}
                    {isSubmitting ? 'Submitting...' : 'Submit Report'}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default IssueReporter;
