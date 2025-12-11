import React, { useRef, useEffect, useState } from 'react';
import type { ChatMessage } from '../../types';
import './MessageList.css';

interface MessageListProps {
  messages: ChatMessage[];
  onBack: () => void;
  loading?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  onBack,
  loading = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  
  const ITEM_HEIGHT = 150; // Approximate height of each message
  const BUFFER = 5; // Number of items to render outside viewport

  // Virtual scrolling handler
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const viewportHeight = container.clientHeight;

      const start = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - BUFFER);
      const end = Math.min(
        messages.length,
        Math.ceil((scrollTop + viewportHeight) / ITEM_HEIGHT) + BUFFER
      );

      setVisibleRange({ start, end });
    };

    container.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial calculation

    return () => container.removeEventListener('scroll', handleScroll);
  }, [messages.length]);

  const formatTime = (date: Date): string => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatTokens = (tokens: number): string => {
    return tokens.toLocaleString();
  };

  const getScoreClass = (score?: number): string => {
    if (!score) return '';
    if (score >= 0.8) return 'score-high';
    if (score >= 0.6) return 'score-medium';
    return 'score-low';
  };

  const getScoreLabel = (score?: number): string => {
    if (!score) return 'N/A';
    return (score * 100).toFixed(0) + '%';
  };

  if (loading) {
    return (
      <div className="message-list">
        <div className="message-list-header">
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
          <h3>Messages</h3>
        </div>
        <div className="message-list-loading">Loading messages...</div>
      </div>
    );
  }

  const totalHeight = messages.length * ITEM_HEIGHT;
  const visibleMessages = messages.slice(visibleRange.start, visibleRange.end);
  const offsetY = visibleRange.start * ITEM_HEIGHT;

  return (
    <div className="message-list">
      <div className="message-list-header">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>
        <div>
          <h3>Messages</h3>
          <p className="message-count">{messages.length} message{messages.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="message-list-container" ref={containerRef}>
        {messages.length === 0 ? (
          <div className="message-list-empty">
            No messages found in this session
          </div>
        ) : (
          <div style={{ height: totalHeight, position: 'relative' }}>
            <div style={{ transform: `translateY(${offsetY}px)` }}>
              {visibleMessages.map((message) => {
                const hasIssues = message.hasViolation || (message.llmJudgeScore && message.llmJudgeScore < 0.6);

                return (
                  <div
                    key={message.id}
                    className={`message-item ${message.role} ${hasIssues ? 'has-issues' : ''}`}
                  >
                    <div className="message-header">
                      <div className="message-role-badge">
                        {message.role === 'user' ? '👤 User' : '🤖 Assistant'}
                      </div>
                      <div className="message-time">{formatTime(message.timestamp)}</div>
                    </div>

                    <div className="message-content">
                      {message.content}
                    </div>

                    <div className="message-metadata">
                      <div className="metadata-item">
                        <span className="metadata-label">Tokens:</span>
                        <span className="metadata-value">{formatTokens(message.tokenCount)}</span>
                      </div>

                      {message.llmJudgeScore !== undefined && (
                        <div className="metadata-item">
                          <span className="metadata-label">Score:</span>
                          <span className={`metadata-value score-badge ${getScoreClass(message.llmJudgeScore)}`}>
                            {getScoreLabel(message.llmJudgeScore)}
                          </span>
                        </div>
                      )}

                      {message.hasViolation && (
                        <div className="metadata-item">
                          <span className="violation-badge">⚠️ Violation</span>
                        </div>
                      )}
                    </div>

                    {hasIssues && (
                      <div className="message-issues">
                        {message.hasViolation && (
                          <div className="issue-tag violation">Guardrail Violation</div>
                        )}
                        {message.llmJudgeScore && message.llmJudgeScore < 0.6 && (
                          <div className="issue-tag low-score">Low Quality Score</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
