import { DataService } from './dataService';
import { DummyDataProvider } from '../providers/dummyDataProvider';
import type { IDataProvider } from '../types';

/**
 * Data provider type
 */
export type DataProviderType = 'dummy' | 'postgres';

/**
 * Configuration for data service factory
 */
export interface DataServiceConfig {
  providerType: DataProviderType;
  retryConfig?: {
    maxRetries?: number;
    retryDelay?: number;
    retryableErrors?: string[];
  };
  // Future: Add PostgreSQL connection config
  postgresConfig?: {
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
  };
}

/**
 * Singleton instance of DataService
 */
let dataServiceInstance: DataService | null = null;

/**
 * Create a data provider based on configuration
 */
function createDataProvider(config: DataServiceConfig): IDataProvider {
  switch (config.providerType) {
    case 'dummy':
      return new DummyDataProvider();
    
    case 'postgres':
      // TODO: Implement PostgreSQL data provider
      // return new PostgresDataProvider(config.postgresConfig);
      throw new Error(
        'PostgreSQL data provider not yet implemented. Use "dummy" provider for now.'
      );
    
    default:
      throw new Error(`Unknown provider type: ${config.providerType}`);
  }
}

/**
 * Initialize the data service with configuration
 * This should be called once at application startup
 */
export function initializeDataService(config: DataServiceConfig): DataService {
  const provider = createDataProvider(config);
  dataServiceInstance = new DataService(provider, config.retryConfig);
  return dataServiceInstance;
}

/**
 * Get the singleton instance of DataService
 * Throws error if not initialized
 */
export function getDataService(): DataService {
  if (!dataServiceInstance) {
    throw new Error(
      'DataService not initialized. Call initializeDataService() first.'
    );
  }
  return dataServiceInstance;
}

/**
 * Reset the data service instance (useful for testing)
 */
export function resetDataService(): void {
  dataServiceInstance = null;
}

/**
 * Create a data service with default dummy provider
 * Useful for quick setup and testing
 */
export function createDefaultDataService(): DataService {
  return initializeDataService({
    providerType: 'dummy',
    retryConfig: {
      maxRetries: 3,
      retryDelay: 1000,
    },
  });
}
