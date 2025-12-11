import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Breadcrumbs,
  Link,
  Chip,
} from '@mui/material';
import { TrendChart } from '../dashboard/TrendChart';
import { getDataService } from '../../services/dataServiceFactory';
import type { User, ChatSession, TokenMetrics } from '../../types';

interface TokenMetricsViewProps {
  onUserSelect?: (userId: string) => void;
  onSessionSelect?: (sessionId: string) => void;
}

export const TokenMetricsView: React.FC<TokenMetricsViewProps> = ({
  onUserSelect,
  onSessionSelect,
}) => {
  const [view, setView] = useState<'users' | 'sessions'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [userTokenMetrics, setUserTokenMetrics] = useState<Map<string, TokenMetrics[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dataService = getDataService();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const usersData = await dataService.getUsers();
      setUsers(usersData);

      // Fetch token metrics for all users
      const metricsMap = new Map<string, TokenMetrics[]>();
      await Promise.all(
        usersData.map(async (user) => {
          const metrics = await dataService.getTokenMetricsByUser(user.id);
          metricsMap.set(user.id, metrics);
        })
      );

      setUserTokenMetrics(metricsMap);
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = async (user: User) => {
    try {
      setLoading(true);
      setError(null);

      const sessionsData = await dataService.getChatSessions(user.id);
      setSessions(sessionsData);
      setSelectedUser(user);
      setView('sessions');

      if (onUserSelect) {
        onUserSelect(user.id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load sessions');
      console.error('Error fetching sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToUsers = () => {
    setView('users');
    setSelectedUser(null);
    setSessions([]);
  };

  const calculateUserTotalTokens = (userId: string): number => {
    const metrics = userTokenMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .reduce((sum, m) => sum + m.totalTokens, 0);
  };

  const calculateUserInputTokens = (userId: string): number => {
    const metrics = userTokenMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .reduce((sum, m) => sum + m.inputTokens, 0);
  };

  const calculateUserOutputTokens = (userId: string): number => {
    const metrics = userTokenMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .reduce((sum, m) => sum + m.outputTokens, 0);
  };

  const getUserTrendData = (userId: string) => {
    const metrics = userTokenMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .map(m => ({
        date: m.timestamp,
        total: m.totalTokens,
        input: m.inputTokens,
        output: m.outputTokens,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  if (loading && users.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Breadcrumbs */}
      {view === 'sessions' && selectedUser && (
        <Breadcrumbs sx={{ mb: 3 }}>
          <Link
            component="button"
            variant="body1"
            onClick={handleBackToUsers}
            sx={{ cursor: 'pointer', textDecoration: 'none' }}
          >
            All Users
          </Link>
          <Typography color="text.primary">{selectedUser.username}</Typography>
        </Breadcrumbs>
      )}

      {/* Users View */}
      {view === 'users' && (
        <>
          <Typography variant="h5" gutterBottom>
            Token Usage by User
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell align="right">Total Tokens</TableCell>
                  <TableCell align="right">Input Tokens</TableCell>
                  <TableCell align="right">Output Tokens</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => {
                  const totalTokens = calculateUserTotalTokens(user.id);
                  const inputTokens = calculateUserInputTokens(user.id);
                  const outputTokens = calculateUserOutputTokens(user.id);

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      onClick={() => handleUserClick(user)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell align="right">{totalTokens.toLocaleString()}</TableCell>
                      <TableCell align="right">{inputTokens.toLocaleString()}</TableCell>
                      <TableCell align="right">{outputTokens.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={user.isActive ? 'Active' : 'Inactive'}
                          color={user.isActive ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Top Users Trend Chart */}
          {selectedUser === null && users.length > 0 && (
            <Box sx={{ mt: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Token Usage Trends - Top Users
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
                    {users.slice(0, 4).map((user) => {
                      const trendData = getUserTrendData(user.id);
                      if (trendData.length === 0) return null;

                      return (
                        <Box key={user.id}>
                          <TrendChart
                            title={`${user.username} - Token Usage`}
                            data={trendData}
                            lines={[
                              { dataKey: 'total', name: 'Total', color: '#667eea' },
                              { dataKey: 'input', name: 'Input', color: '#48bb78' },
                              { dataKey: 'output', name: 'Output', color: '#ed8936' },
                            ]}
                            yAxisLabel="Tokens"
                          />
                        </Box>
                      );
                    })}
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )}
        </>
      )}

      {/* Sessions View */}
      {view === 'sessions' && selectedUser && (
        <>
          <Typography variant="h5" gutterBottom>
            Token Usage by Session - {selectedUser.username}
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Session ID</TableCell>
                  <TableCell>Start Time</TableCell>
                  <TableCell align="right">Messages</TableCell>
                  <TableCell align="right">Total Tokens</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow
                    key={session.id}
                    hover
                    onClick={() => onSessionSelect && onSessionSelect(session.id)}
                    sx={{ cursor: onSessionSelect ? 'pointer' : 'default' }}
                  >
                    <TableCell>{session.id.substring(0, 8)}...</TableCell>
                    <TableCell>
                      {new Date(session.startTime).toLocaleString()}
                    </TableCell>
                    <TableCell align="right">{session.messageCount}</TableCell>
                    <TableCell align="right">{session.totalTokens.toLocaleString()}</TableCell>
                    <TableCell>
                      <Chip
                        label={session.endTime ? 'Completed' : 'Active'}
                        color={session.endTime ? 'default' : 'primary'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Session Breakdown */}
          <Box sx={{ mt: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Token Breakdown by Session
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mt: 2 }}>
                  <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Total Sessions
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.length}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Total Tokens
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.reduce((sum, s) => sum + s.totalTokens, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Avg Tokens/Session
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.length > 0
                        ? Math.round(sessions.reduce((sum, s) => sum + s.totalTokens, 0) / sessions.length).toLocaleString()
                        : 0}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </>
      )}
    </Box>
  );
};
