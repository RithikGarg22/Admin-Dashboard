import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import type { MemoryConfig } from '../../types';
import { getDataService } from '../../services/dataServiceFactory';

export const MemoryConfigToggle: React.FC = () => {
  const [config, setConfig] = useState<MemoryConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedConfig, setEditedConfig] = useState<MemoryConfig | null>(null);

  const dataService = getDataService();

  useEffect(() => {
    loadMemoryConfig();
  }, []);

  const loadMemoryConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      const memoryConfig = await dataService.getMemoryConfig();
      setConfig(memoryConfig);
      setEditedConfig(memoryConfig);
    } catch (err) {
      setError('Failed to load memory configuration');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (field: 'stmEnabled' | 'ltmEnabled') => {
    if (editedConfig) {
      setEditedConfig({
        ...editedConfig,
        [field]: !editedConfig[field],
      });
    }
  };

  const handleSizeChange = (field: 'stmMaxSize' | 'ltmMaxSize', value: string) => {
    if (editedConfig) {
      const numValue = parseInt(value, 10);
      if (!isNaN(numValue) && numValue > 0) {
        setEditedConfig({
          ...editedConfig,
          [field]: numValue,
        });
      }
    }
  };

  const handleSave = async () => {
    if (!editedConfig) return;

    try {
      // Validation
      if (editedConfig.stmMaxSize < 1 || editedConfig.stmMaxSize > 1000000) {
        setError('STM max size must be between 1 and 1,000,000');
        return;
      }
      if (editedConfig.ltmMaxSize < 1 || editedConfig.ltmMaxSize > 10000000) {
        setError('LTM max size must be between 1 and 10,000,000');
        return;
      }

      setError(null);
      await dataService.updateMemoryConfig(editedConfig);
      setConfig(editedConfig);
      setSuccess('Memory configuration updated successfully');
      setIsEditing(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to update memory configuration');
      console.error(err);
    }
  };

  const handleCancel = () => {
    setEditedConfig(config);
    setIsEditing(false);
    setError(null);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (!config || !editedConfig) {
    return (
      <Alert severity="error">Failed to load memory configuration</Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Memory Configuration
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Configure short-term memory (STM) and long-term memory (LTM) settings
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

      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            {/* Short-Term Memory */}
            <Box>
                <Typography variant="h6" gutterBottom>
                  Short-Term Memory (STM)
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <FormControlLabel
                  control={
                    <Switch
                      checked={editedConfig.stmEnabled}
                      onChange={() => handleToggle('stmEnabled')}
                      disabled={!isEditing}
                      color="primary"
                    />
                  }
                  label={editedConfig.stmEnabled ? 'Enabled' : 'Disabled'}
                />

                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Max Size (tokens)
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      inputProps={{ min: 1, max: 1000000, step: 1000 }}
                      value={editedConfig.stmMaxSize}
                      onChange={(e) => handleSizeChange('stmMaxSize', e.target.value)}
                    />
                  ) : (
                    <Typography variant="body1">
                      {editedConfig.stmMaxSize.toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </Box>

            {/* Long-Term Memory */}
            <Box>
                <Typography variant="h6" gutterBottom>
                  Long-Term Memory (LTM)
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <FormControlLabel
                  control={
                    <Switch
                      checked={editedConfig.ltmEnabled}
                      onChange={() => handleToggle('ltmEnabled')}
                      disabled={!isEditing}
                      color="primary"
                    />
                  }
                  label={editedConfig.ltmEnabled ? 'Enabled' : 'Disabled'}
                />

                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Max Size (tokens)
                  </Typography>
                  {isEditing ? (
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      inputProps={{ min: 1, max: 10000000, step: 10000 }}
                      value={editedConfig.ltmMaxSize}
                      onChange={(e) => handleSizeChange('ltmMaxSize', e.target.value)}
                    />
                  ) : (
                    <Typography variant="body1">
                      {editedConfig.ltmMaxSize.toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
            {isEditing ? (
              <>
                <Button variant="contained" color="primary" onClick={handleSave}>
                  Save Changes
                </Button>
                <Button variant="outlined" onClick={handleCancel}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="outlined" color="primary" onClick={() => setIsEditing(true)}>
                Edit Configuration
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
