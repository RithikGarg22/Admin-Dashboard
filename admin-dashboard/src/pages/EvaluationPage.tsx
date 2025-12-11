import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import { Layout } from '../components/common/Layout';
import { ConfusionMatrix } from '../components/evaluation/ConfusionMatrix';
import { DriftDetection } from '../components/evaluation/DriftDetection';
import { getDataService } from '../services/dataServiceFactory';
import type { ConfusionMatrixData, DriftMetric } from '../types';

export const EvaluationPage: React.FC = () => {
  const [confusionMatrixData, setConfusionMatrixData] = useState<ConfusionMatrixData[]>([]);
  const [driftMetrics, setDriftMetrics] = useState<DriftMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timePeriod, setTimePeriod] = useState<string>('30');

  useEffect(() => {
    fetchEvaluationData();
  }, [timePeriod]);

  const fetchEvaluationData = async () => {
    try {
      setLoading(true);
      setError(null);

      const dataService = getDataService();
      const [confusionMatrix, drift] = await Promise.all([
        dataService.getConfusionMatrix(),
        dataService.getDriftMetrics(),
      ]);

      setConfusionMatrixData(confusionMatrix);
      setDriftMetrics(drift);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch evaluation data');
      console.error('Error fetching evaluation data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTimePeriodChange = (event: SelectChangeEvent) => {
    setTimePeriod(event.target.value);
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Evaluation Metrics
        </Typography>
        
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="time-period-label">Time Period</InputLabel>
          <Select
            labelId="time-period-label"
            id="time-period-select"
            value={timePeriod}
            label="Time Period"
            onChange={handleTimePeriodChange}
          >
            <MenuItem value="7">Last 7 days</MenuItem>
            <MenuItem value="30">Last 30 days</MenuItem>
            <MenuItem value="90">Last 90 days</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Confusion Matrix Section */}
        <ConfusionMatrix data={confusionMatrixData} />

        {/* Drift Detection Section */}
        <DriftDetection data={driftMetrics} />
      </Box>
    </Layout>
  );
};
