import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
  Box,
  Typography,
  Chip,
  TablePagination,
  TextField,
  MenuItem,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import type { WorkflowLog } from '../../types';

interface WorkflowLogsTableProps {
  logs: WorkflowLog[];
  loading?: boolean;
}

interface RowProps {
  log: WorkflowLog;
}

const Row: React.FC<RowProps> = ({ log }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
        <TableCell>{log.sessionId.substring(0, 8)}...</TableCell>
        <TableCell>{log.step}</TableCell>
        <TableCell>
          <Chip
            label={`${log.toolCalls.length} tools`}
            size="small"
            color={log.toolCalls.length > 0 ? 'primary' : 'default'}
          />
        </TableCell>
        <TableCell>{log.duration}ms</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom component="div">
                Workflow Details
              </Typography>
              
              {log.toolCalls.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Tool Calls:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {log.toolCalls.map((tool, index) => (
                      <Chip key={index} label={tool} size="small" />
                    ))}
                  </Box>
                </Box>
              )}

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Input:
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                    {log.input}
                  </Typography>
                </Paper>
              </Box>

              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Output:
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                    {log.output}
                  </Typography>
                </Paper>
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export const WorkflowLogsTable: React.FC<WorkflowLogsTableProps> = ({ logs, loading = false }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sessionFilter, setSessionFilter] = useState<string>('');

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Get unique session IDs for filter
  const uniqueSessions = Array.from(new Set(logs.map(log => log.sessionId)));

  // Filter logs by session
  const filteredLogs = sessionFilter
    ? logs.filter(log => log.sessionId === sessionFilter)
    : logs;

  // Paginate
  const paginatedLogs = filteredLogs.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>Loading workflow logs...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ p: 2 }}>
        <TextField
          select
          label="Filter by Session"
          value={sessionFilter}
          onChange={(e) => {
            setSessionFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 250 }}
        >
          <MenuItem value="">All Sessions</MenuItem>
          {uniqueSessions.map((sessionId) => (
            <MenuItem key={sessionId} value={sessionId}>
              {sessionId.substring(0, 8)}...
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <TableContainer>
        <Table aria-label="workflow logs table">
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Timestamp</TableCell>
              <TableCell>Session ID</TableCell>
              <TableCell>Step</TableCell>
              <TableCell>Tool Calls</TableCell>
              <TableCell>Duration</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedLogs.map((log) => (
              <Row key={log.id} log={log} />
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
