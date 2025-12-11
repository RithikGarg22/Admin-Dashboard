import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import type { ModelConfig } from '../../types';
import { getDataService } from '../../services/dataServiceFactory';

export const FrameworkConfig: React.FC = () => {
  const [modelConfigs, setModelConfigs] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedConfig, setEditedConfig] = useState<Partial<ModelConfig>>({});

  const dataService = getDataService();

  useEffect(() => {
    loadModelConfigs();
  }, []);

  const loadModelConfigs = async () => {
    try {
      setLoading(true);
      setError(null);
      const configs = await dataService.getModelConfigs();
      setModelConfigs(configs);
    } catch (err) {
      setError('Failed to load model configurations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (config: ModelConfig) => {
    setEditingId(config.id);
    setEditedConfig({
      modelName: config.modelName,
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      topP: config.topP,
    });
    setSuccess(null);
    setError(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditedConfig({});
    setError(null);
  };

  const handleSave = async (id: string) => {
    try {
      // Validation
      if (editedConfig.temperature !== undefined && (editedConfig.temperature < 0 || editedConfig.temperature > 2)) {
        setError('Temperature must be between 0 and 2');
        return;
      }
      if (editedConfig.maxTokens !== undefined && (editedConfig.maxTokens < 1 || editedConfig.maxTokens > 100000)) {
        setError('Max tokens must be between 1 and 100000');
        return;
      }
      if (editedConfig.topP !== undefined && (editedConfig.topP < 0 || editedConfig.topP > 1)) {
        setError('Top P must be between 0 and 1');
        return;
      }

      setError(null);
      await dataService.updateModelConfig(id, editedConfig);
      
      // Update local state
      setModelConfigs(prev =>
        prev.map(config =>
          config.id === id ? { ...config, ...editedConfig } : config
        )
      );

      setSuccess('Configuration updated successfully');
      setEditingId(null);
      setEditedConfig({});

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to update configuration');
      console.error(err);
    }
  };

  const handleFieldChange = (field: keyof ModelConfig, value: string) => {
    const numericFields = ['temperature', 'maxTokens', 'topP'];
    setEditedConfig(prev => ({
      ...prev,
      [field]: numericFields.includes(field) ? parseFloat(value) : value,
    }));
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
      <Typography variant="h5" gutterBottom>
        Framework Configuration
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Configure model selection and parameters for different use cases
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

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {modelConfigs.map((config) => {
          const isEditing = editingId === config.id;

          return (
            <Card key={config.id}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {config.useCase}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Model Name
                    </Typography>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        value={editedConfig.modelName ?? config.modelName}
                        onChange={(e) => handleFieldChange('modelName', e.target.value)}
                      />
                    ) : (
                      <Typography variant="body1">{config.modelName}</Typography>
                    )}
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Temperature
                    </Typography>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        inputProps={{ min: 0, max: 2, step: 0.1 }}
                        value={editedConfig.temperature ?? config.temperature}
                        onChange={(e) => handleFieldChange('temperature', e.target.value)}
                      />
                    ) : (
                      <Typography variant="body1">{config.temperature}</Typography>
                    )}
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Max Tokens
                    </Typography>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        inputProps={{ min: 1, max: 100000, step: 100 }}
                        value={editedConfig.maxTokens ?? config.maxTokens}
                        onChange={(e) => handleFieldChange('maxTokens', e.target.value)}
                      />
                    ) : (
                      <Typography variant="body1">{config.maxTokens.toLocaleString()}</Typography>
                    )}
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Top P
                    </Typography>
                    {isEditing ? (
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        inputProps={{ min: 0, max: 1, step: 0.05 }}
                        value={editedConfig.topP ?? config.topP}
                        onChange={(e) => handleFieldChange('topP', e.target.value)}
                      />
                    ) : (
                      <Typography variant="body1">{config.topP}</Typography>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    {isEditing ? (
                      <>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => handleSave(config.id)}
                        >
                          Save
                        </Button>
                        <Button variant="outlined" onClick={handleCancel}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => handleEdit(config)}
                      >
                        Edit
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
          );
        })}
      </Box>
    </Box>
  );
};
