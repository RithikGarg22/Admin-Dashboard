import React, { useState } from 'react';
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
  MenuItem,
  Typography,
} from '@mui/material';
import type { CategorizedLog } from '../../types';

interface CategorizedLogsViewerProps {
  logs: CategorizedLog[];
  loading?: boolean;
}

export const CategorizedLogsViewer: React.FC<CategorizedLogsViewerProps> = ({
  logs,
  loading = false,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getLevelColor = (level: string): 'default' | 'info' | 'warning' | 'error' => {
    switch (level) {
      case 'error':
        return 'error';
      case 'warn':
        return 'warning';
      case 'info':
        return 'info';
      case 'debug':
        return 'default';
      default:
        return 'default';
    }
  };

  const uniqueCategories = Array.from(new Set(logs.map(l => l.category)));
  const uniqueLevels = Array.from(new Set(logs.map(l => l.level)));
  const uniqueSources = Array.from(new Set(logs.map(l => l.source)));

  let filteredLogs = logs;
  if (categoryFilter) {
    filteredLogs = filteredLogs.filter(l => l.category === categoryFilter);
  }
  if (levelFilter) {
    filteredLogs = filteredLogs.filter(l => l.level === levelFilter);
  }
  if (sourceFilter) {
    filteredLogs = filteredLogs.filter(l => l.source === sourceFilter);
  }

  const paginatedLogs = filteredLogs.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>Loading categorized logs...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
        <TextField
          select
          label="Category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">All Categories</MenuItem>
          {uniqueCategories.map((category) => (
            <MenuItem key={category} value={category}>
              {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Level"
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All Levels</MenuItem>
          {uniqueLevels.map((level) => (
            <MenuItem key={level} value={level}>
              {level.toUpperCase()}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Source"
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">All Sources</MenuItem>
          {uniqueSources.map((source) => (
            <MenuItem key={source} value={source}>
              {source.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <TableContainer>
        <Table aria-label="categorized logs table">
          <TableHead>
            <TableRow>
              <TableCell>Timestamp</TableCell>
              <TableCell>Level</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Source</TableCell>
              <TableCell>Message</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedLogs.map((log) => (
              <TableRow key={log.id} hover>
                <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                <TableCell>
                  <Chip
                    label={log.level.toUpperCase()}
                    color={getLevelColor(log.level)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {log.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </TableCell>
                <TableCell>
                  {log.source.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 400 }}>
                    {log.message}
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
        count={filteredLogs.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};
