
import React, { useState, useEffect } from 'react';
// Corrected import to match strict guideline format: import {GoogleGenAI} from "@google/genai";
import {GoogleGenAI} from "@google/genai";
import { marked } from 'marked';

const CONFIG_OPTIONS = {
  purpose: ["Approval request", "Follow-up / reminder", "Escalation", "Negotiation (cost, scope, timeline)", "Informational / update", "Decision confirmation", "Pushback / disagreement", "Closure / final confirmation", "Apology / clarification", "Custom (user-defined)"],
  tone: ["Very formal", "Professional / neutral", "Semi-formal", "Conversational", "Warm & empathetic", "Assertive", "Polite but firm", "Diplomatic", "Friendly", "Direct / no-nonsense"],
  formality: ["High (official, academic, legal)", "Medium (corporate, professional)", "Low (casual, internal team)"],
  audience: ["Senior leadership (CXO, Dean, Director)", "Reporting manager", "Peers / colleagues", "Direct reports / team members", "External vendor / partner", "Client / customer", "Student / parent", "Government / regulatory body"],
  authority: ["Requesting", "Collaborative", "Confident", "Decisive", "Directive", "Advisory"],
  temp: ["Neutral / emotionless", "Calm & composed", "Supportive", "De-escalating", "Urgent (but polite)"],
  length: ["Very short (2–3 lines)", "Short (quick read)", "Medium (balanced detail)", "Detailed (full context)"],
  structure: ["Plain paragraphs", "Short paragraphs", "Bulleted points", "Mixed (paragraph + bullets)", "Executive summary style"],
  clarity: ["Implicit (soft ask)", "Clear ask (what is needed)", "Clear ask + deadline", "Clear ask + deadline + next steps"],
  politeness: ["Minimal", "Standard professional", "Extra polite", "Very deferential"],
  cultural: ["Corporate Indian professional", "Global corporate", "Academic / university", "Startup / tech", "Government / compliance"],
  risk: ["Safe for leadership CC", "Neutral / non-controversial", "Carefully diplomatic", "Plain and transparent"],
  editingMode: ["Write from scratch", "Rewrite existing email", "Shorten", "Make more polite", "Make more firm", "Remove emotional language", "Improve clarity only"],
  closing: ["Formal closing", "Professional standard", "Warm closing", "Action-oriented closing"],
  constraints: ["No specific constraints", "Do not change meaning", "Do not add new commitments", "Do not sound apologetic", "Avoid passive voice", "Avoid legal language"]
};

