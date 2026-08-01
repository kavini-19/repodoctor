import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  MessageSquare, Send, Loader2, Sparkles, User, Bot,
  ArrowRight, Trash2, Copy, Check,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api, apiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { copyToClipboard, timeAgo } from "../services/utils";

const SUGGESTED_QUESTIONS = [
  "Explain this repository.",
  "What should I fix first?",
  "How can I improve my project?",
  "Explain the folder structure.",
  "Suggest a better architecture.",
  "How can I make this project production-ready?",
];

export default function Chat() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [analyses, setAnalyses] = useState([]);
  const [selectedId, setSelectedId] = useState(params.get("analysis") || "");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(-1);
  const scrollRef = useRef(null);

  // Load analyses list
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/history?limit=100");
        setAnalyses(res.data.items || []);
        const initialId = params.get("analysis") || res.data.items?.[0]?.id;
        if (initialId) setSelectedId(initialId);
      } catch (e) {
        toast.error(apiError(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  // Load chat history when selection changes
  const loadMessages = useCallback(async () => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    try {
      const res = await api.get(`/api/chat/${selectedId}`);
      setMessages(res.data.messages || []);
    } catch (e) {
      toast.error(apiError(e));
    }
  }, [selectedId, toast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || !selectedId || sending) return;

    setInput("");
    const tempUser = {
      role: "user",
      content: message,
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, tempUser]);
    setSending(true);

    try {
      const res = await api.post("/api/chat", {
        analysis_id: selectedId,
        message,
      });
      setMessages((m) => [
        ...m.slice(0, -1), // remove temp
        res.data.user_message,
        res.data.assistant_message,
      ]);
    } catch (e) {
      setMessages((m) => [
        ...m.slice(0, -1),
        {
          role: "assistant",
          content: `⚠️ Error: ${apiError(e)}`,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleCopy = (text, i) => {
    copyToClipboard(text);
    setCopied(i);
    setTimeout(() => setCopied(-1), 1500);
  };

  const selectedRepo = analyses.find((a) => a.id === selectedId);

  if (loading) {
    return (
      <div className="card p-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <div className="card p-10 text-center animate-fade-in">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center mx-auto mb-3">
          <MessageSquare className="w-7 h-7 text-brand-500" />
        </div>
        <h3 className="font-semibold mb-1">No analyses to chat about yet</h3>
        <p className="text-sm text-[var(--text-soft)] max-w-md mx-auto">
          Analyze a repository first, then come back to chat with AI about it.
        </p>
        <button onClick={() => navigate("/analyze")} className="btn-primary mt-4">
          <Sparkles className="w-4 h-4" /> Analyze a Repository
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6" /> AI Chat
          </h1>
          <p className="text-sm text-[var(--text-soft)] mt-0.5">
            Ask anything about your analyzed repositories.
          </p>
        </div>
        {/* Repo selector */}
        <select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            navigate(`/chat?analysis=${e.target.value}`, { replace: true });
          }}
          className="input max-w-xs"
        >
          {analyses.map((a) => (
            <option key={a.id} value={a.id}>
              {a.repo_full_name} ({a.health_score})
            </option>
          ))}
        </select>
      </div>

      {/* Chat card */}
      <div className="card flex-1 flex flex-col overflow-hidden">
        {/* Selected repo context */}
        {selectedRepo && (
          <div className="px-4 py-2.5 border-b bg-[var(--bg-soft)] flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <span className="text-[var(--text-soft)]">Chatting about</span>
            <span className="font-medium">{selectedRepo.repo_full_name}</span>
            <span className="ml-auto text-xs text-[var(--text-muted)]">
              Score: {selectedRepo.health_score}/100
            </span>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-semibold mb-1">Ask RepoDoctor AI</h3>
              <p className="text-sm text-[var(--text-soft)] mb-5">
                I have full context on this repository. Try one of these:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="card card-hover p-3 text-left text-sm group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>{q}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 animate-slide-up ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  m.role === "user"
                    ? "bg-brand-500 text-white"
                    : "gradient-bg text-white"
                }`}
              >
                {m.role === "user" ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>
              <div
                className={`group relative max-w-[85%] sm:max-w-[75%] ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-2.5 ${
                    m.role === "user"
                      ? "bg-brand-500 text-white"
                      : "bg-[var(--bg-soft)] text-[var(--text)]"
                  }`}
                >
                  {m.role === "user" ? (
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    <div className="markdown">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
                <div
                  className={`flex items-center gap-2 mt-1 text-xs text-[var(--text-muted)] ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <span>{timeAgo(m.created_at)}</span>
                  {m.role === "assistant" && (
                    <button
                      onClick={() => handleCopy(m.content, i)}
                      className="opacity-0 group-hover:opacity-100 transition hover:text-[var(--text)]"
                    >
                      {copied === i ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="rounded-2xl px-4 py-3 bg-[var(--bg-soft)]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span className="text-xs text-[var(--text-muted)] ml-2">Thinking…</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-3 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about this repository…"
              className="input"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="btn-primary"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
          <p className="text-xs text-[var(--text-muted)] mt-1.5 text-center">
            Powered by Google Gemini · AI responses may contain inaccuracies
          </p>
        </div>
      </div>
    </div>
  );
}
