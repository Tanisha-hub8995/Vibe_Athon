import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, Plus, Trash2, MessageSquare, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '@/services/api';

const suggestedPrompts = [
  "Find authentic Bengali biryani near me",
  "Create a 2-day Kolkata food trail",
  "Show cheap hotels near Park Street",
  "What famous foods should I try in Kolkata?",
  "Hidden food gems near Victoria Memorial",
  "Best street food in Kolkata",
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

const AIChat = () => {
  const { isAuthenticated } = useAuthStore();
  const { lat, lng, city } = useLocationStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatId, setChatId] = useState<number | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prompt = searchParams.get('prompt');
    if (prompt) {
      setInput(prompt);
    }
    if (isAuthenticated) fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/chat/history');
      setHistory(res.data);
    } catch {}
  };

  const loadChat = async (id: number) => {
    try {
      const res = await api.get(`/chat/${id}`);
      setChatId(id);
      setMessages(res.data.messages || []);
      setShowHistory(false);
    } catch {}
  };

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const userMessage: Message = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await api.post('/chat/', {
        message: msg,
        chat_id: chatId,
        lat: lat || 22.5726,
        lng: lng || 88.3639,
        city: city || 'Kolkata',
      });

      setChatId(res.data.chat_id);
      const aiMessage: Message = { role: 'assistant', content: res.data.response };
      setMessages(prev => [...prev, aiMessage]);
      fetchHistory();
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const newChat = () => {
    setChatId(null);
    setMessages([]);
    setShowHistory(false);
  };

  const deleteChat = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/chat/${id}`);
      setHistory(prev => prev.filter(c => c.id !== id));
      if (chatId === id) newChat();
    } catch {}
  };

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex">
      {/* Sidebar (desktop) */}
      <div className="hidden md:flex w-72 flex-col border-r" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
        <div className="p-4">
          <button onClick={newChat} className="w-full btn-primary flex items-center justify-center gap-2 !py-2.5 !text-sm">
            <Plus className="w-4 h-4" /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {history.map(chat => (
            <div
              key={chat.id}
              onClick={() => loadChat(chat.id)}
              className={`flex items-center gap-2 p-2.5 rounded-lg cursor-pointer text-sm transition-colors group ${chatId === chat.id ? 'bg-brand-orange/10 text-brand-orange' : 'hover:bg-[var(--glass-hover)]'}`}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 truncate">{chat.title}</span>
              <button onClick={(e) => deleteChat(chat.id, e)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <button onClick={() => setShowHistory(!showHistory)} className="p-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
            <MessageSquare className="w-4 h-4" />
          </button>
          <h2 className="font-semibold text-sm flex-1">AI Assistant</h2>
          <button onClick={newChat} className="p-2 rounded-lg" style={{ background: 'var(--glass-bg)' }}>
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-16 h-16 rounded-2xl gradient-bg-primary flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">FoodTrail AI Assistant</h2>
              <p className="text-sm mb-8 max-w-md" style={{ color: 'var(--text-secondary)' }}>
                Ask me about food spots, hotels, tourist places, or let me create a food trail itinerary for you!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl w-full">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="text-left p-3 rounded-xl text-sm transition-colors hover:border-brand-orange/40"
                    style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'gradient-bg-primary text-white rounded-br-md'
                    : 'glass-panel rounded-bl-md'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </motion.div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="glass-panel p-4 rounded-2xl rounded-bl-md">
                <div className="flex gap-1">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 md:p-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
          <div className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about food, hotels, or places..."
              className="glass-input !rounded-2xl flex-1"
              disabled={isTyping}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isTyping}
              className="w-12 h-12 rounded-2xl gradient-bg-primary flex items-center justify-center text-white disabled:opacity-50 transition-opacity"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="fixed inset-0 z-50 md:hidden flex"
          >
            <div className="w-72 flex flex-col" style={{ background: 'var(--bg-secondary)' }}>
              <div className="p-4 flex items-center justify-between border-b" style={{ borderColor: 'var(--border-color)' }}>
                <h3 className="font-bold">Chat History</h3>
                <button onClick={() => setShowHistory(false)}><ArrowLeft className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {history.map(chat => (
                  <div key={chat.id} onClick={() => loadChat(chat.id)} className="flex items-center gap-2 p-2.5 rounded-lg cursor-pointer text-sm hover:bg-[var(--glass-hover)]">
                    <MessageSquare className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-secondary)' }} />
                    <span className="truncate">{chat.title}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-black/50" onClick={() => setShowHistory(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIChat;
