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
  Link,
  Typography,
} from '@mui/material';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import type { GuardrailViolation } from '../../types';

interface GuardrailViolationsTableProps {
  violations: GuardrailViolation[];
  loading?: boolean;
  onMessageClick?: (messageId: string, sessionId: string) => void;
}

export const GuardrailViolationsTable: React.FC<GuardrailViolationsTableProps> = ({
  violations,
  loading = false,
  onMessageClick,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <ErrorIcon fontSize="small" />;
      case 'medium':
        return <WarningIcon fontSize="small" />;
      case 'low':
      default:
        return <InfoIcon fontSize="small" />;
    }
  };

  const getSeverityColor = (severity: string): 'error' | 'warning' | 'info' => {
    switch (severity) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'info';
    }
  };

  // Get unique violation types and severities for filters
  const uniqueTypes = Array.from(new Set(violations.map(v => v.violationType)));
  const uniqueSeverities = Array.from(new Set(violations.map(v => v.severity)));

  // Filter violations
  let filteredViolations = violations;
  if (severityFilter) {
    filteredViolations = filteredViolations.filter(v => v.severity === severityFilter);
  }
  if (typeFilter) {
    filteredViolations = filteredViolations.filter(v => v.violationType === typeFilter);
  }

  // Paginate
  const paginatedViolations = filteredViolations.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography>Loading guardrail violations...</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
        <TextField
          select
          label="Filter by Severity"
          value={severityFilter}
          onChange={(e) => {
            setSeverityFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All Severities</MenuItem>
          {uniqueSeverities.map((severity) => (
            <MenuItem key={severity} value={severity}>
              {severity.charAt(0).toUpperCase() + severity.slice(1)}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Filter by Type"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(0);
          }}
          size="small"
          sx={{ minWidth: 250 }}
        >
          <MenuItem value="">All Types</MenuItem>
          {uniqueTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <TableContainer>
        <Table aria-label="guardrail violations table">
          <TableHead>
            <TableRow>
              <TableCell>Timestamp</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Violation Type</TableCell>
              <TableCell>Session ID</TableCell>
              <TableCell>Message ID</TableCell>
              <TableCell>Details</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedViolations.map((violation) => (
              <TableRow key={violation.id} hover>
                <TableCell>{new Date(violation.timestamp).toLocaleString()}</TableCell>
                <TableCell>
                  <Chip
                    icon={getSeverityIcon(violation.severity)}
                    label={violation.severity.toUpperCase()}
                    color={getSeverityColor(violation.severity)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {violation.violationType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                    {violation.sessionId.substring(0, 8)}...
                  </Typography>
                </TableCell>
                <TableCell>
                  {onMessageClick ? (
                    <Link
                      component="button"
                      variant="body2"
                      onClick={() => onMessageClick(violation.messageId, violation.sessionId)}
                      sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                    >
                      {violation.messageId.substring(0, 8)}...
                    </Link>
                  ) : (
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {violation.messageId.substring(0, 8)}...
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ maxWidth: 300 }}>
                    {violation.details}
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
        count={filteredViolations.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};
