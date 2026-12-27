import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Trash2, X } from 'lucide-react';
import {
  answerAquaBuddy,
  getSuggestedPrompts,
  type BuddyContext,
  type ChatMessage,
} from '../../services/aquaBuddyEngine';
import type { AppSection } from '../../types/v2';

const CHAT_HISTORY_KEY = 'vizag_aqua_buddy_history_v1';

interface AquaBuddyWidgetProps {
  context: BuddyContext;
  onNavigate: (section: AppSection) => void;
}

function renderSimpleBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-bold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

export const AquaBuddyWidget: React.FC<AquaBuddyWidgetProps> = ({ context, onNavigate }) => {
  const { lang } = context;
  const te = lang === 'te';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(-30);
      }
    } catch {
      // ignore corrupted history
    }
    return [];
  });
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Welcome greeting when opening empty chat
  useEffect(() => {
    if (open && messages.length === 0) {
      const welcome = answerAquaBuddy('hello', context);
      setMessages([welcome]);
    }
  }, [open, messages.length, context]);

  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages.slice(-30)));
      }
    } catch {
      // ignore quota error
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `USR-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    window.setTimeout(() => {
      const reply = answerAquaBuddy(trimmed, context);
      setMessages((prev) => [...prev, reply]);
      setTyping(false);
    }, 420);
  };

  const handleClear = () => {
    localStorage.removeItem(CHAT_HISTORY_KEY);
    setMessages([answerAquaBuddy('hello', context)]);
  };

  const prompts = getSuggestedPrompts(lang);

  return (
    <>
      {/* Compact 46px Liquid-Glass Icon-Only Launcher positioned cleanly above Floating Dock */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={te ? 'ఆక్వా బడ్డీ చాట్‌బాట్ తెరవండి' : 'Open Aqua Buddy chatbot'}
          title={te ? 'ఆక్వా బడ్డీ' : 'Aqua Buddy'}
          className="va-glow-pulse va-press fixed bottom-[94px] right-4 z-40 grid h-[46px] w-[46px] place-items-center overflow-hidden rounded-full border border-white/20 bg-black/65 p-0.5 text-white backdrop-blur-2xl hover:scale-105 hover:border-[#00F0FF]/60 lg:bottom-6 lg:right-6 cursor-pointer"
        >
          <img
            src={`${import.meta.env.BASE_URL}aqua-buddy.png`}
            alt="Aqua Buddy"
            className="h-[38px] w-[38px] rounded-full object-cover"
          />
        </button>
      )}

      {/* Obsidian Liquid-Glass Chat Drawer */}
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Aqua Buddy open-source chatbot"
          className="va-glass-strong va-sheet-enter fixed inset-x-3 bottom-[92px] z-50 flex h-[68vh] max-h-[560px] flex-col overflow-hidden rounded-[28px] border border-white/15 shadow-2xl sm:left-auto sm:right-6 sm:w-[380px] lg:bottom-6"
        >
          {/* Sleek Neutral Glass Header */}
          <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] bg-black/[0.03] px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={`${import.meta.env.BASE_URL}aqua-buddy.png`}
                  alt="Aqua Buddy"
                  className="va-float h-10 w-10 rounded-2xl border border-white/30 object-cover"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#071B35] bg-[#19C7D8]" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#101828] dark:text-[#f4f4f7]">
                  <span>Aqua Buddy</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#087CA7] dark:text-[#00F0FF]" />
                </div>
                <div className="text-[10px] text-[#667085] dark:text-[#9a9aa6]">
                  {te ? 'ఓపెన్-సోర్స్ · 100% ఆఫ్‌లైన్ · API కీ లేదు' : 'Open-source · Offline · Zero API keys'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear chat"
                className="rounded-xl p-2 text-[#667085] hover:bg-black/5 hover:text-[#101828] dark:text-[#a1a1aa] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Aqua Buddy"
                className="rounded-xl p-2 text-[#667085] hover:bg-black/5 hover:text-[#101828] dark:text-[#a1a1aa] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] space-y-2 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#071B35] text-white dark:bg-[#19C7D8] dark:text-[#071B35]'
                      : 'border border-[#087CA7]/15 bg-white/90 text-[#142D40] dark:border-white/10 dark:bg-white/10 dark:text-[#eef7fb]'
                  }`}
                >
                  <div className="whitespace-pre-line">{renderSimpleBold(m.text)}</div>
                  {m.actions && m.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.actions.map((act) => (
                        <button
                          key={act.labelEn}
                          type="button"
                          onClick={() => {
                            onNavigate(act.section);
                            setOpen(false);
                          }}
                          className="rounded-full bg-[#E7F8FA] px-2.5 py-1 text-[11px] font-bold text-[#087CA7] hover:bg-[#cff0f5] dark:bg-[#087CA7]/30 dark:text-[#7de6f0] cursor-pointer"
                        >
                          {te ? act.labelTe : act.labelEn} →
                        </button>
                      ))}
                    </div>
                  )}
                  {m.sourceLabel && (
                    <div className="text-[10px] opacity-65">{m.sourceLabel}</div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#087CA7]/15 bg-white/90 px-4 py-3 dark:border-white/10 dark:bg-white/10">
                  <span className="va-typing-dot h-2 w-2 rounded-full bg-[#087CA7] dark:bg-[#19C7D8]" />
                  <span className="va-typing-dot h-2 w-2 rounded-full bg-[#087CA7] [animation-delay:180ms] dark:bg-[#19C7D8]" />
                  <span className="va-typing-dot h-2 w-2 rounded-full bg-[#087CA7] [animation-delay:360ms] dark:bg-[#19C7D8]" />
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="va-scroll-hide flex gap-1.5 overflow-x-auto border-t border-[#087CA7]/10 px-3 py-2 dark:border-white/10">
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="shrink-0 rounded-full border border-[#087CA7]/20 bg-[#E7F8FA]/70 px-3 py-1 text-[11px] font-semibold text-[#087CA7] hover:bg-[#d2f1f7] dark:border-[#19C7D8]/25 dark:bg-white/5 dark:text-[#7de6f0] cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-black/[0.08] bg-black/[0.02] p-3 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={te ? 'ప్రశ్న అడగండి (ఉదా: క్యాన్ ధర, వర్షం)...' : 'Ask about prices, rain, RWH, leaks…'}
              className="min-h-[40px] flex-1 rounded-full border border-black/10 bg-white/80 px-4 text-xs text-[#101828] focus:border-[#087CA7] focus:outline-none dark:border-white/15 dark:bg-white/[0.06] dark:text-[#f4f4f7] dark:focus:border-[#00F0FF]"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="va-press grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#101828] text-white disabled:opacity-45 dark:bg-white dark:text-[#050507] cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
