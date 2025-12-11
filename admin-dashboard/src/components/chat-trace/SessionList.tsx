import React from 'react';
import type { ChatSession } from '../../types';
import './SessionList.css';

interface SessionListProps {
  sessions: ChatSession[];
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onBack: () => void;
  username?: string;
  loading?: boolean;
}

export const SessionList: React.FC<SessionListProps> = ({
  sessions,
  selectedSessionId,
  onSelectSession,
  onBack,
  username,
  loading = false,
}) => {
  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (startTime: Date, endTime?: Date): string => {
    const start = new Date(startTime).getTime();
    const end = endTime ? new Date(endTime).getTime() : Date.now();
    const durationMs = end - start;
    const minutes = Math.floor(durationMs / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const formatTokens = (tokens: number): string => {
    if (tokens >= 1000000) {
      return `${(tokens / 1000000).toFixed(1)}M`;
    }
    if (tokens >= 1000) {
      return `${(tokens / 1000).toFixed(1)}K`;
    }
    return tokens.toString();
  };

  if (loading) {
    return (
      <div className="session-list">
        <div className="session-list-header">
          <button className="back-button" onClick={onBack}>
            ← Back
          </button>
          <h3>Sessions</h3>
        </div>
        <div className="session-list-loading">Loading sessions...</div>
      </div>
    );
  }

  return (
    <div className="session-list">
      <div className="session-list-header">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>
        <div>
          <h3>Sessions for {username || 'User'}</h3>
          <p className="session-count">{sessions.length} session{sessions.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="session-list-items">
        {sessions.length === 0 ? (
          <div className="session-list-empty">
            No chat sessions found for this user
          </div>
        ) : (
          sessions.map(session => {
            const isSelected = session.id === selectedSessionId;
            const isActive = !session.endTime;

            return (
              <div
                key={session.id}
                className={`session-list-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectSession(session.id)}
              >
                <div className="session-item-header">
                  <div className="session-time">
                    {formatDate(session.startTime)}
                  </div>
                  {isActive && (
                    <span className="session-active-badge">Active</span>
                  )}
                </div>

                <div className="session-item-stats">
                  <div className="session-stat">
                    <span className="stat-icon">💬</span>
                    <span className="stat-value">{session.messageCount}</span>
                    <span className="stat-label">messages</span>
                  </div>

                  <div className="session-stat">
                    <span className="stat-icon">🔤</span>
                    <span className="stat-value">{formatTokens(session.totalTokens)}</span>
                    <span className="stat-label">tokens</span>
                  </div>

                  <div className="session-stat">
                    <span className="stat-icon">⏱️</span>
                    <span className="stat-value">
                      {formatDuration(session.startTime, session.endTime)}
                    </span>
                    <span className="stat-label">duration</span>
                  </div>
                </div>

                {session.endTime && (
                  <div className="session-end-time">
                    Ended: {formatDate(session.endTime)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
