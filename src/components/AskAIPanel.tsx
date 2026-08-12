import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Send, Bot, User, Code, FileText, CornerDownLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { WikiData, ChatMessage } from '../types';

interface AskAIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  wiki: WikiData | null;
  initialQuestion?: string;
}

export const AskAIPanel: React.FC<AskAIPanelProps> = ({
  isOpen,
  onClose,
  wiki,
  initialQuestion,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialQuestion && isOpen) {
      handleSend(initialQuestion);
    }
  }, [initialQuestion, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (questionText?: string) => {
    const textToSend = questionText || inputVal;
    if (!textToSend.trim() || isSending || !wiki) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setInputVal('');
    setIsSending(true);

    try {
      const res = await fetch('/api/wiki/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend.trim(),
          owner: wiki.repo.owner,
          repo: wiki.repo.repo,
          wikiContext: {
            tldr: wiki.summary.tldr,
            architectureType: wiki.summary.architectureType,
          },
          history: messages,
        }),
      });

      const data = await res.json();
      if (data.answer) {
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        throw new Error('No answer returned from AI assistant');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${err.message || 'Failed to query AI assistant'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const sampleQuestions = [
    `How is the project structure organized in ${wiki?.metadata.repo}?`,
    `What are the core dependencies and frameworks used?`,
    `Where are the main entry points and configuration files?`,
    `How do I run tests and build the application?`,
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end transition-opacity">
      <div className="w-full max-w-lg bg-[#111418] text-slate-200 h-full flex flex-col shadow-2xl border-l border-[#23282E]">
        {/* Header */}
        <div className="p-4 border-b border-[#23282E] flex items-center justify-between bg-[#0A0B0D]">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-blue-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Ask CodeWiki AI</h3>
              <p className="text-[11px] text-slate-400">
                Query {wiki?.metadata.fullName || 'codebase'} context
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded bg-[#1A1D23] hover:bg-[#23282E] text-slate-300 border border-[#23282E] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0D1014]">
          {messages.length === 0 ? (
            <div className="space-y-6 py-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-white">
                  Ask CodeWiki AI Anything
                </h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Ask technical questions about directory layout, core functions, data flow, or setup steps.
                </p>
              </div>

              {/* Sample Questions */}
              <div className="space-y-2 text-left pt-2">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-1">
                  Suggested Prompts:
                </p>
                {sampleQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="w-full text-left p-2.5 rounded bg-[#16191D] hover:bg-[#1A1D23] border border-[#23282E] text-xs text-slate-300 hover:text-blue-400 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] p-3.5 rounded text-xs space-y-1 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white font-medium'
                      : 'bg-[#16191D] text-slate-200 border border-[#23282E]'
                  }`}
                >
                  <div className="prose prose-invert prose-xs max-w-none prose-p:leading-relaxed">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  <div className="text-[10px] text-slate-400 text-right pt-1 opacity-75">
                    {msg.timestamp}
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded bg-[#1A1D23] border border-[#23282E] text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <div className="p-3 border-t border-[#23282E] bg-[#0A0B0D]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask about this codebase..."
              disabled={isSending}
              className="flex-1 px-3 py-2 text-xs bg-[#1A1D23] text-slate-100 placeholder-slate-500 rounded border border-[#23282E] focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={isSending || !inputVal.trim()}
              className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
