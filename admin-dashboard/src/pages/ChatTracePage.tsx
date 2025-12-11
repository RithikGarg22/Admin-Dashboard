import React, { useState, useEffect } from 'react';
import { Layout } from '../components/common/Layout';
import { UserList } from '../components/chat-trace/UserList';
import { SessionList } from '../components/chat-trace/SessionList';
import { MessageList } from '../components/chat-trace/MessageList';
import { getDataService } from '../services/dataServiceFactory';

const dataService = getDataService();
import type { User, ChatSession, ChatMessage } from '../types';
import './ChatTracePage.css';

type ViewLevel = 'users' | 'sessions' | 'messages';

export const ChatTracePage: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewLevel>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load users on mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dataService.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError('Failed to load users: ' + err.message);
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedUserId(userId);
      
      const data = await dataService.getChatSessions(userId);
      setSessions(data);
      setCurrentView('sessions');
    } catch (err: any) {
      setError('Failed to load sessions: ' + err.message);
      console.error('Error loading sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSession = async (sessionId: string) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedSessionId(sessionId);
      
      const data = await dataService.getChatMessages(sessionId);
      setMessages(data);
      setCurrentView('messages');
    } catch (err: any) {
      setError('Failed to load messages: ' + err.message);
      console.error('Error loading messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToUsers = () => {
    setCurrentView('users');
    setSelectedUserId(null);
    setSessions([]);
  };

  const handleBackToSessions = () => {
    setCurrentView('sessions');
    setSelectedSessionId(null);
    setMessages([]);
  };

  // Get current user for breadcrumbs
  const selectedUser = users.find(u => u.id === selectedUserId);

  // Build breadcrumb trail
  const breadcrumbs: Array<{ label: string; active: boolean; onClick?: () => void }> = [
    { label: 'Users', active: currentView === 'users', onClick: currentView !== 'users' ? handleBackToUsers : undefined },
  ];

  if (currentView === 'sessions' || currentView === 'messages') {
    breadcrumbs.push({
      label: selectedUser?.username || 'User',
      active: currentView === 'sessions',
      onClick: currentView === 'messages' ? handleBackToSessions : undefined,
    });
  }

  if (currentView === 'messages') {
    breadcrumbs.push({
      label: 'Messages',
      active: true,
    });
  }

  return (
    <Layout>
      <div className="chat-trace-page">
        <div className="chat-trace-header">
          <h1>Chat Traceability</h1>
          <div className="breadcrumbs">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && <span className="breadcrumb-separator">/</span>}
                {crumb.onClick ? (
                  <span
                    className={`breadcrumb ${crumb.active ? 'active' : ''} clickable`}
                    onClick={crumb.onClick}
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <span className={`breadcrumb ${crumb.active ? 'active' : ''}`}>
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <div className="chat-trace-content">
          {currentView === 'users' && (
            <UserList
              users={users}
              selectedUserId={selectedUserId}
              onSelectUser={handleSelectUser}
              loading={loading}
            />
          )}

          {currentView === 'sessions' && (
            <SessionList
              sessions={sessions}
              selectedSessionId={selectedSessionId}
              onSelectSession={handleSelectSession}
              onBack={handleBackToUsers}
              username={selectedUser?.username}
              loading={loading}
            />
          )}

          {currentView === 'messages' && (
            <MessageList
              messages={messages}
              onBack={handleBackToSessions}
              loading={loading}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};
