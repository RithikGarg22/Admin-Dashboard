import type {
  IDataProvider,
  User,
  AuthState,
  DashboardMetrics,
  TokenMetrics,
  MemoryMetrics,
  WorkflowLog,
  GuardrailViolation,
  LLMJudgeScore,
  ChatSession,
  ChatMessage,
  ModelConfig,
  MemoryConfig,
  AgentConfig,
  ToolMCPConfig,
  ConfusionMatrixData,
  DriftMetric,
  UserFeedback,
  GroundingViolation,
  RetryEvent,
  CategorizedLog,
} from '../types';

/**
 * Error class for data service errors
 */
export class DataServiceError extends Error {
  code: string;
  originalError?: any;

  constructor(
    code: string,
    message: string,
    originalError?: any
  ) {
    super(message);
    this.name = 'DataServiceError';
    this.code = code;
    this.originalError = originalError;
  }
}

/**
 * Cache entry with expiration
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

/**
 * Configuration for retry logic
 */
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  retryableErrors: string[];
}

/**
 * DataService wraps IDataProvider with error handling, retry logic, and caching
 */
export class DataService {
  private provider: IDataProvider;
  private cache: Map<string, CacheEntry<any>>;
  private retryConfig: RetryConfig;

  constructor(
    provider: IDataProvider,
    retryConfig: Partial<RetryConfig> = {}
  ) {
    this.provider = provider;
    this.cache = new Map();
    this.retryConfig = {
      maxRetries: retryConfig.maxRetries ?? 3,
      retryDelay: retryConfig.retryDelay ?? 1000,
      retryableErrors: retryConfig.retryableErrors ?? [
        'NETWORK_ERROR',
        'TIMEOUT_ERROR',
        'SERVER_ERROR',
      ],
    };
  }

  /**
   * Execute a function with retry logic
   */
  private async withRetry<T>(
    fn: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= this.retryConfig.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error: any) {
        lastError = error;

        // Don't retry if this is the last attempt
        if (attempt === this.retryConfig.maxRetries) {
          break;
        }

        // Check if error is retryable
        const isRetryable = this.retryConfig.retryableErrors.some(
          code => error.code === code || error.message?.includes(code)
        );

        if (!isRetryable) {
          break;
        }

        // Wait before retrying with exponential backoff
        const delay = this.retryConfig.retryDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new DataServiceError(
      'OPERATION_FAILED',
      `Failed to execute ${operationName} after ${this.retryConfig.maxRetries} retries`,
      lastError
    );
  }

  /**
   * Get data from cache or execute function and cache result
   */
  private async withCache<T>(
    cacheKey: string,
    fn: () => Promise<T>,
    ttl: number = 60000 // Default 60 seconds
  ): Promise<T> {
    // Check cache
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data as T;
    }

    // Execute function
    const data = await fn();

