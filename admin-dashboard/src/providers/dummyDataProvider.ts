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

import {
  generateUsers,
  generateChatSessions,
  generateChatMessages,
  generateTokenMetrics,
  generateMemoryMetrics,
  generateGuardrailViolations,
  generateLLMJudgeScores,
  generateWorkflowLogs,
  generateModelConfigs,
  generateAgentConfigs,
  generateToolMCPConfigs,
  generateMemoryConfig,
  generateConfusionMatrix,
  generateDriftMetrics,
  generateUserFeedback,
  generateRetryEvents,
  generateCategorizedLogs,
} from './dummyDataGenerator';

/**
 * DummyDataProvider implements the IDataProvider interface with in-memory dummy data.
 * It simulates network latency and provides realistic data for development and testing.
 */
export class DummyDataProvider implements IDataProvider {
  private users: User[];
  private sessions: ChatSession[];
  private messages: ChatMessage[];
  private tokenMetrics: TokenMetrics[];
  private memoryMetrics: MemoryMetrics[];
  private guardrailViolations: GuardrailViolation[];
  private llmJudgeScores: LLMJudgeScore[];
  private workflowLogs: WorkflowLog[];
  private modelConfigs: ModelConfig[];
  private agentConfigs: AgentConfig[];
  private toolMCPConfigs: ToolMCPConfig[];
  private memoryConfig: MemoryConfig;
  private confusionMatrix: ConfusionMatrixData[];
  private driftMetrics: DriftMetric[];
  private userFeedback: UserFeedback[];
  private retryEvents: RetryEvent[];
  private categorizedLogs: CategorizedLog[];
  private authToken: string | null = null;

  constructor() {
    // Generate all dummy data on initialization
    this.users = generateUsers();
    this.sessions = generateChatSessions(this.users);
    this.messages = generateChatMessages(this.sessions);
    this.tokenMetrics = generateTokenMetrics(this.users, this.sessions);
    this.memoryMetrics = generateMemoryMetrics(this.users, this.sessions);
    this.guardrailViolations = generateGuardrailViolations(this.messages);
    this.llmJudgeScores = generateLLMJudgeScores(this.messages);
    this.workflowLogs = generateWorkflowLogs(this.sessions);
    this.modelConfigs = generateModelConfigs();
    this.agentConfigs = generateAgentConfigs();
    this.toolMCPConfigs = generateToolMCPConfigs();
    this.memoryConfig = generateMemoryConfig();
    this.confusionMatrix = generateConfusionMatrix();
    this.driftMetrics = generateDriftMetrics();
    this.userFeedback = generateUserFeedback(this.users, this.sessions, this.messages);
    this.retryEvents = generateRetryEvents(this.messages, this.llmJudgeScores);
    this.categorizedLogs = generateCategorizedLogs(this.sessions);
  }

