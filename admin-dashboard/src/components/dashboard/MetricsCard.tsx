import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

export interface MetricsCardProps {
  title: string;
  value: string | number;
  trend?: number;
  type?: 'number' | 'percentage' | 'list';
  listItems?: Array<{ label: string; value: string | number }>;
  subtitle?: string;
}

export const MetricsCard: React.FC<MetricsCardProps> = React.memo(({
  title,
  value,
  trend,
  type = 'number',
  listItems,
  subtitle,
}) => {
  const renderTrendIndicator = () => {
    if (trend === undefined || trend === 0) return null;

    const isPositive = trend > 0;
    const color = isPositive ? 'success' : 'error';
    const Icon = isPositive ? TrendingUpIcon : TrendingDownIcon;

    return (
      <Chip
        icon={<Icon />}
        label={`${isPositive ? '+' : ''}${trend.toFixed(1)}%`}
        color={color}
        size="small"
        sx={{ ml: 1 }}
      />
    );
  };

  const renderValue = () => {
    switch (type) {
      case 'percentage':
        return (
          <Typography 
            variant="h3" 
            component="div" 
            sx={{ 
              fontWeight: 'bold', 
              color: 'primary.main',
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
              wordBreak: 'break-word',
              overflowWrap: 'break-word'
            }}
          >
            {value}%
          </Typography>
        );
      case 'list':
        return (
          <Box sx={{ mt: 2 }}>
            {listItems?.map((item, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  py: 1,
                  borderBottom: index < listItems.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                  {item.label}
                </Typography>
                <Typography variant="body2" fontWeight="medium" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>
        );
      default:
        return (
          <Typography 
            variant="h3" 
            component="div" 
            sx={{ 
              fontWeight: 'bold', 
              color: 'primary.main',
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
              wordBreak: 'break-word',
              overflowWrap: 'break-word'
            }}
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
          </Typography>
        );
    }
  };

  return (
    <Card sx={{ height: '100%', boxShadow: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
          <Typography 
            variant="h6" 
            component="div" 
            color="text.secondary"
            sx={{ 
              fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' },
              wordBreak: 'break-word'
            }}
          >
            {title}
          </Typography>
          {type !== 'list' && renderTrendIndicator()}
        </Box>
        <Box sx={{ overflow: 'hidden' }}>
          {renderValue()}
        </Box>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
});
