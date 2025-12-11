import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { Layout } from '../components/common/Layout';
import { MetricsCard } from '../components/dashboard/MetricsCard';
import { TrendChart } from '../components/dashboard/TrendChart';
import { CriticalEventsPanel } from '../components/dashboard/CriticalEventsPanel';
import { CardLoadingSkeleton, ChartLoadingSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { getDataService } from '../services/dataServiceFactory';
import type { DashboardMetrics } from '../types';
import DashboardIcon from '@mui/icons-material/Dashboard';

export const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [tokenTrends, setTokenTrends] = useState<Array<{ date: Date; tokens: number }>>([]);
  const [memoryTrends, setMemoryTrends] = useState<Array<{ date: Date; stm: number; ltm: number }>>([]);
  const [loading, setLoading] = useState(true);

  const dataService = getDataService();
  const { handleError } = useErrorHandler();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [metricsData, tokenData, memoryData] = await Promise.all([
        dataService.getDashboardMetrics(),
        dataService.getTokenTrends(30),
        dataService.getMemoryTrends(30),
      ]);

      setMetrics(metricsData);
      setTokenTrends(tokenData);
      setMemoryTrends(memoryData);
    } catch (err) {
      handleError(err, 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Auto-refresh every 60 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  if (loading && !metrics) {
    return (
      <Layout>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <Box sx={{ display: 'grid', gap: 3, mt: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3 }}>
            <CardLoadingSkeleton />
            <CardLoadingSkeleton />
            <CardLoadingSkeleton />
            <CardLoadingSkeleton />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' }, gap: 3 }}>
            <ChartLoadingSkeleton />
            <ChartLoadingSkeleton />
          </Box>
        </Box>
      </Layout>
    );
  }

  if (!metrics) {
    return (
      <Layout>
        <EmptyState
          icon={<DashboardIcon sx={{ fontSize: 80, color: 'text.secondary', opacity: 0.5 }} />}
          title="No Dashboard Data"
          description="Dashboard metrics are currently unavailable. Please try refreshing the page."
          actionLabel="Refresh"
          onAction={fetchDashboardData}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 3,
          mt: 3,
        }}
      >
        {/* Active Users Card */}
        <MetricsCard
          title="Active Users (7 Days)"
          value={metrics.activeUsersLast7Days}
          trend={metrics.activeUsersTrend}
          type="number"
        />

        {/* Total Token Usage Card */}
        <MetricsCard
          title="Total Token Usage"
          value={metrics.totalTokenUsage}
          trend={metrics.tokenUsageTrend}
          type="number"
          subtitle="Last 7 days"
        />

        {/* Memory Metrics Cards */}
        <MetricsCard
          title="Short-Term Memory"
          value={metrics.memoryMetrics.totalSTM}
          type="number"
          subtitle="Total STM usage"
        />

        <MetricsCard
          title="Long-Term Memory"
          value={metrics.memoryMetrics.totalLTM}
          type="number"
          subtitle="Total LTM usage"
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 3,
          mt: 3,
        }}
      >
        {/* Top Token Users */}
        <MetricsCard
          title="Top Token Users"
          value=""
          type="list"
          listItems={metrics.topTokenUsers.map(user => ({
            label: user.username,
            value: user.tokens.toLocaleString(),
          }))}
        />

        {/* Top STM Users */}
        <MetricsCard
          title="Top STM Users"
          value=""
          type="list"
          listItems={metrics.memoryMetrics.topSTMUsers.map(user => ({
            label: user.username,
            value: user.stm.toLocaleString(),
          }))}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
          gap: 3,
          mt: 3,
        }}
      >
        {/* Token Usage Trend Chart */}
        <TrendChart
          title="Token Usage Trend (30 Days)"
          data={tokenTrends}
          lines={[
            {
              dataKey: 'tokens',
              name: 'Tokens',
              color: '#667eea',
            },
          ]}
          yAxisLabel="Tokens"
        />

        {/* Memory Usage Trend Chart */}
        <TrendChart
          title="Memory Usage Trend (30 Days)"
          data={memoryTrends}
          lines={[
            {
              dataKey: 'stm',
              name: 'STM',
              color: '#667eea',
            },
            {
              dataKey: 'ltm',
              name: 'LTM',
              color: '#764ba2',
            },
          ]}
          yAxisLabel="Memory Usage"
        />
      </Box>

      {/* Critical Events Panel */}
      <Box sx={{ mt: 3 }}>
        <CriticalEventsPanel events={metrics.criticalEvents} />
      </Box>
    </Layout>
  );
};
