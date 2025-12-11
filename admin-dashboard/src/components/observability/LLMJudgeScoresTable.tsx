import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TablePagination,
  Box,
  TextField,
  Typography,
  LinearProgress,
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { LLMJudgeScore } from '../../types';

interface LLMJudgeScoresTableProps {
  scores: LLMJudgeScore[];
  loading?: boolean;
}

export const LLMJudgeScoresTable: React.FC<LLMJudgeScoresTableProps> = ({
  scores,
  loading = false,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [minScore, setMinScore] = useState<string>('');
  const [maxScore, setMaxScore] = useState<string>('');

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getScoreColor = (score: number): 'success' | 'warning' | 'error' => {
    if (score >= 0.7) return 'success';
    if (score >= 0.5) return 'warning';
    return 'error';
  };

  const getScoreBarColor = (score: number): string => {
    if (score >= 0.7) return '#4caf50';
    if (score >= 0.5) return '#ff9800';
    return '#f44336';
  };

  // Calculate score distribution for chart
  const scoreDistribution = useMemo(() => {
    const bins = [
      { range: '0.0-0.2', min: 0, max: 0.2, count: 0 },
      { range: '0.2-0.4', min: 0.2, max: 0.4, count: 0 },
      { range: '0.4-0.6', min: 0.4, max: 0.6, count: 0 },
      { range: '0.6-0.8', min: 0.6, max: 0.8, count: 0 },
      { range: '0.8-1.0', min: 0.8, max: 1.0, count: 0 },
    ];

    scores.forEach(score => {
      const bin = bins.find(b => score.score >= b.min && score.score < b.max) || bins[bins.length - 1];
      bin.count++;
    });

    return bins;
  }, [scores]);

  // Filter scores by range
  let filteredScores = scores;
  if (minScore !== '') {
    const min = parseFloat(minScore);
    if (!isNaN(min)) {
      filteredScores = filteredScores.filter(s => s.score >= min);
    }
  }
  if (maxScore !== '') {
    const max = parseFloat(maxScore);
    if (!isNaN(max)) {
      filteredScores = filteredScores.filter(s => s.score <= max);
    }
  }

  // Paginate
  const paginatedScores = filteredScores.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>Loading LLM judge scores...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {/* Score Distribution Chart */}
      <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
        <Typography variant="h6" gutterBottom>
          Score Distribution
        </Typography>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={scoreDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="range" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#667eea">
              {scoreDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getScoreBarColor(entry.min + 0.1)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Filters */}
      <Box sx={{ p: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          label="Min Score"
          type="number"
          value={minScore}
          onChange={(e) => {
            setMinScore(e.target.value);
            setPage(0);
          }}
          size="small"
          inputProps={{ min: 0, max: 1, step: 0.1 }}
          sx={{ width: 150 }}
        />
        <TextField
          label="Max Score"
          type="number"
          value={maxScore}
          onChange={(e) => {
            setMaxScore(e.target.value);
            setPage(0);
          }}
          size="small"
          inputProps={{ min: 0, max: 1, step: 0.1 }}
          sx={{ width: 150 }}
        />
        <Typography variant="body2" color="text.secondary">
          Showing {filteredScores.length} of {scores.length} scores
        </Typography>
      </Box>

      {/* Table */}
      <TableContainer>
        <Table aria-label="llm judge scores table">
          <TableHead>
            <TableRow>
              <TableCell>Timestamp</TableCell>
              <TableCell>Score</TableCell>
              <TableCell>Criteria</TableCell>
              <TableCell>Session ID</TableCell>
              <TableCell>Message ID</TableCell>
              <TableCell>Feedback</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedScores.map((score) => (
              <TableRow key={score.id} hover>
                <TableCell>{new Date(score.timestamp).toLocaleString()}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={score.score.toFixed(2)}
                      color={getScoreColor(score.score)}
                      size="small"
                    />
                    <Box sx={{ width: 100 }}>
                      <LinearProgress
                        variant="determinate"
                        value={score.score * 100}
                        color={getScoreColor(score.score)}
                      />
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{score.criteria}</TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    {score.sessionId.substring(0, 8)}...
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    {score.messageId.substring(0, 8)}...
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 300 }}>
                    {score.feedback}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={filteredScores.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};