    // Store in cache
    this.cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      ttl,
    });

    return data;
  }

  /**
   * Clear cache entry or entire cache
   */
  public clearCache(cacheKey?: string): void {
    if (cacheKey) {
      this.cache.delete(cacheKey);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Wrap provider method with error handling
   */
  private async execute<T>(
    fn: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    try {
      return await this.withRetry(fn, operationName);
    } catch (error: any) {
      if (error instanceof DataServiceError) {
        throw error;
      }

      throw new DataServiceError(
        'UNKNOWN_ERROR',
        `Error executing ${operationName}: ${error.message}`,
        error
      );
    }
  }

  // Authentication methods
  async login(username: string, password: string): Promise<AuthState> {
    return this.execute(
      () => this.provider.login(username, password),
      'login'
    );
  }

  async logout(): Promise<void> {
    this.clearCache(); // Clear cache on logout
    return this.execute(() => this.provider.logout(), 'logout');
  }

  // Dashboard Metrics methods with caching
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    return this.withCache(
      'dashboard-metrics',
      () => this.execute(
        () => this.provider.getDashboardMetrics(),
        'getDashboardMetrics'
      ),
      30000 // Cache for 30 seconds
    );
  }

  async getTokenTrends(days: number): Promise<Array<{ date: Date; tokens: number }>> {
    return this.withCache(
      `token-trends-${days}`,
      () => this.execute(
        () => this.provider.getTokenTrends(days),
        'getTokenTrends'
      ),
      60000 // Cache for 60 seconds
    );
  }

  async getMemoryTrends(days: number): Promise<Array<{ date: Date; stm: number; ltm: number }>> {
    return this.withCache(
      `memory-trends-${days}`,
      () => this.execute(
        () => this.provider.getMemoryTrends(days),
        'getMemoryTrends'
      ),
      60000 // Cache for 60 seconds
    );
  }

  // Observability methods
  async getWorkflowLogs(sessionId?: string): Promise<WorkflowLog[]> {
    const cacheKey = sessionId ? `workflow-logs-${sessionId}` : 'workflow-logs-all';
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getWorkflowLogs(sessionId),
        'getWorkflowLogs'
      ),
      30000
    );
  }

  async getGuardrailViolations(filters?: any): Promise<GuardrailViolation[]> {
    const cacheKey = `guardrail-violations-${JSON.stringify(filters || {})}`;
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getGuardrailViolations(filters),
        'getGuardrailViolations'
      ),
      30000
    );
  }

  async getLLMJudgeScores(filters?: any): Promise<LLMJudgeScore[]> {
    const cacheKey = `llm-judge-scores-${JSON.stringify(filters || {})}`;
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getLLMJudgeScores(filters),
        'getLLMJudgeScores'
      ),
      30000
    );
  }

  async getGroundingViolations(filters?: any): Promise<GroundingViolation[]> {
    const cacheKey = `grounding-violations-${JSON.stringify(filters || {})}`;
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getGroundingViolations(filters),
        'getGroundingViolations'
      ),
      30000
    );
  }

  async getRetryEvents(filters?: any): Promise<RetryEvent[]> {
    const cacheKey = `retry-events-${JSON.stringify(filters || {})}`;
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getRetryEvents(filters),
        'getRetryEvents'
      ),
      30000
    );
  }

  async getCategorizedLogs(filters?: any): Promise<CategorizedLog[]> {
    const cacheKey = `categorized-logs-${JSON.stringify(filters || {})}`;
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getCategorizedLogs(filters),
        'getCategorizedLogs'
      ),
      30000
    );
  }

  // Chat Traceability methods
  async getUsers(): Promise<User[]> {
    return this.withCache(
      'users',
      () => this.execute(
        () => this.provider.getUsers(),
        'getUsers'
      ),
      120000 // Cache for 2 minutes
    );
  }

  async getChatSessions(userId: string): Promise<ChatSession[]> {
    return this.withCache(
      `chat-sessions-${userId}`,
      () => this.execute(
        () => this.provider.getChatSessions(userId),
        'getChatSessions'
      ),
      60000
    );
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return this.withCache(
      `chat-messages-${sessionId}`,
      () => this.execute(
        () => this.provider.getChatMessages(sessionId),
        'getChatMessages'
      ),
      60000
    );
  }

  // Token and Memory Metrics methods
  async getTokenMetricsByUser(userId: string): Promise<TokenMetrics[]> {
    return this.withCache(
      `token-metrics-user-${userId}`,
      () => this.execute(
        () => this.provider.getTokenMetricsByUser(userId),
        'getTokenMetricsByUser'
      ),
      60000
    );
  }

  async getTokenMetricsBySession(sessionId: string): Promise<TokenMetrics> {
    return this.withCache(
      `token-metrics-session-${sessionId}`,
      () => this.execute(
        () => this.provider.getTokenMetricsBySession(sessionId),
        'getTokenMetricsBySession'
      ),
      60000
    );
  }

  async getMemoryMetricsByUser(userId: string): Promise<MemoryMetrics[]> {
    return this.withCache(
      `memory-metrics-user-${userId}`,
      () => this.execute(
        () => this.provider.getMemoryMetricsByUser(userId),
        'getMemoryMetricsByUser'
      ),
      60000
    );
  }

  // Configuration methods (invalidate cache on updates)
  async getModelConfigs(): Promise<ModelConfig[]> {
    return this.withCache(
      'model-configs',
      () => this.execute(
        () => this.provider.getModelConfigs(),
        'getModelConfigs'
      ),
      300000 // Cache for 5 minutes
    );
  }

  async updateModelConfig(id: string, config: Partial<ModelConfig>): Promise<void> {
    await this.execute(
      () => this.provider.updateModelConfig(id, config),
      'updateModelConfig'
    );
    this.clearCache('model-configs');
  }

  async getMemoryConfig(): Promise<MemoryConfig> {
    return this.withCache(
      'memory-config',
      () => this.execute(
        () => this.provider.getMemoryConfig(),
        'getMemoryConfig'
      ),
      300000
    );
  }

  async updateMemoryConfig(config: MemoryConfig): Promise<void> {
    await this.execute(
      () => this.provider.updateMemoryConfig(config),
      'updateMemoryConfig'
    );
    this.clearCache('memory-config');
  }

  // Agent methods
  async getAgents(): Promise<AgentConfig[]> {
    return this.withCache(
      'agents',
      () => this.execute(
        () => this.provider.getAgents(),
        'getAgents'
      ),
      300000
    );
  }

  async toggleAgent(id: string, isActive: boolean): Promise<void> {
    await this.execute(
      () => this.provider.toggleAgent(id, isActive),
      'toggleAgent'
    );
    this.clearCache('agents');
  }

  async addAgent(agent: Omit<AgentConfig, 'id'>): Promise<AgentConfig> {
    const result = await this.execute(
      () => this.provider.addAgent(agent),
      'addAgent'
    );
    this.clearCache('agents');
    return result;
  }

  // Tools and MCPs methods
  async getToolsMCPs(): Promise<ToolMCPConfig[]> {
    return this.withCache(
      'tools-mcps',
      () => this.execute(
        () => this.provider.getToolsMCPs(),
        'getToolsMCPs'
      ),
      300000
    );
  }

  async toggleToolMCP(id: string, isActive: boolean): Promise<void> {
    await this.execute(
      () => this.provider.toggleToolMCP(id, isActive),
      'toggleToolMCP'
    );
    this.clearCache('tools-mcps');
  }

  // Evaluation methods
  async getConfusionMatrix(): Promise<ConfusionMatrixData[]> {
    return this.withCache(
      'confusion-matrix',
      () => this.execute(
        () => this.provider.getConfusionMatrix(),
        'getConfusionMatrix'
      ),
      300000
    );
  }

  async getDriftMetrics(): Promise<DriftMetric[]> {
    return this.withCache(
      'drift-metrics',
      () => this.execute(
        () => this.provider.getDriftMetrics(),
        'getDriftMetrics'
      ),
      300000
    );
  }

  // Users and Feedback methods
  async getUserFeedback(userId?: string): Promise<UserFeedback[]> {
    const cacheKey = userId ? `user-feedback-${userId}` : 'user-feedback-all';
    return this.withCache(
      cacheKey,
      () => this.execute(
        () => this.provider.getUserFeedback(userId),
        'getUserFeedback'
      ),
      60000
    );
  }

  async updateUser(id: string, updates: Partial<User>): Promise<void> {
    await this.execute(
      () => this.provider.updateUser(id, updates),
      'updateUser'
    );
    this.clearCache('users');
  }
}
