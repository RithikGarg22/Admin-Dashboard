import React, { useState } from 'react';
import { Typography, Box, Tabs, Tab, Paper } from '@mui/material';
import { Layout } from '../components/common/Layout';
import { TokenMetricsView } from '../components/metrics/TokenMetricsView';
import { MemoryMetricsView } from '../components/metrics/MemoryMetricsView';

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
      id={`metrics-tabpanel-${index}`}
      aria-labelledby={`metrics-tab-${index}`}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

export const MetricsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Layout>
      <Typography variant="h4" component="h1" gutterBottom>
        Token & Memory Metrics
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="metrics tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Token Metrics" id="metrics-tab-0" aria-controls="metrics-tabpanel-0" />
          <Tab label="Memory Metrics" id="metrics-tab-1" aria-controls="metrics-tabpanel-1" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          <TabPanel value={tabValue} index={0}>
            <TokenMetricsView />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <MemoryMetricsView />
          </TabPanel>
        </Box>
      </Paper>
    </Layout>
  );
};
