import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { financialApi } from '../../services/api';
import { FinancialAdvisoryResponse } from '../../types/api';

interface AIAdvisorChatProps {
  financialContext: FinancialAdvisoryResponse;
  onTranscriptChange?: (transcript: Array<{ prompt: string; response: string }>) => void;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
}

function extractAssistantMessage(payload: unknown): string {
  if (typeof payload === 'string') {
    return payload;
  }

  if (payload && typeof payload === 'object') {
    const data = payload as { answer?: unknown; response?: unknown };

    if (typeof data.answer === 'string') {
      return data.answer;
    }

    if (typeof data.response === 'string') {
      return data.response;
    }
  }

  return 'Sorry, I am unable to answer right now.';
}

const suggestedQuestions = [
  'Can I buy a car?',
  'How can I improve savings?',
  'Should I invest more?',
  'Am I financially healthy?',
  'Can I retire early?',
];

export function AIAdvisorChat({ financialContext, onTranscriptChange }: AIAdvisorChatProps) {
  const { isDark } = useTheme();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messageId = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    const transcript: Array<{ prompt: string; response: string }> = [];

    for (let index = 0; index < messages.length; index += 2) {
      const userMessage = messages[index];
      const assistantMessage = messages[index + 1];

      if (userMessage?.role === 'user' && assistantMessage?.role === 'assistant') {
        transcript.push({
          prompt: userMessage.content,
          response: assistantMessage.content,
        });
      }
    }

    onTranscriptChange?.(transcript);
  }, [messages, onTranscriptChange]);

  const sendQuestion = async (text: string) => {
    const trimmedQuestion = text.trim();
    if (!trimmedQuestion || isSending) return;

    setMessages(current => [
      ...current,
      { id: ++messageId.current, role: 'user', content: trimmedQuestion },
    ]);
    setQuestion('');
    setError(null);
    setIsSending(true);

    try {
      const response = await financialApi.chat({
        question: trimmedQuestion,
        financial_context: financialContext,
      });
      setMessages(current => [
        ...current,
        { id: ++messageId.current, role: 'assistant', content: extractAssistantMessage(response.response) },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get a response. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendQuestion(question);
  };

  return (
    <div
      className="card border-0 shadow-sm"
      style={{
        backgroundColor: isDark ? '#111827' : '#ffffff',
        borderRadius: '24px',
        border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
      }}
    >
      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-3 mb-4">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: '52px',
              height: '52px',
              flexShrink: 0,
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))',
            }}
          >
            <Bot size={25} style={{ color: 'rgb(59, 130, 246)' }} />
          </div>
          <div>
            <p
              className="mb-1 small text-uppercase"
              style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}
            >
              AI Advisor Chat
            </p>
            <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              Ask about your financial plan
            </h5>
          </div>
        </div>

        {messages.length === 0 && (
          <div className="mb-4">
            <p style={{ color: isDark ? '#cbd5e1' : '#475569' }}>
              Ask a follow-up question using the financial analysis above.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {suggestedQuestions.map(suggestion => (
                <button
                  key={suggestion}
                  type="button"
                  className="btn btn-sm rounded-pill"
                  disabled={isSending}
                  onClick={() => void sendQuestion(suggestion)}
                  style={{
                    color: isDark ? '#bfdbfe' : '#1d4ed8',
                    backgroundColor: isDark ? 'rgba(59, 130, 246, 0.12)' : '#eff6ff',
                    border: `1px solid ${isDark ? '#1e40af' : '#bfdbfe'}`,
                    padding: '8px 14px',
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div
            className="rounded-4 p-3 mb-3"
            style={{
              maxHeight: '420px',
              overflowY: 'auto',
              backgroundColor: isDark ? '#0f172a' : '#f8fafc',
              border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
            }}
          >
            {messages.map(message => {
              const isUser = message.role === 'user';
              return (
                <div
                  key={message.id}
                  className={`d-flex gap-2 mb-3 ${isUser ? 'justify-content-end' : 'justify-content-start'}`}
                >
                  {!isUser && <Bot size={20} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '8px' }} />}
                  <div
                    className="rounded-4 px-3 py-2"
                    style={{
                      maxWidth: '82%',
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.65,
                      color: isUser ? '#ffffff' : isDark ? '#e2e8f0' : '#1e293b',
                      background: isUser
                        ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
                        : isDark ? '#1e293b' : '#ffffff',
                      border: isUser ? 'none' : `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                    }}
                  >
                    {message.content}
                  </div>
                  {isUser && <User size={20} style={{ color: '#8b5cf6', flexShrink: 0, marginTop: '8px' }} />}
                </div>
              );
            })}

            {isSending && (
              <div className="d-flex align-items-center gap-2" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                <Bot size={20} style={{ color: '#3b82f6' }} />
                <Loader2 size={18} className="spin" />
                <span>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex gap-2">
          <input
            type="text"
            className="form-control rounded-pill"
            value={question}
            disabled={isSending}
            onChange={event => setQuestion(event.target.value)}
            placeholder="Ask a question about your finances..."
            aria-label="Financial question"
            style={{
              padding: '12px 18px',
              color: isDark ? '#f8fafc' : '#111827',
              backgroundColor: isDark ? '#0f172a' : '#f8fafc',
              borderColor: isDark ? '#334155' : '#dbeafe',
            }}
          />
          <button
            type="submit"
            className="btn rounded-circle d-flex align-items-center justify-content-center"
            disabled={isSending || !question.trim()}
            aria-label="Send question"
            style={{
              width: '48px',
              height: '48px',
              flexShrink: 0,
              color: '#ffffff',
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            }}
          >
            {isSending ? <Loader2 size={20} className="spin" /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
}
