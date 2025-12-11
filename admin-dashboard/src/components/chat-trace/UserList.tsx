import React, { useState, useMemo } from 'react';
import type { User } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import './UserList.css';

interface UserListProps {
  users: User[];
  selectedUserId: string | null;
  onSelectUser: (userId: string) => void;
  loading?: boolean;
}

export const UserList: React.FC<UserListProps> = ({
  users,
  selectedUserId,
  onSelectUser,
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  
  // Debounce search term for better performance
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Filter and search users
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Apply search filter
      const matchesSearch = 
        user.username.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase());

      // Apply active status filter
      const matchesActiveFilter = 
        filterActive === 'all' ||
        (filterActive === 'active' && user.isActive) ||
        (filterActive === 'inactive' && !user.isActive);

      return matchesSearch && matchesActiveFilter;
    });
  }, [users, debouncedSearchTerm, filterActive]);

  // Calculate activity indicator
  const getActivityStatus = (lastActive: Date): 'online' | 'recent' | 'inactive' => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(lastActive).getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 1) return 'online';
    if (diffHours < 24) return 'recent';
    return 'inactive';
  };

  const formatLastActive = (lastActive: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(lastActive).getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(lastActive).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="user-list">
        <div className="user-list-header">
          <h3>Users</h3>
        </div>
        <div className="user-list-loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="user-list">
      <div className="user-list-header">
        <h3>Users ({filteredUsers.length})</h3>
      </div>

      <div className="user-list-filters">
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="user-search-input"
        />

        <div className="user-filter-buttons">
          <button
            className={`filter-btn ${filterActive === 'all' ? 'active' : ''}`}
            onClick={() => setFilterActive('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filterActive === 'active' ? 'active' : ''}`}
            onClick={() => setFilterActive('active')}
          >
            Active
          </button>
          <button
            className={`filter-btn ${filterActive === 'inactive' ? 'active' : ''}`}
            onClick={() => setFilterActive('inactive')}
          >
            Inactive
          </button>
        </div>
      </div>

      <div className="user-list-items">
        {filteredUsers.length === 0 ? (
          <div className="user-list-empty">
            No users found matching your criteria
          </div>
        ) : (
          filteredUsers.map(user => {
            const activityStatus = getActivityStatus(user.lastActive);
            const isSelected = user.id === selectedUserId;

            return (
              <div
                key={user.id}
                className={`user-list-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectUser(user.id)}
              >
                <div className="user-item-header">
                  <div className="user-item-info">
                    <span className={`activity-indicator ${activityStatus}`} />
                    <span className="user-username">{user.username}</span>
                    {!user.isActive && (
                      <span className="user-inactive-badge">Inactive</span>
                    )}
                  </div>
                </div>
                <div className="user-item-details">
                  <span className="user-email">{user.email}</span>
                  <span className="user-last-active">
                    {formatLastActive(user.lastActive)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
