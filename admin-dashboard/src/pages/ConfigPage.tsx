import React, { useState } from 'react';
import {
  Box,
  Container,
  Tabs,
  Tab,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import { FrameworkConfig } from '../components/config/FrameworkConfig';
import { MemoryConfigToggle } from '../components/config/MemoryConfigToggle';
import { AgentConfig } from '../components/config/AgentConfig';
import { ToolMCPConfig } from '../components/config/ToolMCPConfig';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

export const ConfigPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCloseDialog = () => {
    setConfirmDialog({
      open: false,
      title: '',
      message: '',
      onConfirm: () => {},
    });
  };

  const handleConfirm = () => {
    confirmDialog.onConfirm();
    handleCloseDialog();
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Configuration Management
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Manage system configurations, models, agents, and integrations
        </Typography>

        <Paper sx={{ mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
              <Tab label="Framework & Models" />
              <Tab label="Memory Configuration" />
              <Tab label="Agents" />
              <Tab label="Tools & MCPs" />
            </Tabs>
          </Box>

          <Box sx={{ p: 3 }}>
            <TabPanel value={tabValue} index={0}>
              <FrameworkConfig />
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <MemoryConfigToggle />
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <AgentConfig />
            </TabPanel>

            <TabPanel value={tabValue} index={3}>
              <ToolMCPConfig />
            </TabPanel>
          </Box>
        </Paper>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onClose={handleCloseDialog}>
        <DialogTitle>{confirmDialog.title}</DialogTitle>
        <DialogContent>
          <Typography>{confirmDialog.message}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleConfirm} variant="contained" color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
