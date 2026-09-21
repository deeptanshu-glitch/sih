import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  BookOpen,
  AlertTriangle,
  RotateCcw,
  Scale,
  ChevronRight,
  HelpCircle,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { askAiAssistant } from '../../services/api';

const PROMPT_SUGGESTIONS = [
  'What is the MPE for Class III at 1000g?',
  'Explain turning point formula (Clause A.4.4.3)',
  'When is the Tilting test mandatory?',
  'Repeatability spread limit formula',
  'Is Class I exempt from Span Stability?',
  'What are the 4 accuracy classes in NAWI?',
];

export default function AiMetrologyAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Hello! I am your **OIML R-76 Legal Metrology Assistant**. Ask me anything regarding NAWI accuracy classes, Table 6 MPE limits, mathematical error formulas, test procedures, or statutory requirements under the Legal Metrology Act, 2009.',
      clauses: ['OIML R 76-1:2006', 'Legal Metrology (General) Rules, 2011'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSend = async (queryText = inputQuery) => {
    const textToSend = (queryText || '').trim();
    if (!textToSend || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const response = await askAiAssistant({ query: textToSend, message: textToSend });
      const answerText = response.reply || response.answer || response.data?.reply || response.data?.answer || 'No specific reference found for your query.';
      const citedRefs = response.references || response.clauses || response.data?.references || response.data?.clauses || ['OIML R 76-1:2006'];
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: answerText,
        clauses: citedRefs,
        disclaimer: response.disclaimer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `⚠️ **Advisory Notice:** ${err.message || 'Unable to connect to AI Metrology engine. Please verify network connection.'}`,
        clauses: ['Connection Notice'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 1,
        sender: 'ai',
        text: 'Session cleared. Ask me any metrological question regarding OIML R-76 or the Legal Metrology Act.',
        clauses: ['OIML R 76-1:2006'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* Persistent Floating Launch Button (GIGW Light / NIC Blue Theme) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-[#003366] hover:bg-[#002244] text-white px-4 py-3 rounded-full shadow-xl flex items-center gap-2.5 transition-all duration-200 border-2 border-amber-300/60 hover:scale-105 cursor-pointer font-sans"
          aria-label="Open AI Metrology Assistant"
          title="Open AI Legal Metrology Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-amber-300" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-xs font-bold block leading-none">AI Metrology Assistant</span>
            <span className="text-[10px] text-blue-200">OIML R-76 Knowledge</span>
          </div>
        </button>
      )}

      {/* Slide-out / Floating Chat Modal */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 z-50 w-[95vw] sm:w-[440px] bg-white rounded-lg shadow-2xl border border-slate-300 flex flex-col font-sans transition-all duration-200 ${
            isMinimized ? 'h-14' : 'h-[620px] max-h-[85vh]'
          }`}
        >
          {/* Header Bar (#003366 NIC Blue) */}
          <div className="bg-[#003366] text-white px-4 py-3 rounded-t-lg flex items-center justify-between border-b border-blue-900 select-none">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded bg-white/10 text-amber-300 border border-white/20">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                  AI Metrology Assistant
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-200 border border-amber-400/30 font-mono">
                    R-76 KB
                  </span>
                </h3>
                <p className="text-[10px] text-blue-100">National Metrology Advisory Engine</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClear}
                title="Clear conversation"
                className="p-1 text-blue-200 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? 'Expand' : 'Minimize'}
                className="p-1 text-blue-200 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close Assistant"
                className="p-1 text-blue-200 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Mandatory Statutory Disclaimer Banner */}
              <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 text-[11px] text-amber-900 flex items-start gap-2 select-none">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-tight">
                  <span className="font-bold">Advisory Only:</span> Clause references are for guidance. Official compliance decisions remain strictly governed by the deterministic rule engine.
                </p>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50/70 text-xs">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'ai' && (
                      <div className="w-7 h-7 rounded-full bg-[#003366] text-amber-300 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-lg p-3 shadow-xs ${
                        msg.sender === 'user'
                          ? 'bg-[#003366] text-white rounded-tr-none'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                      }`}
                    >
                      <div className="whitespace-pre-line leading-relaxed text-[11.5px]">
                        {msg.text}
                      </div>

                      {/* Cited Clauses Badges */}
                      {msg.clauses && msg.clauses.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                          <span className="text-[9.5px] font-bold text-slate-500 uppercase flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-[#003366]" /> Ref:
                          </span>
                          {msg.clauses.map((clause, idx) => (
                            <span
                              key={idx}
                              className="text-[9.5px] font-mono font-medium px-1.5 py-0.5 rounded bg-blue-50 text-[#003366] border border-blue-200"
                            >
                              {clause}
                            </span>
                          ))}
                        </div>
                      )}

                      <div
                        className={`text-[9px] mt-1.5 text-right font-mono ${
                          msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>

                    {msg.sender === 'user' && (
                      <div className="w-7 h-7 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-2.5 items-center text-slate-500 text-xs py-2">
                    <div className="w-7 h-7 rounded-full bg-[#003366] text-amber-300 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-xs text-[11px] flex items-center gap-2">
                      <span className="animate-pulse">Consulting OIML R-76 Knowledge Base...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Pills */}
              <div className="px-3 py-1.5 bg-slate-100 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto text-[10.5px] select-none no-scrollbar">
                <span className="text-[10px] font-bold text-slate-500 uppercase shrink-0">Prompts:</span>
                {PROMPT_SUGGESTIONS.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(sug)}
                    className="shrink-0 bg-white hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-300 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              {/* Input Bar */}
              <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask about MPE, Table 6, Clause A.4.4.3, test rules..."
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSend();
                  }}
                  disabled={loading}
                  className="flex-1 bg-slate-50 border border-slate-300 rounded-md px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#003366] focus:bg-white focus:ring-1 focus:ring-[#003366]"
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={loading || !inputQuery.trim()}
                  className="bg-[#003366] hover:bg-[#002244] disabled:opacity-40 text-white p-2 rounded-md transition-colors cursor-pointer"
                  title="Send query"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
