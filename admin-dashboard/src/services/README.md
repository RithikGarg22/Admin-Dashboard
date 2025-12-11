# Data Service Layer

This directory contains the data service abstraction layer that wraps data providers with error handling, retry logic, and caching.

## Architecture

```
DataService (abstraction layer)
    ↓
IDataProvider (interface)
    ↓
DummyDataProvider | PostgresDataProvider (implementations)
```

## Usage

### Initialize the Data Service

At application startup (e.g., in `main.tsx` or `App.tsx`):

```typescript
import { initializeDataService } from './services';

// Initialize with dummy data provider
initializeDataService({
  providerType: 'dummy',
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
  },
});
```

### Use the Data Service in Components

```typescript
import { getDataService } from './services';

function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const dataService = getDataService();
        const data = await dataService.getDashboardMetrics();
        setMetrics(data);
      } catch (err: any) {
        setError(err.message);
      }
    };

    loadMetrics();
  }, []);

  // Render component...
}
```

### Quick Setup for Testing

```typescript
import { createDefaultDataService } from './services';

// Creates a data service with default dummy provider
const dataService = createDefaultDataService();
```

## Features

### Error Handling

The DataService wraps all provider calls with error handling and provides consistent error types:

```typescript
try {
  await dataService.getDashboardMetrics();
} catch (error) {
  if (error instanceof DataServiceError) {
    console.error(`Error code: ${error.code}`);
    console.error(`Message: ${error.message}`);
    console.error(`Original error:`, error.originalError);
  }
}
```

### Retry Logic

Failed operations are automatically retried with exponential backoff:

- Default: 3 retries
- Configurable retry delay (default: 1000ms)
- Exponential backoff: delay × 2^attempt
- Only retries on specific error types (network errors, timeouts, server errors)

### Caching

Frequently accessed data is cached to reduce unnecessary API calls:

- Dashboard metrics: 30 seconds
- Trends: 60 seconds
- User lists: 2 minutes
- Configuration: 5 minutes

Cache is automatically invalidated on updates:

```typescript
// This will invalidate the model-configs cache
await dataService.updateModelConfig(id, config);

// Next call will fetch fresh data
const configs = await dataService.getModelConfigs();
```

Manual cache clearing:

```typescript
// Clear specific cache entry
dataService.clearCache('dashboard-metrics');

// Clear entire cache
dataService.clearCache();
```

## Switching to PostgreSQL

When ready to integrate with PostgreSQL:

1. Implement `PostgresDataProvider` class that implements `IDataProvider`
2. Update the factory in `dataServiceFactory.ts`:

```typescript
case 'postgres':
  return new PostgresDataProvider(config.postgresConfig);
```

3. Update initialization:

```typescript
initializeDataService({
  providerType: 'postgres',
  postgresConfig: {
    host: 'localhost',
    port: 5432,
    database: 'rm_chatbot',
    username: 'admin',
    password: 'password',
  },
});
```

The rest of the application code remains unchanged!

## Configuration Options

```typescript
interface DataServiceConfig {
  providerType: 'dummy' | 'postgres';
  retryConfig?: {
    maxRetries?: number;        // Default: 3
    retryDelay?: number;        // Default: 1000ms
    retryableErrors?: string[]; // Default: ['NETWORK_ERROR', 'TIMEOUT_ERROR', 'SERVER_ERROR']
  };
  postgresConfig?: {
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
  };
}
```
