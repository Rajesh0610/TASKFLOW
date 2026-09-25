import { useState, useRef, useEffect } from 'react';
import { Task, Employee, Department, ChatMessage } from '../types';
import { Bot, Send, Trash2, ArrowRight, Sparkles, MessageSquare } from 'lucide-react';

interface AIChatbotProps {
  tasks: Task[];
  employees: Employee[];
  departments: Department[];
}

export default function AIChatbot({ tasks, employees, departments }: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set default intro message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome-msg',
          sender: 'assistant',
          text: `Hello! I am your **TaskFlow AI Project Assistant**. I have complete context of our workspace database, including active team members, department divisions, and tasks status.
          
How can I assist you today? You can write custom queries or click one of the quick analysis parameters below.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const res = await fetch('/api/agents/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          tasks,
          employees,
          chatHistory: messages.slice(-5) // Send last 5 messages for simple memory context
        })
      });

      if (!res.ok) throw new Error('AI Assistant is currently offline. Please check your credentials.');
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'assistant',
        text: data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'assistant',
        text: `**Connection Error**: Unable to contact the AI model. Please verify your server status and API key configuration (GROK_API_KEY / GEMINI_API_KEY). Exception details: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const SUGGESTIONS = [
    "Which tasks are overdue?",
    "Who has the highest workload?",
    "What tasks should I finish today?",
    "Show blocked tasks.",
    "Which department has the most pending work?"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-auto min-h-[600px] lg:h-[calc(100vh-230px)] lg:min-h-[500px]" id="ai-project-assistant">
      
      {/* QUICK SUGGESTIONS DRAWER */}
      <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col gap-4">
        <div>
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider font-mono">Quick Analysis Parameters</h3>
          <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
            Click any hot-key to query the agent utilizing structural context.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {SUGGESTIONS.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              disabled={loading}
              className="p-3 bg-neutral-50 hover:bg-neutral-900 hover:text-white border border-neutral-200/60 rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between group cursor-pointer disabled:opacity-50"
              id={`quick-suggest-btn-${i}`}
            >
              <span className="leading-relaxed truncate flex-1 pr-2">{sug}</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all shrink-0" />
            </button>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-neutral-100 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500">
            <Bot className="w-4 h-4 text-neutral-400" />
            <span>Agent Capabilities</span>
          </div>
          <p className="text-[10px] text-neutral-400 leading-normal font-medium">
            Answers queries with exact mathematical rollup computations matching your tasks dataset.
          </p>
        </div>
      </div>

      {/* CHAT CHANNELS PANEL */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-neutral-200/80 shadow-xs flex flex-col overflow-hidden">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-800 tracking-tight flex items-center gap-1">
                <span>TaskFlow PM Assistant</span>
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-current" />
              </h3>
              <p className="text-[10px] font-mono text-neutral-400 font-bold">Powered by xAI Grok / Multi-Model Agent</p>
            </div>
          </div>

          <button
            onClick={clearChat}
            className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
            title="Reset Conversation"
            id="btn-clear-chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
                id={`chat-message-${msg.id}`}
              >
                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
                  isUser ? 'bg-indigo-600 text-white font-bold text-xs' : 'bg-neutral-100 text-neutral-700'
                }`}>
                  {isUser ? 'U' : <Bot className="w-4 h-4" />}
                </div>

                <div className="flex flex-col gap-1">
                  <div className={`p-4 rounded-2xl text-xs leading-relaxed font-medium ${
                    isUser 
                      ? 'bg-indigo-600 text-white rounded-tr-none border border-indigo-700/20 shadow-xs' 
                      : 'bg-neutral-50 border border-neutral-200/70 text-neutral-800 rounded-tl-none whitespace-pre-wrap'
                  }`}>
                    {/* Render basic custom bold markdown formatting manually */}
                    {msg.text.split('\n').map((line, i) => {
                      // Process bullet points
                      const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
                      const content = line.replace(/^[-*]\s+/, '');
                      
                      // Process bold text
                      const parts = content.split('**');
                      const renderedLine = parts.map((part, pIdx) => {
                        if (pIdx % 2 === 1) {
                          return (
                            <strong 
                              key={pIdx} 
                              className={`font-extrabold ${isUser ? 'text-white font-bold' : 'text-neutral-950 dark:text-neutral-50'}`}
                            >
                              {part}
                            </strong>
                          );
                        }
                        return part;
                      });

                      if (isBullet) {
                        return (
                          <li key={i} className={`ml-3 list-disc my-1 ${isUser ? 'text-indigo-100' : 'text-neutral-700'}`}>
                            {renderedLine}
                          </li>
                        );
                      }
                      return (
                        <p key={i} className={`mb-2 last:mb-0 ${isUser ? 'text-white' : 'text-neutral-800'}`}>
                          {renderedLine}
                        </p>
                      );
                    })}
                  </div>
                  <span className={`text-[9px] text-neutral-400 font-mono ${isUser ? 'text-right' : ''}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }} 
          className="px-6 py-4 border-t border-neutral-100 flex items-center gap-3 bg-neutral-50/20"
        >
          <input
            type="text"
            placeholder="Ask anything about our tasks, roadblocks, or team members workloads..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className="flex-1 px-4 py-2.5 border border-neutral-300 rounded-xl text-xs bg-white focus:outline-hidden focus:ring-1 focus:ring-neutral-800 focus:border-neutral-800 transition-all disabled:opacity-60"
            id="chat-input-field"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-2.5 bg-neutral-900 hover:bg-black text-white rounded-xl transition-all disabled:opacity-40 cursor-pointer"
            id="btn-send-message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
