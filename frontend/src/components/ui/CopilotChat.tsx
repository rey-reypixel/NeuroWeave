// frontend/src/components/ui/CopilotChat.tsx
import { useState, useRef, useEffect } from 'react';
import { useModelStore } from '../../store/useModelStore';
import { askCopilot } from '../../services/copilotService';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const STARTERS = [
  'Why do the attention weights in each row add up to 1?',
  'What does the causal mask stop the model from doing?',
  'Why divide the scores by √d?',
];

export function CopilotChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const heads = useModelStore((state) => state.heads);
  const activeHeadIndex = useModelStore((state) => state.activeHeadIndex);
  const currentAttention = heads ? heads[activeHeadIndex] : null;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const send = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || isTyping) return;
    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setInput('');
    setIsTyping(true);
    const response = await askCopilot(prompt, currentAttention);
    setMessages((prev) => [...prev, { role: 'ai', text: response.message }]);
    setIsTyping(false);
  };

  return (
    <section className="nw-card nw-card--flush nw-chat" aria-label="Socratic AI tutor">
      <div className="nw-card-header">
        <div>
          <h2 className="nw-eyebrow" style={{ color: 'var(--accent)' }}>Socratic AI tutor</h2>
          <p className="nw-text-muted" style={{ margin: '2px 0 0', fontSize: 12 }}>
            {currentAttention ? `Sees head ${activeHeadIndex + 1}'s tensors on your screen` : 'Run a sentence so it can see your tensors'}
          </p>
        </div>
        {messages.length > 0 && (
          <button className="nw-btn nw-btn--ghost nw-btn--sm" type="button" onClick={() => setMessages([])}>
            Clear
          </button>
        )}
      </div>

      <div ref={scrollRef} className="nw-chat-log" aria-live="polite">
        {messages.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
            <p className="nw-text-muted" style={{ margin: '0 0 4px', fontSize: 13 }}>Ask about the math on screen. Try:</p>
            {STARTERS.map((s) => (
              <button key={s} type="button" className="nw-chip" style={{ height: 'auto', padding: '8px 12px', borderRadius: 10, textAlign: 'left' }} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`nw-msg ${msg.role === 'user' ? 'nw-msg--user' : 'nw-msg--ai'}`}>
            {msg.text}
          </div>
        ))}

        {isTyping && (
          <div className="nw-typing" aria-label="Tutor is typing">
            <span /> <span /> <span />
          </div>
        )}
      </div>

      <form
        className="nw-chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          className="nw-input"
          type="text"
          placeholder="Ask a question…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Question for the tutor"
        />
        <button className="nw-btn nw-btn--primary" type="submit" disabled={isTyping || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