  /**
   * Simulates network latency with a random delay between 100-300ms
   */
  private async simulateDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * 200) + 100; // 100-300ms
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  // Authentication methods
  async login(username: string, password: string): Promise<AuthState> {
    await this.simulateDelay();

    // Simple authentication - accept any username with password "admin"
    if (password === 'admin') {
      const user = this.users.find(u => u.username === username) || this.users[0];
      this.authToken = `dummy-token-${Date.now()}`;

      return {
        isAuthenticated: true,
        user,
        token: this.authToken,
      };
    }

    throw new Error('Invalid credentials');
  }

  async logout(): Promise<void> {
    await this.simulateDelay();
    this.authToken = null;
  }

  // Dashboard Metrics methods
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    await this.simulateDelay();

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    // Calculate active users in last 7 days
    const activeUsersLast7Days = this.users.filter(
      u => u.lastActive >= sevenDaysAgo
    ).length;

    // Calculate active users in previous 7 days for trend
    const activeUsersPrevious7Days = this.users.filter(
      u => u.lastActive >= fourteenDaysAgo && u.lastActive < sevenDaysAgo
    ).length;

    const activeUsersTrend = activeUsersPrevious7Days > 0
      ? ((activeUsersLast7Days - activeUsersPrevious7Days) / activeUsersPrevious7Days) * 100
      : 0;

    // Calculate token usage
    const recentTokenMetrics = this.tokenMetrics.filter(
      m => m.timestamp >= sevenDaysAgo && !m.sessionId
    );
    const totalTokenUsage = recentTokenMetrics.reduce((sum, m) => sum + m.totalTokens, 0);

    // Calculate token usage trend
    const previousTokenMetrics = this.tokenMetrics.filter(
      m => m.timestamp >= fourteenDaysAgo && m.timestamp < sevenDaysAgo && !m.sessionId
    );
    const previousTokenUsage = previousTokenMetrics.reduce((sum, m) => sum + m.totalTokens, 0);
    const tokenUsageTrend = previousTokenUsage > 0
      ? ((totalTokenUsage - previousTokenUsage) / previousTokenUsage) * 100
      : 0;

    // Top token users
    const userTokenMap = new Map<string, number>();
    recentTokenMetrics.forEach(m => {
      const current = userTokenMap.get(m.userId) || 0;
      userTokenMap.set(m.userId, current + m.totalTokens);
    });

    const topTokenUsers = Array.from(userTokenMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, tokens]) => {
        const user = this.users.find(u => u.id === userId)!;
        return { userId, username: user.username, tokens };
      });

    // Memory metrics
    const recentMemoryMetrics = this.memoryMetrics.filter(
      m => m.timestamp >= sevenDaysAgo && !m.sessionId
    );
    const totalSTM = recentMemoryMetrics.reduce((sum, m) => sum + m.stmUsage, 0);
    const totalLTM = recentMemoryMetrics.reduce((sum, m) => sum + m.ltmUsage, 0);

    // Top STM users
    const userSTMMap = new Map<string, number>();
    recentMemoryMetrics.forEach(m => {
      const current = userSTMMap.get(m.userId) || 0;
      userSTMMap.set(m.userId, current + m.stmUsage);
    });

    const topSTMUsers = Array.from(userSTMMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, stm]) => {
        const user = this.users.find(u => u.id === userId)!;
        return { userId, username: user.username, stm };
      });

    // Top LTM users
    const userLTMMap = new Map<string, number>();
    recentMemoryMetrics.forEach(m => {
      const current = userLTMMap.get(m.userId) || 0;
      userLTMMap.set(m.userId, current + m.ltmUsage);
    });

    const topLTMUsers = Array.from(userLTMMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, ltm]) => {
        const user = this.users.find(u => u.id === userId)!;
        return { userId, username: user.username, ltm };
      });

    // Critical events
    const recentViolations = this.guardrailViolations.filter(
      v => v.timestamp >= sevenDaysAgo
    );
    const recentScores = this.llmJudgeScores.filter(
      s => s.timestamp >= sevenDaysAgo
    );

    return {
      activeUsersLast7Days,
      activeUsersTrend,
      totalTokenUsage,
      tokenUsageTrend,
      topTokenUsers,
      memoryMetrics: {
        totalSTM,
        totalLTM,
        topSTMUsers,
        topLTMUsers,
      },
      criticalEvents: {
        guardrailViolations: recentViolations.length,
        groundingViolations: Math.floor(recentViolations.length * 0.3),
        hallucinations: this.userFeedback.filter(f => f.isHallucination).length,
        retriesDueToLowScores: recentScores.filter(s => s.score < 0.5).length,
      },
    };
  }

  async getTokenTrends(days: number): Promise<Array<{ date: Date; tokens: number }>> {
    await this.simulateDelay();

    const trends: Array<{ date: Date; tokens: number }> = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const dayMetrics = this.tokenMetrics.filter(
        m => m.timestamp >= dayStart && m.timestamp <= dayEnd && !m.sessionId
      );

      const tokens = dayMetrics.reduce((sum, m) => sum + m.totalTokens, 0);
      trends.push({ date: dayStart, tokens });
    }

    return trends;
  }

  async getMemoryTrends(days: number): Promise<Array<{ date: Date; stm: number; ltm: number }>> {
    await this.simulateDelay();

    const trends: Array<{ date: Date; stm: number; ltm: number }> = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const dayMetrics = this.memoryMetrics.filter(
        m => m.timestamp >= dayStart && m.timestamp <= dayEnd && !m.sessionId
      );

      const stm = dayMetrics.reduce((sum, m) => sum + m.stmUsage, 0);
      const ltm = dayMetrics.reduce((sum, m) => sum + m.ltmUsage, 0);
      trends.push({ date: dayStart, stm, ltm });
    }

    return trends;
  }

  // Observability methods
  async getWorkflowLogs(sessionId?: string): Promise<WorkflowLog[]> {
    await this.simulateDelay();

    if (sessionId) {
      return this.workflowLogs.filter(log => log.sessionId === sessionId);
    }

    return this.workflowLogs;
  }

  async getGuardrailViolations(filters?: any): Promise<GuardrailViolation[]> {
    await this.simulateDelay();

    let violations = [...this.guardrailViolations];

    if (filters?.severity) {
      violations = violations.filter(v => v.severity === filters.severity);
    }

    if (filters?.violationType) {
      violations = violations.filter(v => v.violationType === filters.violationType);
    }

    return violations;
  }

  async getLLMJudgeScores(filters?: any): Promise<LLMJudgeScore[]> {
    await this.simulateDelay();

    let scores = [...this.llmJudgeScores];

    if (filters?.minScore !== undefined) {
      scores = scores.filter(s => s.score >= filters.minScore);
    }

    if (filters?.maxScore !== undefined) {
      scores = scores.filter(s => s.score <= filters.maxScore);
    }

    return scores;
  }

  async getGroundingViolations(filters?: any): Promise<GroundingViolation[]> {
    await this.simulateDelay();

    // Generate grounding violations as a subset of guardrail violations
    let violations = this.guardrailViolations
      .filter(v => v.violationType === 'policy_violation')
      .map(v => ({
        ...v,
        groundingIssue: 'Missing source attribution',
      }));

    if (filters?.severity) {
      violations = violations.filter(v => v.severity === filters.severity);
    }

    return violations;
  }

  async getRetryEvents(filters?: any): Promise<RetryEvent[]> {
    await this.simulateDelay();

    let events = [...this.retryEvents];

    if (filters?.sessionId) {
      events = events.filter(e => e.sessionId === filters.sessionId);
    }

    return events;
  }

  async getCategorizedLogs(filters?: any): Promise<CategorizedLog[]> {
    await this.simulateDelay();

    let logs = [...this.categorizedLogs];

    if (filters?.category) {
      logs = logs.filter(l => l.category === filters.category);
    }

    if (filters?.level) {
      logs = logs.filter(l => l.level === filters.level);
    }

    if (filters?.source) {
      logs = logs.filter(l => l.source === filters.source);
    }

    return logs;
  }

  // Chat Traceability methods
  async getUsers(): Promise<User[]> {
    await this.simulateDelay();
    return [...this.users];
  }

  async getChatSessions(userId: string): Promise<ChatSession[]> {
    await this.simulateDelay();
    return this.sessions.filter(s => s.userId === userId);
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    await this.simulateDelay();
    return this.messages.filter(m => m.sessionId === sessionId);
  }

  // Token and Memory Metrics methods
  async getTokenMetricsByUser(userId: string): Promise<TokenMetrics[]> {
    await this.simulateDelay();
    return this.tokenMetrics.filter(m => m.userId === userId);
  }

  async getTokenMetricsBySession(sessionId: string): Promise<TokenMetrics> {
    await this.simulateDelay();
    const metric = this.tokenMetrics.find(m => m.sessionId === sessionId);
    
    if (!metric) {
      throw new Error(`No token metrics found for session ${sessionId}`);
    }

    return metric;
  }

  async getMemoryMetricsByUser(userId: string): Promise<MemoryMetrics[]> {
    await this.simulateDelay();
    return this.memoryMetrics.filter(m => m.userId === userId);
  }

  // Configuration methods
  async getModelConfigs(): Promise<ModelConfig[]> {
    await this.simulateDelay();
    return [...this.modelConfigs];
  }

  async updateModelConfig(id: string, config: Partial<ModelConfig>): Promise<void> {
    await this.simulateDelay();

    const index = this.modelConfigs.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error(`Model config with id ${id} not found`);
    }

    this.modelConfigs[index] = { ...this.modelConfigs[index], ...config };
  }

  async getMemoryConfig(): Promise<MemoryConfig> {
    await this.simulateDelay();
    return { ...this.memoryConfig };
  }

  async updateMemoryConfig(config: MemoryConfig): Promise<void> {
    await this.simulateDelay();
    this.memoryConfig = { ...config };
  }

  // Agent methods
  async getAgents(): Promise<AgentConfig[]> {
    await this.simulateDelay();
    return [...this.agentConfigs];
  }

  async toggleAgent(id: string, isActive: boolean): Promise<void> {
    await this.simulateDelay();

    const agent = this.agentConfigs.find(a => a.id === id);
    if (!agent) {
      throw new Error(`Agent with id ${id} not found`);
    }

    agent.isActive = isActive;
  }

  async addAgent(agent: Omit<AgentConfig, 'id'>): Promise<AgentConfig> {
    await this.simulateDelay();

    const newAgent: AgentConfig = {
      ...agent,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    this.agentConfigs.push(newAgent);
    return newAgent;
  }

  // Tools and MCPs methods
  async getToolsMCPs(): Promise<ToolMCPConfig[]> {
    await this.simulateDelay();
    return [...this.toolMCPConfigs];
  }

  async toggleToolMCP(id: string, isActive: boolean): Promise<void> {
    await this.simulateDelay();

    const tool = this.toolMCPConfigs.find(t => t.id === id);
    if (!tool) {
      throw new Error(`Tool/MCP with id ${id} not found`);
    }

    tool.isActive = isActive;
  }

  // Evaluation methods
  async getConfusionMatrix(): Promise<ConfusionMatrixData[]> {
    await this.simulateDelay();
    return [...this.confusionMatrix];
  }

  async getDriftMetrics(): Promise<DriftMetric[]> {
    await this.simulateDelay();
    return [...this.driftMetrics];
  }

  // Users and Feedback methods
  async getUserFeedback(userId?: string): Promise<UserFeedback[]> {
    await this.simulateDelay();

    if (userId) {
      return this.userFeedback.filter(f => f.userId === userId);
    }

    return [...this.userFeedback];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<void> {
    await this.simulateDelay();

    const user = this.users.find(u => u.id === id);
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }

    Object.assign(user, updates);
  }
}
