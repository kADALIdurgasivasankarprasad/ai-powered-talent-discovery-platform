import { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles, Briefcase, Users, TrendingUp, ArrowUpRight } from 'lucide-react';
import { sendChatMessage } from '../services/api';

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm your AI Talent Discovery Assistant powered by **semantic search**. I can help you with:\n\n• **Search resumes**: \"Find candidates with Python experience\"\n• **Skill matching**: \"Who knows React and TypeScript?\"\n• **Experience search**: \"Show senior developers with 5+ years\"\n• **View all candidates**: \"Show all stored resumes\"\n• **Pipeline insights**: \"How many candidates do we have?\"\n\nAll uploaded resumes are stored and searchable. Try asking me anything!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [hoveredQuestion, setHoveredQuestion] = useState(null);
  const [inputFocused, setInputFocused] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setHeaderVisible(true);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const data = await sendChatMessage(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm sorry, I couldn't connect to the server. Please make sure the backend is running on http://localhost:5000"
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickQuestions = [
    { icon: Users, text: "Show all stored resumes", label: "View Database" },
    { icon: Sparkles, text: "Find candidates with Python", label: "Search Skills" },
    { icon: Briefcase, text: "Who has React experience?", label: "Match Talent" },
    { icon: TrendingUp, text: "Top skills in talent pool", label: "Analytics" }
  ];

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(to bottom, #fdfcfb 0%, #f7f4f0 100%)',
      position: 'relative'
    }}>
      {/* Grain texture overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.03\'/%3E%3C/svg%3E")',
        opacity: 0.5,
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Decorative elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        right: '-50px',
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(218, 165, 32, 0.08) 0%, transparent 70%)',
        filter: 'blur(40px)',
        animation: 'gentleFloat 12s ease-in-out infinite'
      }} />

      <div style={{
        position: 'absolute',
        bottom: '20%',
        left: '-80px',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(205, 127, 50, 0.06) 0%, transparent 70%)',
        filter: 'blur(50px)',
        animation: 'gentleFloat 15s ease-in-out infinite',
        animationDelay: '-7s'
      }} />

      <div style={{
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: '40px 24px',
        position: 'relative',
        zIndex: 1
      }}>
        {/* Sophisticated Header */}
        <div style={{
          marginBottom: '48px',
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(-30px)',
          transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '24px',
            flexWrap: 'wrap'
          }}>
            <div style={{ flex: '1', minWidth: '300px' }}>
              <h1 style={{
                fontFamily: '"Crimson Pro", "Crimson Text", Georgia, serif',
                fontSize: 'clamp(32px, 5vw, 56px)',
                fontWeight: 600,
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
                color: '#2a2419',
                marginBottom: '16px',
                background: 'linear-gradient(135deg, #2a2419 0%, #4a3f2f 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Intelligence<br/>
                <span style={{ fontStyle: 'italic' }}>Assistant</span>
              </h1>
              <p style={{
                fontFamily: '"DM Sans", "IBM Plex Sans", sans-serif',
                fontSize: '15px',
                color: '#756a5a',
                lineHeight: 1.6,
                maxWidth: '480px',
                marginBottom: '12px'
              }}>
                Powered by advanced semantic search and natural language understanding.
                Ask me anything about your talent pool, candidate insights, or hiring analytics.
              </p>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: '#9a8977',
                fontFamily: '"DM Sans", sans-serif',
                fontWeight: 500,
                letterSpacing: '0.02em'
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#cd7f32',
                  boxShadow: '0 0 12px rgba(205, 127, 50, 0.4)',
                  animation: 'smoothPulse 3s ease-in-out infinite'
                }} />
                LIVE & CONNECTED
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              {[
                { label: 'Semantic', value: 'Search' },
                { label: 'Vector', value: 'RAG' },
                { label: 'AI', value: 'Powered' }
              ].map((badge, i) => (
                <div key={i} style={{
                  padding: '8px 16px',
                  background: 'rgba(42, 36, 25, 0.04)',
                  border: '1px solid rgba(42, 36, 25, 0.08)',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontFamily: '"DM Sans", sans-serif',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#756a5a',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '2px',
                  transition: 'all 0.3s ease',
                  cursor: 'default',
                  animation: `fadeInUp 0.6s ease-out ${i * 0.1}s backwards`
                }}>
                  <span style={{ color: '#9a8977', fontSize: '10px' }}>{badge.label}</span>
                  <span style={{ color: '#cd7f32', fontWeight: 700 }}>{badge.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <div style={{
          background: '#ffffff',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.08), 0 8px 24px rgba(0, 0, 0, 0.04)',
          border: '1px solid rgba(42, 36, 25, 0.06)',
          minHeight: '600px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Messages Area */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '40px',
            background: 'linear-gradient(to bottom, #ffffff 0%, #fdfcfb 100%)'
          }}>
            {messages.map((message, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: '20px',
                  marginBottom: '32px',
                  flexDirection: message.role === 'user' ? 'row-reverse' : 'row',
                  alignItems: 'flex-start',
                  opacity: 0,
                  animation: `elegantSlideIn 0.6s ease-out ${index * 0.1}s forwards`
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: message.role === 'user' ? '12px' : '50%',
                  background: message.role === 'user'
                    ? 'linear-gradient(135deg, #2a2419 0%, #4a3f2f 100%)'
                    : 'linear-gradient(135deg, #daa520 0%, #cd7f32 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: message.role === 'user'
                    ? '0 8px 24px rgba(42, 36, 25, 0.2)'
                    : '0 8px 24px rgba(205, 127, 50, 0.25)',
                  transition: 'transform 0.3s ease',
                  transform: hoveredQuestion !== null ? 'scale(0.95)' : 'scale(1)'
                }}>
                  {message.role === 'user' ? (
                    <User size={22} color="#ffffff" />
                  ) : (
                    <Sparkles size={22} color="#ffffff" />
                  )}
                </div>
                <div style={{
                  maxWidth: '680px',
                  flex: 1
                }}>
                  <div style={{
                    fontFamily: message.role === 'user' ? '"DM Sans", sans-serif' : '"IBM Plex Sans", sans-serif',
                    fontSize: '15px',
                    lineHeight: 1.7,
                    color: message.role === 'user' ? '#ffffff' : '#2a2419',
                    background: message.role === 'user'
                      ? 'linear-gradient(135deg, #2a2419 0%, #3d3325 100%)'
                      : 'transparent',
                    padding: message.role === 'user' ? '20px 24px' : '0',
                    borderRadius: message.role === 'user' ? '20px 20px 4px 20px' : '0',
                    boxShadow: message.role === 'user' ? '0 8px 24px rgba(42, 36, 25, 0.15)' : 'none',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {message.content.split('**').map((part, i) => {
                      if (i % 2 === 0) {
                        return part.split('\n').map((line, j, arr) => (
                          <span key={`${i}-${j}`}>
                            {line}
                            {j < arr.length - 1 && <br />}
                          </span>
                        ));
                      }
                      return (
                        <strong key={i} style={{
                          fontWeight: 700,
                          color: message.role === 'user' ? '#daa520' : '#cd7f32'
                        }}>
                          {part}
                        </strong>
                      );
                    })}
                  </div>
                  {message.role === 'assistant' && index === messages.length - 1 && (
                    <div style={{
                      marginTop: '12px',
                      fontSize: '12px',
                      color: '#9a8977',
                      fontFamily: '"DM Sans", sans-serif',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: 0,
                      animation: 'fadeIn 0.4s ease-out 0.3s forwards'
                    }}>
                      <span style={{
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        background: '#cd7f32'
                      }} />
                      Powered by Llama 3.2
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div style={{
                display: 'flex',
                gap: '20px',
                marginBottom: '32px',
                alignItems: 'flex-start',
                animation: 'elegantSlideIn 0.4s ease-out forwards'
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #daa520 0%, #cd7f32 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(205, 127, 50, 0.25)'
                }}>
                  <Sparkles size={22} color="#ffffff" />
                </div>
                <div style={{
                  padding: '20px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#cd7f32',
                      animation: `gentleBounce 1.4s infinite ease-in-out`,
                      animationDelay: `${i * 0.2}s`
                    }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length === 1 && (
            <div style={{
              padding: '24px 40px',
              borderTop: '1px solid rgba(42, 36, 25, 0.06)',
              background: '#fdfcfb'
            }}>
              <p style={{
                fontSize: '13px',
                fontFamily: '"DM Sans", sans-serif',
                color: '#756a5a',
                marginBottom: '16px',
                fontWeight: 500,
                letterSpacing: '0.02em'
              }}>
                Try asking:
              </p>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px'
              }}>
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickQuestion(q.text)}
                    onMouseEnter={() => setHoveredQuestion(i)}
                    onMouseLeave={() => setHoveredQuestion(null)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '16px 20px',
                      border: '1px solid rgba(42, 36, 25, 0.08)',
                      borderRadius: '12px',
                      background: hoveredQuestion === i ? '#2a2419' : '#ffffff',
                      fontSize: '13px',
                      fontWeight: 500,
                      fontFamily: '"DM Sans", sans-serif',
                      color: hoveredQuestion === i ? '#ffffff' : '#2a2419',
                      cursor: 'pointer',
                      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                      transform: hoveredQuestion === i ? 'translateY(-2px)' : 'none',
                      boxShadow: hoveredQuestion === i
                        ? '0 12px 32px rgba(42, 36, 25, 0.15)'
                        : '0 2px 8px rgba(0, 0, 0, 0.02)',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <q.icon size={18} style={{
                      color: hoveredQuestion === i ? '#daa520' : '#cd7f32',
                      transition: 'color 0.4s ease'
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>{q.label}</div>
                      <div style={{
                        fontSize: '11px',
                        opacity: 0.7,
                        marginTop: '2px'
                      }}>
                        {q.text.substring(0, 30)}...
                      </div>
                    </div>
                    <ArrowUpRight size={16} style={{
                      opacity: hoveredQuestion === i ? 1 : 0,
                      transform: hoveredQuestion === i ? 'translate(0, 0)' : 'translate(-8px, 8px)',
                      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                    }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <form onSubmit={handleSubmit} style={{
            padding: '24px 40px',
            borderTop: '1px solid rgba(42, 36, 25, 0.06)',
            background: '#ffffff'
          }}>
            <div style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'stretch'
            }}>
              <div style={{
                flex: 1,
                position: 'relative'
              }}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  placeholder="Ask about candidates, skills, analytics..."
                  style={{
                    width: '100%',
                    padding: '20px 24px',
                    border: `2px solid ${inputFocused ? '#cd7f32' : 'rgba(42, 36, 25, 0.08)'}`,
                    borderRadius: '16px',
                    fontSize: '15px',
                    fontFamily: '"IBM Plex Sans", sans-serif',
                    outline: 'none',
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    background: inputFocused ? '#ffffff' : '#fdfcfb',
                    color: '#2a2419',
                    boxShadow: inputFocused
                      ? '0 8px 32px rgba(205, 127, 50, 0.12), 0 0 0 4px rgba(205, 127, 50, 0.08)'
                      : 'none'
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                style={{
                  padding: '20px 32px',
                  borderRadius: '16px',
                  border: 'none',
                  background: (input.trim() && !isTyping)
                    ? 'linear-gradient(135deg, #2a2419 0%, #3d3325 100%)'
                    : 'rgba(42, 36, 25, 0.08)',
                  color: '#ffffff',
                  fontSize: '15px',
                  fontWeight: 600,
                  fontFamily: '"DM Sans", sans-serif',
                  cursor: (input.trim() && !isTyping) ? 'pointer' : 'not-allowed',
                  transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: (input.trim() && !isTyping)
                    ? '0 12px 32px rgba(42, 36, 25, 0.2)'
                    : 'none',
                  transform: (input.trim() && !isTyping && hoveredQuestion === null) ? 'scale(1)' : 'scale(0.98)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  if (input.trim() && !isTyping) {
                    e.target.style.transform = 'scale(1.02) translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1)';
                }}
              >
                <Send size={20} />
                Send
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes gentleBounce {
          0%, 80%, 100% {
            transform: scale(0.8);
            opacity: 0.4;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes gentleFloat {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          33% {
            transform: translate(30px, -20px) rotate(5deg);
          }
          66% {
            transform: translate(-20px, 20px) rotate(-3deg);
          }
        }

        @keyframes elegantSlideIn {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes smoothPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
