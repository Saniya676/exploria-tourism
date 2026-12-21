import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, ArrowUpRight, Star } from 'lucide-react';
import { chatService } from '../../services/api';
import { useUI } from '../../context/UIContext';
import { formatINR } from '../../utils/currency';

const QUICK_REPLIES = [
  'Best adventure in Goa?',
  'Weekend trip under ₹15k',
  'What should I pack?',
];

export default function ChatWidget() {
  const { registerOverlay, hasOverlayOpen } = useUI();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi! Ask me for trip ideas, budget weekend escapes, packing tips, or help finding a local guide.',
      packages: [],
      suggestedActions: QUICK_REPLIES,
    },
  ]);

  const messagesEndRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Hide mobile bottom nav while chat drawer is open
  useEffect(() => {
    if (!isOpen) return;
    return registerOverlay();
  }, [isOpen, registerOverlay]);

  // Escape closes chat and restores focus to trigger button
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setTimeout(() => triggerRef.current?.focus(), 20);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  async function handleSend(customText) {
    const textToSend = (customText ?? inputMessage).trim();
    if (!textToSend || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text: textToSend }]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await chatService.sendMessage(textToSend);
      if (res.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'bot',
            text: res.data.reply,
            packages: res.data.packages || [],
            suggestedActions: res.data.suggestedActions || [],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Sorry, I couldn’t connect right now. Please try again in a moment.',
          packages: [],
          suggestedActions: ['Check Weather', 'Explore Packages'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleActionClick(action) {
    if (action === 'Check Weather') {
      navigate('/weather');
      setIsOpen(false);
    } else if (action === 'Match a Guide') {
      navigate('/guides');
      setIsOpen(false);
    } else if (action === 'Explore Packages') {
      navigate('/packages');
      setIsOpen(false);
    } else {
      handleSend(action);
    }
  }

  return (
    <div className="no-print fixed bottom-[76px] lg:bottom-5 right-4 lg:right-5 z-50">
      <AnimatePresence>
        {!isOpen && !hasOverlayOpen && (
          <motion.button
            ref={triggerRef}
            key="chat-trigger"
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open travel help chat"
            className="min-h-[48px] min-w-[48px] flex items-center gap-2.5 bg-pine hover:bg-pine-soft text-sand px-4 py-3 rounded-full shadow-elevated border border-sand/15 transition-colors"
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-terracotta border-2 border-pine" />
            </div>
            <span className="hidden sm:inline text-xs font-semibold tracking-wide">
              Ask Exploria
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-drawer"
            role="dialog"
            aria-label="Exploria travel assistant"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[78vh] glass-drawer border border-hairline rounded-[24px] shadow-elevated flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-pine text-sand px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sand/15 flex items-center justify-center text-terracotta">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-semibold leading-tight">Travel Help</h3>
                  <p className="text-[11px] text-sand/75 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Press Esc anytime to close
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setTimeout(() => triggerRef.current?.focus(), 20);
                }}
                aria-label="Close chat"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-sand/80 hover:text-white hover:bg-sand/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} gap-2`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 text-[13px] leading-relaxed whitespace-pre-line ${
                      msg.sender === 'user'
                        ? 'bg-pine text-sand rounded-2xl rounded-br-sm'
                        : 'bg-white text-ink border border-hairline rounded-2xl rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Clickable Package Mini-Cards */}
                  {msg.packages && msg.packages.length > 0 && (
                    <div className="w-full space-y-2 max-w-[92%]">
                      {msg.packages.map((pkg) => (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            navigate(`/packages/${pkg.id}`);
                            setIsOpen(false);
                          }}
                          className="w-full text-left bg-white hover:bg-sage/50 border border-hairline rounded-2xl p-2.5 flex items-center gap-3 transition group"
                        >
                          <img
                            src={pkg.cover_image}
                            alt={pkg.title}
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-ink truncate group-hover:text-pine">
                              {pkg.title}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-stone-muted mt-0.5">
                              <span>{pkg.destination_name}</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5 text-ink font-medium">
                                <Star className="w-3 h-3 fill-terracotta text-terracotta" />
                                {Number(pkg.rating || 4.8).toFixed(1)}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-pine mt-0.5">
                              {formatINR(pkg.price)} <span className="font-normal text-stone-muted">/ {pkg.duration_days}D</span>
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-stone-muted group-hover:text-terracotta shrink-0 mr-1" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Reply Chips */}
                  {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[95%]">
                      {msg.suggestedActions.map((act, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleActionClick(act)}
                          className="min-h-[34px] text-xs font-medium bg-sage hover:bg-pine text-pine hover:text-sand px-3.5 py-1.5 rounded-full transition"
                        >
                          {act}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {loading && (
                <div className="inline-flex items-center gap-1.5 bg-white border border-hairline px-4 py-3 rounded-2xl rounded-bl-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-pine/60 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-pine/60 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-pine/60 animate-bounce" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white border-t border-hairline flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about trips, weather, packing…"
                aria-label="Type your travel question"
                className="flex-1 min-h-[44px] bg-sand border border-hairline text-ink placeholder:text-stone-muted text-xs rounded-full px-4 py-2.5 focus:outline-none focus:border-pine"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                aria-label="Send message"
                className="min-w-[44px] min-h-[44px] rounded-full bg-terracotta hover:bg-terracotta-hover disabled:opacity-45 text-white flex items-center justify-center transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
