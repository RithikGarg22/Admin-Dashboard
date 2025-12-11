import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  Collapse,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import WarningIcon from '@mui/icons-material/Warning';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { getDataService } from '../../services/dataServiceFactory';
import type { UserFeedback, User } from '../../types';
import './FeedbackView.css';

interface FeedbackRowProps {
  feedback: UserFeedback;
  username: string;
}

const FeedbackRow: React.FC<FeedbackRowProps> = ({ feedback, username }) => {
  const [open, setOpen] = useState(false);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{username}</TableCell>
        <TableCell>
          {feedback.rating === 'thumbs_up' ? (
            <Chip
              icon={<ThumbUpIcon />}
              label="Thumbs Up"
              color="success"
              size="small"
            />
          ) : (
            <Chip
              icon={<ThumbDownIcon />}
              label="Thumbs Down"
              color="error"
              size="small"
            />
          )}
        </TableCell>
        <TableCell>
          {feedback.isHallucination && (
            <Chip
              icon={<WarningIcon />}
              label="Hallucination"
              color="warning"
              size="small"
            />
          )}
        </TableCell>
        <TableCell>{formatDate(feedback.timestamp)}</TableCell>
        <TableCell>
          {feedback.freeText ? (
            <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
              {feedback.freeText}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No comment
            </Typography>
          )}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom component="div">
                Feedback Details
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ flex: '1 1 45%', minWidth: '200px' }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Feedback ID
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {feedback.id}
                  </Typography>
                </Box>
                <Box sx={{ flex: '1 1 45%', minWidth: '200px' }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Session ID
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {feedback.sessionId}
                  </Typography>
                </Box>
                {feedback.messageId && (
                  <Box sx={{ flex: '1 1 45%', minWidth: '200px' }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Message ID
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      {feedback.messageId}
                    </Typography>
                  </Box>
                )}
                <Box sx={{ flex: '1 1 45%', minWidth: '200px' }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    User ID
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    {feedback.userId}
                  </Typography>
                </Box>
                {feedback.freeText && (
                  <Box sx={{ flex: '1 1 100%' }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Free-text Feedback
                    </Typography>
                    <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                      <Typography variant="body2">{feedback.freeText}</Typography>
                    </Paper>
                  </Box>
                )}
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export const FeedbackView: React.FC = () => {
  const [feedback, setFeedback] = useState<UserFeedback[]>([]);
  const [filteredFeedback, setFilteredFeedback] = useState<UserFeedback[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  const [hallucinationFilter, setHallucinationFilter] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterFeedback();
  }, [searchQuery, ratingFilter, userFilter, hallucinationFilter, feedback]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const dataService = getDataService();
      const [fetchedFeedback, fetchedUsers] = await Promise.all([
        dataService.getUserFeedback(),
        dataService.getUsers(),
      ]);
      setFeedback(fetchedFeedback);
      setFilteredFeedback(fetchedFeedback);
      setUsers(fetchedUsers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feedback');
      console.error('Error fetching feedback:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterFeedback = () => {
    let filtered = [...feedback];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (f) =>
          f.id.toLowerCase().includes(query) ||
          f.userId.toLowerCase().includes(query) ||
          f.sessionId.toLowerCase().includes(query) ||
          (f.freeText && f.freeText.toLowerCase().includes(query))
      );
    }

    // Rating filter
    if (ratingFilter !== 'all') {
      filtered = filtered.filter((f) => f.rating === ratingFilter);
    }

    // User filter
    if (userFilter !== 'all') {
      filtered = filtered.filter((f) => f.userId === userFilter);
    }

    // Hallucination filter
    if (hallucinationFilter === 'yes') {
      filtered = filtered.filter((f) => f.isHallucination);
    } else if (hallucinationFilter === 'no') {
      filtered = filtered.filter((f) => !f.isHallucination);
    }

    setFilteredFeedback(filtered);
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleRatingFilterChange = (event: SelectChangeEvent) => {
    setRatingFilter(event.target.value);
  };

  const handleUserFilterChange = (event: SelectChangeEvent) => {
    setUserFilter(event.target.value);
  };

  const handleHallucinationFilterChange = (event: SelectChangeEvent) => {
    setHallucinationFilter(event.target.value);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getUsernameById = (userId: string): string => {
    const user = users.find((u) => u.id === userId);
    return user ? user.username : 'Unknown User';
  };

  const getFeedbackStats = () => {
    const thumbsUp = filteredFeedback.filter((f) => f.rating === 'thumbs_up').length;
    const thumbsDown = filteredFeedback.filter((f) => f.rating === 'thumbs_down').length;
    const hallucinations = filteredFeedback.filter((f) => f.isHallucination).length;
    const withComments = filteredFeedback.filter((f) => f.freeText).length;

    return { thumbsUp, thumbsDown, hallucinations, withComments };
  };

  const stats = getFeedbackStats();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          User Feedback
        </Typography>

        {/* Stats Summary */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '150px' }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <ThumbUpIcon color="success" sx={{ fontSize: 32 }} />
              <Typography variant="h5">{stats.thumbsUp}</Typography>
              <Typography variant="body2" color="text.secondary">
                Positive
              </Typography>
            </Paper>
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '150px' }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <ThumbDownIcon color="error" sx={{ fontSize: 32 }} />
              <Typography variant="h5">{stats.thumbsDown}</Typography>
              <Typography variant="body2" color="text.secondary">
                Negative
              </Typography>
            </Paper>
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '150px' }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <WarningIcon color="warning" sx={{ fontSize: 32 }} />
              <Typography variant="h5">{stats.hallucinations}</Typography>
              <Typography variant="body2" color="text.secondary">
                Hallucinations
              </Typography>
            </Paper>
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '150px' }}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h5">{stats.withComments}</Typography>
              <Typography variant="body2" color="text.secondary">
                With Comments
              </Typography>
            </Paper>
          </Box>
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '200px' }}>
            <TextField
              placeholder="Search feedback..."
              value={searchQuery}
              onChange={handleSearchChange}
              size="small"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '200px' }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Rating</InputLabel>
              <Select value={ratingFilter} label="Rating" onChange={handleRatingFilterChange}>
                <MenuItem value="all">All Ratings</MenuItem>
                <MenuItem value="thumbs_up">Thumbs Up</MenuItem>
                <MenuItem value="thumbs_down">Thumbs Down</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '200px' }}>
            <FormControl size="small" fullWidth>
              <InputLabel>User</InputLabel>
              <Select value={userFilter} label="User" onChange={handleUserFilterChange}>
                <MenuItem value="all">All Users</MenuItem>
                {users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.username}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ flex: '1 1 calc(25% - 16px)', minWidth: '200px' }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Hallucination</InputLabel>
              <Select
                value={hallucinationFilter}
                label="Hallucination"
                onChange={handleHallucinationFilterChange}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="yes">Flagged</MenuItem>
                <MenuItem value="no">Not Flagged</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>User</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Hallucination</TableCell>
              <TableCell>Timestamp</TableCell>
              <TableCell>Comment</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredFeedback
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((fb) => (
                <FeedbackRow key={fb.id} feedback={fb} username={getUsernameById(fb.userId)} />
              ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredFeedback.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
};