const ContentChecker: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [formattedOutput, setFormattedOutput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [settings, setSettings] = useState({
    purpose: CONFIG_OPTIONS.purpose[1],
    tone: CONFIG_OPTIONS.tone[1],
    formality: CONFIG_OPTIONS.formality[1],
    audience: CONFIG_OPTIONS.audience[2],
    authority: CONFIG_OPTIONS.authority[1],
    temp: CONFIG_OPTIONS.temp[0],
    length: CONFIG_OPTIONS.length[2],
    structure: CONFIG_OPTIONS.structure[3],
    clarity: CONFIG_OPTIONS.clarity[1],
    politeness: CONFIG_OPTIONS.politeness[1],
    cultural: CONFIG_OPTIONS.cultural[0],
    risk: CONFIG_OPTIONS.risk[1],
    editingMode: CONFIG_OPTIONS.editingMode[1],
    closing: CONFIG_OPTIONS.closing[1],
    constraints: CONFIG_OPTIONS.constraints[0]
  });

  useEffect(() => {
    if (output) {
      const html = marked.parse(output);
      setFormattedOutput(html as string);
    } else {
      setFormattedOutput('');
    }
  }, [output]);

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const checkContent = async () => {
    if (!input.trim() && settings.editingMode !== "Write from scratch") return;
    setLoading(true);
    try {
      // Using named parameter for apiKey and direct access to process.env as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const configPrompt = `
        Use the following configuration for your response:
        - Email Purpose: ${settings.purpose}
        - Tone: ${settings.tone}
        - Formality Level: ${settings.formality}
        - Audience: ${settings.audience}
        - Authority Level (Writer's Voice): ${settings.authority}
        - Emotional Temperature: ${settings.temp}
        - Length Preference: ${settings.length}
        - Structure Style: ${settings.structure}
        - Clarity & Action Focus: ${settings.clarity}
        - Politeness Level: ${settings.politeness}
        - Cultural/Contextual Style: ${settings.cultural}
        - Risk Sensitivity: ${settings.risk}
        - Editing Mode: ${settings.editingMode}
        - Closing Style: ${settings.closing}
        - Constraints: ${settings.constraints}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as a professional communications expert and proofreader. 
        ${settings.editingMode === "Write from scratch" ? "Write a new email based on these points: " : "Analyze and rewrite this content: "} "${input}"
        
        ${configPrompt}
        
        Please provide:
        1. The Corrected/Generated Version (formatted in Markdown).
        2. A brief analysis of how the specific settings were applied.`,
      });
      // Accessing .text property directly instead of calling it as a method
      setOutput(response.text || 'No suggestions found.');
    } catch (e) {
      console.error(e);
      setOutput('Error connecting to AI service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const SettingDropdown = ({ label, id, options }: { label: string, id: string, options: string[] }) => (
    <div className="space-y-1">
      <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">{label}</label>
      <select
        value={(settings as any)[id]}
        onChange={(e) => handleSettingChange(id, e.target.value)}
        className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-700 outline-none focus:border-eduTeal transition-colors shadow-sm"
      >
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 pb-20">
      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 shadow-inner">
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3">
          <i className="fas fa-sliders-h text-eduTeal"></i>
          <h3 className="font-extrabold text-slate-700 uppercase tracking-tight text-sm">Communication Parameters</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <SettingDropdown label="Email Purpose" id="purpose" options={CONFIG_OPTIONS.purpose} />
          <SettingDropdown label="Tone" id="tone" options={CONFIG_OPTIONS.tone} />
          <SettingDropdown label="Formality" id="formality" options={CONFIG_OPTIONS.formality} />
          <SettingDropdown label="Audience" id="audience" options={CONFIG_OPTIONS.audience} />
          <SettingDropdown label="Authority" id="authority" options={CONFIG_OPTIONS.authority} />
          <SettingDropdown label="Emotional Temp" id="temp" options={CONFIG_OPTIONS.temp} />
          <SettingDropdown label="Length" id="length" options={CONFIG_OPTIONS.length} />
          <SettingDropdown label="Structure" id="structure" options={CONFIG_OPTIONS.structure} />
          <SettingDropdown label="Clarity Focus" id="clarity" options={CONFIG_OPTIONS.clarity} />
          <SettingDropdown label="Politeness" id="politeness" options={CONFIG_OPTIONS.politeness} />
          <SettingDropdown label="Cultural Style" id="cultural" options={CONFIG_OPTIONS.cultural} />
          <SettingDropdown label="Risk Sensitivity" id="risk" options={CONFIG_OPTIONS.risk} />
          <SettingDropdown label="Editing Mode" id="editingMode" options={CONFIG_OPTIONS.editingMode} />
          <SettingDropdown label="Closing Style" id="closing" options={CONFIG_OPTIONS.closing} />
          <SettingDropdown label="Constraints" id="constraints" options={CONFIG_OPTIONS.constraints} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <i className="fas fa-pencil-alt text-eduBlue"></i>
              {settings.editingMode === "Write from scratch" ? "Prompts / Key Points" : "Original Text"}
            </span>
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full h-[450px] p-6 rounded-3xl border border-slate-200 focus:border-eduTeal focus:ring-4 focus:ring-eduTeal/5 outline-none transition-all resize-none shadow-sm text-slate-700 leading-relaxed font-medium"
            placeholder={settings.editingMode === "Write from scratch" ? "E.g. Ask manager for leave..." : "Paste email here..."}
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <i className="fas fa-magic text-eduTeal"></i>
            Professional Result
          </label>
          <div className="w-full h-[450px] p-6 rounded-3xl bg-white border border-slate-200 overflow-y-auto shadow-sm relative group">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                <div className="w-16 h-16 border-4 border-eduTeal/20 border-t-eduTeal rounded-full animate-spin"></div>
                <p className="font-bold text-slate-700">Writing Assistant is active</p>
              </div>
            ) : formattedOutput ? (
              <div 
                className="prose prose-slate prose-sm max-w-none prose-headings:text-eduBlue"
                dangerouslySetInnerHTML={{ __html: formattedOutput }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 italic">
                <p>Configure and click generate below.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={checkContent}
          disabled={loading || (!input.trim() && settings.editingMode !== "Write from scratch")}
          className="flex-grow bg-eduTeal text-white font-extrabold py-5 rounded-3xl hover:bg-teal-700 transition-all disabled:opacity-50 shadow-xl shadow-eduTeal/30 flex items-center justify-center gap-4 text-xl"
        >
          {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-paper-plane"></i>}
          {loading ? 'Thinking...' : 'Generate/Refine Email'}
        </button>
      </div>
    </div>
  );
};

export default ContentChecker;
