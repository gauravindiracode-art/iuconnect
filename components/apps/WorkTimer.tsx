
import React, { useState, useEffect } from 'react';

const WorkTimer: React.FC = () => {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (minutes > 0) {
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          setIsActive(false);
          const nextMode = mode === 'work' ? 'break' : 'work';
          setMode(nextMode);
          setMinutes(nextMode === 'work' ? 25 : 5);
          setSeconds(0);
          
          // Using a subtle notification sound or alert for completion
          const message = nextMode === 'break' ? 'Focus block completed. Take a 5-minute breather.' : 'Breather over. Time to return to deep work.';
          alert(message);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds, mode]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setMode('work');
    setMinutes(25);
    setSeconds(0);
  };

  return (
    <div className="max-w-md mx-auto bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100 text-center animate-in zoom-in duration-500">
      <div className="mb-8">
        <span className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-sm ${mode === 'work' ? 'bg-eduBlue text-white' : 'bg-eduTeal text-white'}`}>
          {mode === 'work' ? 'Deep Focus Block' : 'Short Breather'}
        </span>
      </div>
      
      <div className="text-9xl font-black text-slate-800 mb-10 font-mono tracking-tighter tabular-nums">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={toggleTimer}
          className={`flex-grow py-5 rounded-[2rem] font-black text-lg transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 ${isActive ? 'bg-slate-100 text-slate-500 hover:bg-slate-200' : 'bg-eduBlue text-white hover:bg-slate-800 shadow-eduBlue/20'}`}
        >
          <i className={`fas ${isActive ? 'fa-pause' : 'fa-play'}`}></i>
          {isActive ? 'Pause' : 'Start Focus'}
        </button>
        <button
          onClick={resetTimer}
          className="w-20 h-20 rounded-full bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-eduBlue transition-all flex items-center justify-center text-xl border border-slate-100"
          title="Reset Timer"
        >
          <i className="fas fa-redo-alt"></i>
        </button>
      </div>
      
      <div className="mt-12 grid grid-cols-2 gap-4">
        <div className="p-4 rounded-3xl bg-slate-50/50 border border-slate-100 text-left">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Standard Block</p>
          <button 
            onClick={() => { setIsActive(false); setMode('work'); setMinutes(25); setSeconds(0); }} 
            className="text-sm font-bold text-slate-700 hover:text-eduBlue transition-colors"
          >
            25m Pomodoro
          </button>
        </div>
        <div className="p-4 rounded-3xl bg-slate-50/50 border border-slate-100 text-left">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Rest Interval</p>
          <button 
            onClick={() => { setIsActive(false); setMode('break'); setMinutes(5); setSeconds(0); }} 
            className="text-sm font-bold text-slate-700 hover:text-eduTeal transition-colors"
          >
            5m Breather
          </button>
        </div>
      </div>

      <p className="mt-8 text-xs text-slate-400 font-medium">
        Maintain focus by working in uninterrupted blocks.
      </p>
    </div>
  );
};

export default WorkTimer;
