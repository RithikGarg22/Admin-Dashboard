import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';

export interface CriticalEventsData {
  guardrailViolations: number;
  groundingViolations: number;
  hallucinations: number;
  retriesDueToLowScores: number;
}

export interface CriticalEventsPanelProps {
  events: CriticalEventsData;
}

interface EventItemProps {
  icon: React.ReactNode;
  label: string;
  count: number;
  color: string;
}

const EventItem: React.FC<EventItemProps> = React.memo(({ icon, label, count, color }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      p: 2,
      borderRadius: 2,
      backgroundColor: `${color}10`,
      border: `1px solid ${color}40`,
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 48,
        height: 48,
        borderRadius: '50%',
        backgroundColor: `${color}20`,
        color: color,
        mr: 2,
      }}
    >
      {icon}
    </Box>
    <Box sx={{ flex: 1 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" fontWeight="bold" sx={{ color }}>
        {count}
      </Typography>
    </Box>
  </Box>
));

export const CriticalEventsPanel: React.FC<CriticalEventsPanelProps> = React.memo(({ events }) => {
  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Typography variant="h6" component="div" color="text.secondary" gutterBottom>
          Critical Events (Last 7 Days)
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
            mt: 1,
          }}
        >
          <EventItem
            icon={<ErrorIcon />}
            label="Guardrail Violations"
            count={events.guardrailViolations}
            color="#d32f2f"
          />
          <EventItem
            icon={<WarningIcon />}
            label="Grounding Violations"
            count={events.groundingViolations}
            color="#f57c00"
          />
          <EventItem
            icon={<ReportProblemIcon />}
            label="Hallucinations"
            count={events.hallucinations}
            color="#e91e63"
          />
          <EventItem
            icon={<InfoIcon />}
            label="Retries (Low Scores)"
            count={events.retriesDueToLowScores}
            color="#1976d2"
          />
        </Box>
      </CardContent>
    </Card>
  );
});
