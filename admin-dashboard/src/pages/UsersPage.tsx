import React, { useState } from 'react';
import { Typography, Box, Tabs, Tab, Paper } from '@mui/material';
import { Layout } from '../components/common/Layout';
import { UserManagement } from '../components/users/UserManagement';
import { FeedbackView } from '../components/users/FeedbackView';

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
      id={`users-tabpanel-${index}`}
      aria-labelledby={`users-tab-${index}`}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

export const UsersPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Layout>
      <Typography variant="h4" component="h1" gutterBottom>
        Users & Feedback
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Manage users and view feedback from the RM-Chatbot application
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="users tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="User Management" id="users-tab-0" aria-controls="users-tabpanel-0" />
          <Tab label="User Feedback" id="users-tab-1" aria-controls="users-tabpanel-1" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          <TabPanel value={tabValue} index={0}>
            <UserManagement />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <FeedbackView />
          </TabPanel>
        </Box>
      </Paper>
    </Layout>
  );
};
