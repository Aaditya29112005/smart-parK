import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';

interface Message {
  id: string;
  type: 'bot' | 'user';
  text: string;
  timestamp: Date;
}

const INITIAL_MESSAGE: Message = {
  id: '1',
  type: 'bot',
  text: "Hi! I'm your Smart Park assistant. Ask me about parking rates, booking steps, Scan & Park, or finding your parked vehicle.",
  timestamp: new Date(),
};

const QUICK_PROMPTS = [
  'What are the rates?',
  'How do I park?',
  'Find my car',
  'Scan & Park',
];

const KNOWLEDGE_BASE = {
  default: "I can help with parking rates, booking a spot, Scan & Park, or checking your parking history.",
  rates: "Standard rates are ₹40/hr for cars and ₹20/hr for bikes. Monthly and rental passes offer up to 25% savings.",
  park: "Open Find Parking to pick a location on the map, choose your vehicle and slot, or tap Scan & Park on the Home screen.",
  history: "All past and upcoming sessions are available in the History tab.",
  lost: "Open your active session from the Home banner to view your slot number and launch the AR Car Finder.",
  scan: "Scan & Park reads your vehicle plate or QR gate code so you can enter and park in seconds.",
};

// Routes where bottom action bars or VoiceAssistant occupy the bottom-right corner
const HIDDEN_ROUTES = ['/find-parking', '/slots', '/parking', '/bill', '/smart-scan'];

export function AIChatbot() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (HIDDEN_ROUTES.some((route) => location.pathname.startsWith(route))) {
    return null;
  }

  const sendText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let botResponse = KNOWLEDGE_BASE.default;
      const lowerInput = trimmed.toLowerCase();

      if (lowerInput.includes('price') || lowerInput.includes('rate') || lowerInput.includes('cost')) {
        botResponse = KNOWLEDGE_BASE.rates;
      } else if (lowerInput.includes('park') || lowerInput.includes('book')) {
        botResponse = KNOWLEDGE_BASE.park;
      } else if (lowerInput.includes('history') || lowerInput.includes('past')) {
        botResponse = KNOWLEDGE_BASE.history;
      } else if (lowerInput.includes('find') || lowerInput.includes('lost') || lowerInput.includes('where') || lowerInput.includes('car')) {
        botResponse = KNOWLEDGE_BASE.lost;
      } else if (lowerInput.includes('scan') || lowerInput.includes('camera')) {
        botResponse = KNOWLEDGE_BASE.scan;
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        text: botResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    sendText(inputValue);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-36 md:bottom-24 right-4 z-50 w-[350px] max-w-[calc(100vw-2rem)] shadow-2xl"
          >
            <Card className="overflow-hidden border-border flex flex-col h-[460px] bg-card shadow-2xl">
              {/* Header */}
              <div className="px-4 py-3.5 bg-primary text-primary-foreground flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-white/15 rounded-xl">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-tight">Parking Assistant</h3>
                    <p className="text-[11px] text-primary-foreground/80 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                      Ready to help
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close parking assistant"
                  className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground h-9 w-9"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3.5">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          msg.type === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        {msg.type === 'user' ? (
                          <User className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </div>
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed max-w-[80%] ${
                          msg.type === 'user'
                            ? 'bg-primary text-primary-foreground rounded-tr-sm'
                            : 'bg-muted text-foreground rounded-tl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-muted text-foreground flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                      <div className="bg-muted px-3.5 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 bg-foreground/40 rounded-full animate-bounce" />
                      </div>
                    </div>
                  )}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              {/* Quick Suggestion Chips */}
              <div className="px-3 py-2 border-t border-border/60 bg-muted/30 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendText(prompt)}
                    className="px-2.5 py-1 rounded-full bg-card border border-border text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary whitespace-nowrap transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-border bg-card">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask a question..."
                    aria-label="Message parking assistant"
                    className="flex-1 h-10"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label="Send message"
                    disabled={!inputValue.trim() || isTyping}
                    className="h-10 w-10 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={isOpen ? 'Close parking assistant' : 'Open parking assistant'}
        aria-expanded={isOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 md:bottom-6 right-4 z-40 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </motion.button>
    </>
  );
}
