
import React, { useState, useEffect } from 'react';
// Corrected import to match strict guideline format: import {GoogleGenAI} from "@google/genai";
import {GoogleGenAI} from "@google/genai";
import { marked } from 'marked';

const VocabBuilder: React.FC = () => {
  const [word, setWord] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('edu_vocab_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('edu_vocab_history', JSON.stringify(history));
  }, [history]);

  const lookup = async (targetWord?: string) => {
    const query = targetWord || word;
    if (!query.trim()) return;
    
    setWord(query);
    setLoading(true);
    setResult('');

    try {
      // Direct initialization of GoogleGenAI with named apiKey parameter
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Provide a comprehensive educational breakdown for the word: "${query}". 
        Include: Pronunciation, Definition, Part of Speech, Etymology, 3 Example Sentences, Synonyms & Antonyms, and a Learning Tip. 
        Format strictly in Markdown.`,
      });
      
      // Accessing text as a property directly from the response
      const text = response.text || '';
      setResult(marked.parse(text) as string);
      
      setHistory(prev => {
        const filtered = prev.filter(w => w.toLowerCase() !== query.toLowerCase());
        return [query, ...filtered].slice(0, 10);
      });
    } catch (e) {
      setResult('<p class="text-red-500 font-bold">Failed to lookup word.</p>');
    } finally {
      setLoading(false);
    }
  };

  const removeFromHistory = (e: React.MouseEvent, w: string) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item !== w));
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in slide-in-from-bottom-4 pb-20">
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <i className="fas fa-history text-eduTeal"></i> Recent Lookups
          </h3>
          <div className="space-y-2">
            {history.length > 0 ? (
              history.map((w, idx) => (
                <div 
                  key={idx}
                  onClick={() => lookup(w)}
                  className="flex items-center justify-between group cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                >
                  <span className="text-sm font-bold text-slate-600 group-hover:text-eduBlue transition-colors">{w}</span>
                  <button 
                    onClick={(e) => removeFromHistory(e, w)}
                    className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all text-xs"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-300 italic py-4">No recent searches</p>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-6">
        <div className="flex gap-3">
          <div className="relative flex-grow">
            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && lookup()}
              className="w-full pl-14 pr-6 py-5 rounded-3xl border border-slate-200 focus:border-eduTeal outline-none shadow-sm text-xl font-bold text-slate-700 transition-all"
              placeholder="Search a word..."
            />
          </div>
          <button
            onClick={() => lookup()}
            disabled={loading || !word.trim()}
            className="bg-eduBlue text-white px-10 rounded-3xl font-black hover:bg-slate-800 transition-all disabled:opacity-50 flex items-center gap-3"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
            <span>Explore</span>
          </button>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl min-h-[450px] relative overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-80 text-slate-400">
              <div className="w-20 h-20 border-4 border-eduTeal/10 border-t-eduTeal rounded-full animate-spin"></div>
            </div>
          ) : result ? (
            <div 
              className="prose prose-slate max-w-none"
              dangerouslySetInnerHTML={{ __html: result }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-80 text-slate-300 italic">
              <p>Enter a word to see its academic breakdown.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VocabBuilder;
