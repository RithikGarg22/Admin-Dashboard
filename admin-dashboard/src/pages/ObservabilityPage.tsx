import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Tabs,
  Tab,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Layout } from '../components/common/Layout';
import { WorkflowLogsTable } from '../components/observability/WorkflowLogsTable';
import { GuardrailViolationsTable } from '../components/observability/GuardrailViolationsTable';
import { LLMJudgeScoresTable } from '../components/observability/LLMJudgeScoresTable';
import { GroundingViolationsTable } from '../components/observability/GroundingViolationsTable';
import { RetryEventsTable } from '../components/observability/RetryEventsTable';
import { CategorizedLogsViewer } from '../components/observability/CategorizedLogsViewer';
import { getDataService } from '../services/dataServiceFactory';
import type {
  WorkflowLog,
  GuardrailViolation,
  LLMJudgeScore,
  GroundingViolation,
  RetryEvent,
  CategorizedLog,
  ChatSession,
} from '../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`observability-tabpanel-${index}`}
      aria-labelledby={`observability-tab-${index}`}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

export const ObservabilityPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionFilter, setSessionFilter] = useState<string>('');
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  // Data states
  const [workflowLogs, setWorkflowLogs] = useState<WorkflowLog[]>([]);
  const [guardrailViolations, setGuardrailViolations] = useState<GuardrailViolation[]>([]);
  const [llmJudgeScores, setLLMJudgeScores] = useState<LLMJudgeScore[]>([]);
  const [groundingViolations, setGroundingViolations] = useState<GroundingViolation[]>([]);
  const [retryEvents, setRetryEvents] = useState<RetryEvent[]>([]);
  const [categorizedLogs, setCategorizedLogs] = useState<CategorizedLog[]>([]);

  const dataService = getDataService();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        logsData,
        violationsData,
        scoresData,
        groundingData,
        retryData,
        categorizedData,
        users,
      ] = await Promise.all([
        dataService.getWorkflowLogs(),
        dataService.getGuardrailViolations(),
        dataService.getLLMJudgeScores(),
        dataService.getGroundingViolations(),
        dataService.getRetryEvents(),
        dataService.getCategorizedLogs(),
        dataService.getUsers(),
      ]);

      // Get all sessions for filter
      const allSessions: ChatSession[] = [];
      for (const user of users) {
        const userSessions = await dataService.getChatSessions(user.id);
        allSessions.push(...userSessions);
      }

      setWorkflowLogs(logsData);
      setGuardrailViolations(violationsData);
      setLLMJudgeScores(scoresData);
      setGroundingViolations(groundingData);
      setRetryEvents(retryData);
      setCategorizedLogs(categorizedData);
      setSessions(allSessions);
    } catch (err: any) {
      setError(err.message || 'Failed to load observability data');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSessionFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSessionFilter(event.target.value);
  };

  // Filter data by session if selected
  const filteredWorkflowLogs = sessionFilter
    ? workflowLogs.filter(log => log.sessionId === sessionFilter)
    : workflowLogs;

  const filteredGuardrailViolations = sessionFilter
    ? guardrailViolations.filter(v => v.sessionId === sessionFilter)
    : guardrailViolations;

  const filteredLLMJudgeScores = sessionFilter
    ? llmJudgeScores.filter(s => s.sessionId === sessionFilter)
    : llmJudgeScores;

  const filteredGroundingViolations = sessionFilter
    ? groundingViolations.filter(v => v.sessionId === sessionFilter)
    : groundingViolations;

  const filteredRetryEvents = sessionFilter
    ? retryEvents.filter(e => e.sessionId === sessionFilter)
    : retryEvents;

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Operational Observability
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Monitor workflow logs, violations, scores, and system events
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Global Session Filter */}
      <Box sx={{ mb: 3 }}>
        <TextField
          select
          label="Filter by Session"
          value={sessionFilter}
          onChange={handleSessionFilterChange}
          size="small"
          sx={{ minWidth: 300 }}
        >
          <MenuItem value="">All Sessions</MenuItem>
          {sessions.map((session) => (
            <MenuItem key={session.id} value={session.id}>
              {session.id.substring(0, 8)}... - {new Date(session.startTime).toLocaleString()}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="observability tabs">
          <Tab label="Workflow Logs" />
          <Tab label="Guardrail Violations" />
          <Tab label="LLM Judge Scores" />
          <Tab label="Grounding Violations" />
          <Tab label="Retry Events" />
          <Tab label="Categorized Logs" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <WorkflowLogsTable logs={filteredWorkflowLogs} />
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <GuardrailViolationsTable
          violations={filteredGuardrailViolations}
          onMessageClick={(messageId, sessionId) => {
            console.log('Navigate to message:', messageId, 'in session:', sessionId);
          }}
        />
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <LLMJudgeScoresTable scores={filteredLLMJudgeScores} />
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <GroundingViolationsTable violations={filteredGroundingViolations} />
      </TabPanel>

      <TabPanel value={tabValue} index={4}>
        <RetryEventsTable events={filteredRetryEvents} />
      </TabPanel>

      <TabPanel value={tabValue} index={5}>
        <CategorizedLogsViewer logs={categorizedLogs} />
      </TabPanel>
    </Layout>
  );
};
