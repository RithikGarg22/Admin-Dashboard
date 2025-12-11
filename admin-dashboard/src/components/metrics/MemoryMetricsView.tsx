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
import type { User, ChatSession, MemoryMetrics } from '../../types';

interface MemoryMetricsViewProps {
  onUserSelect?: (userId: string) => void;
  onSessionSelect?: (sessionId: string) => void;
}

export const MemoryMetricsView: React.FC<MemoryMetricsViewProps> = ({
  onUserSelect,
  onSessionSelect,
}) => {
  const [view, setView] = useState<'users' | 'sessions'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [userMemoryMetrics, setUserMemoryMetrics] = useState<Map<string, MemoryMetrics[]>>(new Map());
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

      // Fetch memory metrics for all users
      const metricsMap = new Map<string, MemoryMetrics[]>();
      await Promise.all(
        usersData.map(async (user) => {
          const metrics = await dataService.getMemoryMetricsByUser(user.id);
          metricsMap.set(user.id, metrics);
        })
      );

      setUserMemoryMetrics(metricsMap);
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

  const calculateUserSTM = (userId: string): number => {
    const metrics = userMemoryMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .reduce((sum, m) => sum + m.stmUsage, 0);
  };

  const calculateUserLTM = (userId: string): number => {
    const metrics = userMemoryMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .reduce((sum, m) => sum + m.ltmUsage, 0);
  };

  const getUserTrendData = (userId: string) => {
    const metrics = userMemoryMetrics.get(userId) || [];
    return metrics
      .filter(m => !m.sessionId)
      .map(m => ({
        date: m.timestamp,
        stm: m.stmUsage,
        ltm: m.ltmUsage,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  const getSessionMemoryMetrics = (sessionId: string): { stm: number; ltm: number } => {
    // Find metrics for this session across all users
    for (const [_, metrics] of userMemoryMetrics) {
      const sessionMetric = metrics.find(m => m.sessionId === sessionId);
      if (sessionMetric) {
        return {
          stm: sessionMetric.stmUsage,
          ltm: sessionMetric.ltmUsage,
        };
      }
    }
    return { stm: 0, ltm: 0 };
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
            Memory Usage by User
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell align="right">STM Usage</TableCell>
                  <TableCell align="right">LTM Usage</TableCell>
                  <TableCell align="right">Total Memory</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => {
                  const stm = calculateUserSTM(user.id);
                  const ltm = calculateUserLTM(user.id);
                  const total = stm + ltm;

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      onClick={() => handleUserClick(user)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell align="right">{stm.toLocaleString()}</TableCell>
                      <TableCell align="right">{ltm.toLocaleString()}</TableCell>
                      <TableCell align="right">{total.toLocaleString()}</TableCell>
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
                    Memory Usage Trends - Top Users
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
                    {users.slice(0, 4).map((user) => {
                      const trendData = getUserTrendData(user.id);
                      if (trendData.length === 0) return null;

                      return (
                        <Box key={user.id}>
                          <TrendChart
                            title={`${user.username} - Memory Usage`}
                            data={trendData}
                            lines={[
                              { dataKey: 'stm', name: 'STM', color: '#667eea' },
                              { dataKey: 'ltm', name: 'LTM', color: '#764ba2' },
                            ]}
                            yAxisLabel="Memory Usage"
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
            Memory Usage by Session - {selectedUser.username}
          </Typography>

          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Session ID</TableCell>
                  <TableCell>Start Time</TableCell>
                  <TableCell align="right">Messages</TableCell>
                  <TableCell align="right">STM Usage</TableCell>
                  <TableCell align="right">LTM Usage</TableCell>
                  <TableCell align="right">Total Memory</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => {
                  const { stm, ltm } = getSessionMemoryMetrics(session.id);
                  const total = stm + ltm;

                  return (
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
                      <TableCell align="right">{stm.toLocaleString()}</TableCell>
                      <TableCell align="right">{ltm.toLocaleString()}</TableCell>
                      <TableCell align="right">{total.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={session.endTime ? 'Completed' : 'Active'}
                          color={session.endTime ? 'default' : 'primary'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Session Breakdown */}
          <Box sx={{ mt: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Memory Breakdown by Session
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' }, gap: 2, mt: 2 }}>
                  <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Total Sessions
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.length}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Total STM
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.reduce((sum, s) => sum + getSessionMemoryMetrics(s.id).stm, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'secondary.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Total LTM
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.reduce((sum, s) => sum + getSessionMemoryMetrics(s.id).ltm, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                    <Typography variant="body2" color="white">
                      Avg Memory/Session
                    </Typography>
                    <Typography variant="h4" color="white" fontWeight="bold">
                      {sessions.length > 0
                        ? Math.round(
                            sessions.reduce((sum, s) => {
                              const { stm, ltm } = getSessionMemoryMetrics(s.id);
                              return sum + stm + ltm;
                            }, 0) / sessions.length
                          ).toLocaleString()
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
