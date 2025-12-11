import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
  Collapse,
  Tabs,
  Tab,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { ToolMCPConfig as ToolMCPConfigType } from '../../types';
import { getDataService } from '../../services/dataServiceFactory';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

export const ToolMCPConfig: React.FC = () => {
  const [toolsMCPs, setToolsMCPs] = useState<ToolMCPConfigType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const dataService = getDataService();

  useEffect(() => {
    loadToolsMCPs();
  }, []);

  const loadToolsMCPs = async () => {
    try {
      setLoading(true);
      setError(null);
      const configs = await dataService.getToolsMCPs();
      setToolsMCPs(configs);
    } catch (err) {
      setError('Failed to load tools and MCPs configurations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      setError(null);
      await dataService.toggleToolMCP(id, !currentStatus);
      
      setToolsMCPs(prev =>
        prev.map(item =>
          item.id === id ? { ...item, isActive: !currentStatus } : item
        )
      );

      setSuccess(`${!currentStatus ? 'Enabled' : 'Disabled'} successfully`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to toggle status');
      console.error(err);
    }
  };

  const handleExpandToggle = (itemId: string) => {
    setExpandedItem(expandedItem === itemId ? null : itemId);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const renderConfigDetails = (config: Record<string, any>) => {
    return (
      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Configuration Details
        </Typography>
        <Box
          sx={{
            backgroundColor: '#f5f5f5',
            p: 2,
            borderRadius: 1,
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            maxHeight: '200px',
            overflow: 'auto',
          }}
        >
          <pre style={{ margin: 0 }}>{JSON.stringify(config, null, 2)}</pre>
        </Box>
      </Box>
    );
  };

  const renderItems = (type: 'tool' | 'mcp') => {
    const filteredItems = toolsMCPs.filter(item => item.type === type);

    if (filteredItems.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No {type === 'tool' ? 'tools' : 'MCPs'} configured
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filteredItems.map((item) => (
          <Card key={item.id}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h6">{item.name}</Typography>
                      <Chip
                        label={item.isActive ? 'Active' : 'Inactive'}
                        color={item.isActive ? 'success' : 'default'}
                        size="small"
                      />
                      <Chip
                        label={item.type.toUpperCase()}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Switch
                      checked={item.isActive}
                      onChange={() => handleToggle(item.id, item.isActive)}
                      color="primary"
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleExpandToggle(item.id)}
                    >
                      {expandedItem === item.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Box>
                </Box>

                <Collapse in={expandedItem === item.id}>
                  <Box sx={{ pt: 2, borderTop: '1px solid #e0e0e0', mt: 2 }}>
                    {renderConfigDetails(item.config)}
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
        ))}
      </Box>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  const toolsCount = toolsMCPs.filter(item => item.type === 'tool').length;
  const mcpsCount = toolsMCPs.filter(item => item.type === 'mcp').length;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Tools & MCP Configuration
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Manage tools and Model Context Protocol (MCP) integrations
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Tools (${toolsCount})`} />
          <Tab label={`MCPs (${mcpsCount})`} />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        {renderItems('tool')}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        {renderItems('mcp')}
      </TabPanel>
    </Box>
  );
};
