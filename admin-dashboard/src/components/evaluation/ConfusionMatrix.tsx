import React, { useMemo } from 'react';
import { Paper, Typography, Box, Tooltip } from '@mui/material';
import type { ConfusionMatrixData } from '../../types';

interface ConfusionMatrixProps {
  data: ConfusionMatrixData[];
}

export const ConfusionMatrix: React.FC<ConfusionMatrixProps> = ({ data }) => {
  // Extract unique categories
  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>();
    data.forEach(item => {
      uniqueCategories.add(item.predicted);
      uniqueCategories.add(item.actual);
    });
    return Array.from(uniqueCategories).sort();
  }, [data]);

  // Create matrix structure
  const matrix = useMemo(() => {
    const matrixMap = new Map<string, number>();
    data.forEach(item => {
      const key = `${item.actual}-${item.predicted}`;
      matrixMap.set(key, item.count);
    });

    return categories.map(actual =>
      categories.map(predicted => {
        const key = `${actual}-${predicted}`;
        return matrixMap.get(key) || 0;
      })
    );
  }, [data, categories]);

  // Calculate metrics
  const metrics = useMemo(() => {
    let totalCorrect = 0;
    let totalSamples = 0;
    const categoryMetrics: Record<string, { tp: number; fp: number; fn: number }> = {};

    categories.forEach(category => {
      categoryMetrics[category] = { tp: 0, fp: 0, fn: 0 };
    });

    data.forEach(item => {
      totalSamples += item.count;
      
      if (item.predicted === item.actual) {
        totalCorrect += item.count;
        categoryMetrics[item.actual].tp += item.count;
      } else {
        categoryMetrics[item.predicted].fp += item.count;
        categoryMetrics[item.actual].fn += item.count;
      }
    });

    const accuracy = totalSamples > 0 ? (totalCorrect / totalSamples) * 100 : 0;

    const categoryStats = categories.map(category => {
      const { tp, fp, fn } = categoryMetrics[category];
      const precision = tp + fp > 0 ? (tp / (tp + fp)) * 100 : 0;
      const recall = tp + fn > 0 ? (tp / (tp + fn)) * 100 : 0;
      
      return {
        category,
        precision,
        recall,
      };
    });

    return { accuracy, categoryStats };
  }, [data, categories]);

  // Find max value for color scaling
  const maxValue = useMemo(() => {
    return Math.max(...matrix.flat());
  }, [matrix]);

  // Get color based on value
  const getColor = (value: number, isCorrect: boolean): string => {
    const intensity = maxValue > 0 ? value / maxValue : 0;
    
    if (isCorrect) {
      // Green shades for correct predictions
      const greenValue = Math.floor(255 - intensity * 100);
      return `rgb(${greenValue}, 255, ${greenValue})`;
    } else {
      // Red shades for incorrect predictions
      const redValue = Math.floor(255 - intensity * 150);
      return `rgb(255, ${redValue}, ${redValue})`;
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Confusion Matrix
      </Typography>
      
      <Box sx={{ overflowX: 'auto', mb: 3 }}>
        <Box sx={{ display: 'inline-block', minWidth: '100%' }}>
          {/* Header row */}
          <Box sx={{ display: 'flex', mb: 1 }}>
            <Box sx={{ width: 120, flexShrink: 0 }} />
            <Box sx={{ flex: 1, textAlign: 'center' }}>
              <Typography variant="subtitle2" color="text.secondary">
                Predicted
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex' }}>
            {/* Y-axis label */}
            <Box
              sx={{
                width: 120,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{
                  transform: 'rotate(-90deg)',
                  whiteSpace: 'nowrap',
                }}
              >
                Actual
              </Typography>
            </Box>

            {/* Matrix grid */}
            <Box sx={{ flex: 1 }}>
              {/* Column headers */}
              <Box sx={{ display: 'flex', mb: 1 }}>
                {categories.map(category => (
                  <Box
                    key={category}
                    sx={{
                      flex: 1,
                      textAlign: 'center',
                      minWidth: 80,
                      px: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight="bold">
                      {category}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {/* Matrix rows */}
              {matrix.map((row, rowIndex) => (
                <Box key={categories[rowIndex]} sx={{ display: 'flex', mb: 0.5 }}>
                  {/* Row header */}
                  <Box
                    sx={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      minWidth: 80,
                      px: 1,
                    }}
                  >
                    <Typography variant="body2" fontWeight="bold">
                      {categories[rowIndex]}
                    </Typography>
                  </Box>

                  {/* Matrix cells */}
                  {row.map((value, colIndex) => {
                    const isCorrect = rowIndex === colIndex;
                    return (
                      <Tooltip
                        key={colIndex}
                        title={`Actual: ${categories[rowIndex]}, Predicted: ${categories[colIndex]}, Count: ${value}`}
                      >
                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 80,
                            height: 60,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: getColor(value, isCorrect),
                            border: '1px solid #ddd',
                            cursor: 'pointer',
                            transition: 'transform 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              zIndex: 1,
                            },
                          }}
                        >
                          <Typography variant="body1" fontWeight="bold">
                            {value}
                          </Typography>
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Metrics summary */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle1" gutterBottom fontWeight="bold">
          Performance Metrics
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 2 }}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Overall Accuracy
            </Typography>
            <Typography variant="h5" color="primary">
              {metrics.accuracy.toFixed(2)}%
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
          {metrics.categoryStats.map(stat => (
            <Box key={stat.category} sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                {stat.category}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">
                  Precision:
                </Typography>
                <Typography variant="body2" fontWeight="bold">
                  {stat.precision.toFixed(2)}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Recall:
                </Typography>
                <Typography variant="body2" fontWeight="bold">
                  {stat.recall.toFixed(2)}%
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
};
