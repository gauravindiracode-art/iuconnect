
import React, { useState } from 'react';

const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      const result = eval(equation + display);
      setDisplay(String(result));
      setEquation('');
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const btnClass = "h-14 rounded-xl font-bold text-lg transition-all active:scale-95 shadow-sm";
  const numBtn = `${btnClass} bg-slate-100 text-slate-700 hover:bg-slate-200`;
  const opBtn = `${btnClass} bg-eduTeal/10 text-eduTeal hover:bg-eduTeal hover:text-white`;
  const actionBtn = `${btnClass} bg-eduBlue text-white hover:bg-slate-800`;

  return (
    <div className="max-w-xs mx-auto bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 animate-in zoom-in">
      <div className="mb-4 text-right">
        <div className="text-slate-400 text-sm h-6 overflow-hidden">{equation}</div>
        <div className="text-3xl font-bold text-eduBlue truncate">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        <button onClick={clear} className={`${opBtn} col-span-2`}>AC</button>
        <button onClick={() => handleOperator('/')} className={opBtn}>÷</button>
        <button onClick={() => handleOperator('*')} className={opBtn}>×</button>
        
        {[7, 8, 9].map(n => <button key={n} onClick={() => handleNumber(String(n))} className={numBtn}>{n}</button>)}
        <button onClick={() => handleOperator('-')} className={opBtn}>−</button>
        
        {[4, 5, 6].map(n => <button key={n} onClick={() => handleNumber(String(n))} className={numBtn}>{n}</button>)}
        <button onClick={() => handleOperator('+')} className={opBtn}>+</button>
        
        {[1, 2, 3].map(n => <button key={n} onClick={() => handleNumber(String(n))} className={numBtn}>{n}</button>)}
        <button onClick={calculate} className={`${actionBtn} row-span-2`}>=</button>
        
        <button onClick={() => handleNumber('0')} className={`${numBtn} col-span-2`}>0</button>
        <button onClick={() => handleNumber('.')} className={numBtn}>.</button>
      </div>
    </div>
  );
};

export default Calculator;
