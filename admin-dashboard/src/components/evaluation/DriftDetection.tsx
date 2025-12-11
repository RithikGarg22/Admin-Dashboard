import React, { useMemo } from 'react';
import { Paper, Typography, Box, Chip } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import type { DriftMetric } from '../../types';

interface DriftDetectionProps {
  data: DriftMetric[];
}

export const DriftDetection: React.FC<DriftDetectionProps> = ({ data }) => {
  // Prepare chart data
  const chartData = useMemo(() => {
    return data.map(metric => ({
      metric: metric.metric.replace(/_/g, ' '),
      baseline: (metric.baseline * 100).toFixed(2),
      current: (metric.current * 100).toFixed(2),
    }));
  }, [data]);

  // Calculate drift status
  const getDriftStatus = (drift: number): { severity: 'success' | 'warning' | 'error'; label: string; IconComponent: typeof TrendingFlatIcon } => {
    const absDrift = Math.abs(drift);
    
    if (absDrift < 0.05) {
      return {
        severity: 'success',
        label: 'Stable',
        IconComponent: TrendingFlatIcon,
      };
    } else if (absDrift < 0.15) {
      return {
        severity: 'warning',
        label: 'Minor Drift',
        IconComponent: drift > 0 ? TrendingUpIcon : TrendingDownIcon,
      };
    } else {
      return {
        severity: 'error',
        label: 'Significant Drift',
        IconComponent: drift > 0 ? TrendingUpIcon : TrendingDownIcon,
      };
    }
  };

  // Format metric name for display
  const formatMetricName = (metric: string): string => {
    return metric
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Drift Detection
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Monitor changes in model behavior and data distribution over time
      </Typography>

      {/* Drift metrics cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 2, mb: 4 }}>
        {data.map(metric => {
          const status = getDriftStatus(metric.drift);
          const driftPercentage = (metric.drift * 100).toFixed(2);
          const isPositive = metric.drift > 0;
          const IconComponent = status.IconComponent;

          return (
            <Box
              key={metric.metric}
              sx={{
                p: 2,
                border: '1px solid #e0e0e0',
                borderRadius: 1,
                backgroundColor: '#fafafa',
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  {formatMetricName(metric.metric)}
                </Typography>
                <Chip
                  label={status.label}
                  color={status.severity}
                  size="small"
                  icon={<IconComponent fontSize="small" />}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Baseline
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {(metric.baseline * 100).toFixed(2)}%
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Current
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {(metric.current * 100).toFixed(2)}%
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mt: 1,
                  pt: 1,
                  borderTop: '1px solid #e0e0e0',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Drift:
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  sx={{
                    color: isPositive ? 'success.main' : 'error.main',
                  }}
                >
                  {isPositive ? '+' : ''}{driftPercentage}%
                </Typography>
                {isPositive ? (
                  <TrendingUpIcon fontSize="small" color="success" />
                ) : (
                  <TrendingDownIcon fontSize="small" color="error" />
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Drift visualization chart */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="subtitle1" gutterBottom fontWeight="bold">
          Baseline vs Current Comparison
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="metric"
              angle={-45}
              textAnchor="end"
              height={100}
              interval={0}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              label={{ value: 'Value (%)', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              formatter={(value: number) => `${value}%`}
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="baseline"
              stroke="#8884d8"
              strokeWidth={2}
              name="Baseline"
              dot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="current"
              stroke="#82ca9d"
              strokeWidth={2}
              name="Current"
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>

      {/* Threshold indicators */}
      <Box sx={{ mt: 3, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
        <Typography variant="subtitle2" gutterBottom fontWeight="bold">
          Drift Thresholds
        </Typography>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: 'success.main',
              }}
            />
            <Typography variant="body2">
              Stable: &lt; 5% drift
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: 'warning.main',
              }}
            />
            <Typography variant="body2">
              Minor Drift: 5-15% drift
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: 'error.main',
              }}
            />
            <Typography variant="body2">
              Significant Drift: &gt; 15% drift
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};
