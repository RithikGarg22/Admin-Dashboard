import { Box, Skeleton, Paper } from '@mui/material';

export const TableLoadingSkeleton = () => (
  <Paper sx={{ p: 2 }}>
    <Skeleton variant="text" width="30%" height={40} sx={{ mb: 2 }} />
    {[...Array(5)].map((_, index) => (
      <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Skeleton variant="rectangular" width="20%" height={40} />
        <Skeleton variant="rectangular" width="30%" height={40} />
        <Skeleton variant="rectangular" width="25%" height={40} />
        <Skeleton variant="rectangular" width="25%" height={40} />
      </Box>
    ))}
  </Paper>
);

export const CardLoadingSkeleton = () => (
  <Paper sx={{ p: 3 }}>
    <Skeleton variant="text" width="40%" height={30} sx={{ mb: 2 }} />
    <Skeleton variant="rectangular" width="100%" height={100} sx={{ mb: 2 }} />
    <Skeleton variant="text" width="60%" height={20} />
  </Paper>
);

export const ChartLoadingSkeleton = () => (
  <Paper sx={{ p: 3 }}>
    <Skeleton variant="text" width="30%" height={30} sx={{ mb: 2 }} />
    <Skeleton variant="rectangular" width="100%" height={300} />
  </Paper>
);

export const ListLoadingSkeleton = () => (
  <Paper sx={{ p: 2 }}>
    {[...Array(8)].map((_, index) => (
      <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Skeleton variant="circular" width={40} height={40} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" height={20} />
          <Skeleton variant="text" width="40%" height={16} />
        </Box>
      </Box>
    ))}
  </Paper>
);

export const FormLoadingSkeleton = () => (
  <Paper sx={{ p: 3 }}>
    <Skeleton variant="text" width="40%" height={30} sx={{ mb: 3 }} />
    {[...Array(4)].map((_, index) => (
      <Box key={index} sx={{ mb: 3 }}>
        <Skeleton variant="text" width="20%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="rectangular" width="100%" height={56} />
      </Box>
    ))}
    <Skeleton variant="rectangular" width="30%" height={42} sx={{ mt: 2 }} />
  </Paper>
);
