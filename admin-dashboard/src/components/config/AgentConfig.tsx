import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Collapse,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { AgentConfig as AgentConfigType } from '../../types';
import { getDataService } from '../../services/dataServiceFactory';

export const AgentConfig: React.FC = () => {
  const [agents, setAgents] = useState<AgentConfigType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const [newAgent, setNewAgent] = useState({
    name: '',
    description: '',
    capabilities: '',
  });

  const dataService = getDataService();

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      setError(null);
      const agentConfigs = await dataService.getAgents();
      setAgents(agentConfigs);
    } catch (err) {
      setError('Failed to load agent configurations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      setError(null);
      await dataService.toggleAgent(id, !currentStatus);
      
      setAgents(prev =>
        prev.map(agent =>
          agent.id === id ? { ...agent, isActive: !currentStatus } : agent
        )
      );

      setSuccess(`Agent ${!currentStatus ? 'enabled' : 'disabled'} successfully`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to toggle agent status');
      console.error(err);
    }
  };

  const handleAddAgent = async () => {
    if (!newAgent.name.trim() || !newAgent.description.trim()) {
      setError('Name and description are required');
      return;
    }

    try {
      setError(null);
      const capabilities = newAgent.capabilities
        .split(',')
        .map(c => c.trim())
        .filter(c => c.length > 0);

      const addedAgent = await dataService.addAgent({
        name: newAgent.name,
        description: newAgent.description,
        isActive: true,
        capabilities,
      });

      setAgents(prev => [...prev, addedAgent]);
      setSuccess('Agent added successfully');
      setOpenDialog(false);
      setNewAgent({ name: '', description: '', capabilities: '' });

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to add agent');
      console.error(err);
    }
  };

  const handleExpandToggle = (agentId: string) => {
    setExpandedAgent(expandedAgent === agentId ? null : agentId);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h5" gutterBottom>
            Agent Configuration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage agents and their capabilities
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Add New Agent
        </Button>
      </Box>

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

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {agents.map((agent) => (
          <Card key={agent.id}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h6">{agent.name}</Typography>
                      <Chip
                        label={agent.isActive ? 'Active' : 'Inactive'}
                        color={agent.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {agent.description}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Switch
                      checked={agent.isActive}
                      onChange={() => handleToggle(agent.id, agent.isActive)}
                      color="primary"
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleExpandToggle(agent.id)}
                    >
                      {expandedAgent === agent.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Box>
                </Box>

                <Collapse in={expandedAgent === agent.id}>
                  <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #e0e0e0' }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Capabilities
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                      {agent.capabilities.map((capability, index) => (
                        <Chip key={index} label={capability} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
        ))}
      </Box>

      {/* Add Agent Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Agent</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Agent Name"
              fullWidth
              value={newAgent.name}
              onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
              required
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={newAgent.description}
              onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
              required
            />
            <TextField
              label="Capabilities (comma-separated)"
              fullWidth
              value={newAgent.capabilities}
              onChange={(e) => setNewAgent({ ...newAgent, capabilities: e.target.value })}
              helperText="Enter capabilities separated by commas"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddAgent} variant="contained" color="primary">
            Add Agent
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
