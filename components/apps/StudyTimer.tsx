
import React, { useState, useEffect } from 'react';

const StudyTimer: React.FC = () => {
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
          alert(nextMode === 'break' ? 'Time for a break!' : 'Back to work!');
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
    <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 text-center animate-in zoom-in">
      <div className="mb-6">
        <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${mode === 'work' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
          {mode === 'work' ? 'Deep Work Session' : 'Short Break'}
        </span>
      </div>
      
      <div className="text-8xl font-black text-eduBlue mb-8 font-mono tabular-nums">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>

      <div className="flex gap-4 justify-center">
        <button
          onClick={toggleTimer}
          className={`w-40 py-4 rounded-2xl font-bold text-white transition-all shadow-lg active:scale-95 ${isActive ? 'bg-slate-400 hover:bg-slate-500' : 'bg-eduTeal hover:bg-teal-700 shadow-eduTeal/20'}`}
        >
          <i className={`fas ${isActive ? 'fa-pause' : 'fa-play'} mr-2`}></i>
          {isActive ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={resetTimer}
          className="w-20 py-4 rounded-2xl bg-slate-100 text-slate-500 hover:bg-slate-200 font-bold transition-all"
        >
          <i className="fas fa-undo"></i>
        </button>
      </div>
      
      <div className="mt-8 grid grid-cols-2 gap-3">
        <button onClick={() => { setIsActive(false); setMode('work'); setMinutes(25); setSeconds(0); }} className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-sm font-bold text-slate-600">25m Work</button>
        <button onClick={() => { setIsActive(false); setMode('break'); setMinutes(5); setSeconds(0); }} className="p-3 rounded-xl border border-slate-100 hover:bg-slate-50 text-sm font-bold text-slate-600">5m Break</button>
      </div>
    </div>
  );
};

export default StudyTimer;
