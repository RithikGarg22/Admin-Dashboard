// User and Authentication
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  lastActive: Date;
  createdAt: Date;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// Metrics
export interface TokenMetrics {
  userId: string;
  sessionId?: string;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  timestamp: Date;
}

export interface MemoryMetrics {
  userId: string;
  sessionId?: string;
  stmUsage: number;
  ltmUsage: number;
  timestamp: Date;
}

export interface DashboardMetrics {
  activeUsersLast7Days: number;
  activeUsersTrend: number;
  totalTokenUsage: number;
  tokenUsageTrend: number;
  topTokenUsers: Array<{ userId: string; username: string; tokens: number }>;
  memoryMetrics: {
    totalSTM: number;
    totalLTM: number;
    topSTMUsers: Array<{ userId: string; username: string; stm: number }>;
    topLTMUsers: Array<{ userId: string; username: string; ltm: number }>;
  };
  criticalEvents: {
    guardrailViolations: number;
    groundingViolations: number;
    hallucinations: number;
    retriesDueToLowScores: number;
  };
}

// Chat and Messages
export interface ChatSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  messageCount: number;
  totalTokens: number;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokenCount: number;
  hasViolation: boolean;
  llmJudgeScore?: number;
}

// Observability
export interface WorkflowLog {
  id: string;
  sessionId: string;
  step: string;
  toolCalls: string[];
  input: string;
  output: string;
  timestamp: Date;
  duration: number;
}

export interface GuardrailViolation {
  id: string;
  sessionId: string;
  messageId: string;
  violationType: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
  timestamp: Date;
}

export interface LLMJudgeScore {
  id: string;
  sessionId: string;
  messageId: string;
  score: number;
  criteria: string;
  feedback: string;
  timestamp: Date;
}

export interface GroundingViolation {
  id: string;
  sessionId: string;
  messageId: string;
  violationType: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
  groundingIssue: string;
  timestamp: Date;
}

export interface RetryEvent {
  id: string;
  sessionId: string;
  messageId: string;
  reason: string;
  originalScore: number;
  retryCount: number;
  timestamp: Date;
}

export interface CategorizedLog {
  id: string;
  category: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  source: string;
  message: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

// Configuration
export interface ModelConfig {
  id: string;
  useCase: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  topP: number;
}

export interface AgentConfig {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  capabilities: string[];
}

export interface ToolMCPConfig {
  id: string;
  name: string;
  type: 'tool' | 'mcp';
  isActive: boolean;
  config: Record<string, any>;
}

export interface MemoryConfig {
  stmEnabled: boolean;
  ltmEnabled: boolean;
  stmMaxSize: number;
  ltmMaxSize: number;
}

// Evaluation
export interface ConfusionMatrixData {
  predicted: string;
  actual: string;
  count: number;
}

export interface DriftMetric {
  metric: string;
  baseline: number;
  current: number;
  drift: number;
  timestamp: Date;
}

// Feedback
export interface UserFeedback {
  id: string;
  userId: string;
  sessionId: string;
  messageId?: string;
  rating: 'thumbs_up' | 'thumbs_down';
  freeText?: string;
  isHallucination: boolean;
  timestamp: Date;
}

// Data Provider Interface
export interface IDataProvider {
  // Authentication
  login(username: string, password: string): Promise<AuthState>;
  logout(): Promise<void>;
  
  // Dashboard Metrics
  getDashboardMetrics(): Promise<DashboardMetrics>;
  getTokenTrends(days: number): Promise<Array<{ date: Date; tokens: number }>>;
  getMemoryTrends(days: number): Promise<Array<{ date: Date; stm: number; ltm: number }>>;
  
  // Observability
  getWorkflowLogs(sessionId?: string): Promise<WorkflowLog[]>;
  getGuardrailViolations(filters?: any): Promise<GuardrailViolation[]>;
  getLLMJudgeScores(filters?: any): Promise<LLMJudgeScore[]>;
  getGroundingViolations(filters?: any): Promise<GroundingViolation[]>;
  getRetryEvents(filters?: any): Promise<RetryEvent[]>;
  getCategorizedLogs(filters?: any): Promise<CategorizedLog[]>;
  
  // Chat Traceability
  getUsers(): Promise<User[]>;
  getChatSessions(userId: string): Promise<ChatSession[]>;
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  
  // Token and Memory Metrics
  getTokenMetricsByUser(userId: string): Promise<TokenMetrics[]>;
  getTokenMetricsBySession(sessionId: string): Promise<TokenMetrics>;
  getMemoryMetricsByUser(userId: string): Promise<MemoryMetrics[]>;
  
  // Configuration
  getModelConfigs(): Promise<ModelConfig[]>;
  updateModelConfig(id: string, config: Partial<ModelConfig>): Promise<void>;
  getMemoryConfig(): Promise<MemoryConfig>;
  updateMemoryConfig(config: MemoryConfig): Promise<void>;
  
  // Agents
  getAgents(): Promise<AgentConfig[]>;
  toggleAgent(id: string, isActive: boolean): Promise<void>;
  addAgent(agent: Omit<AgentConfig, 'id'>): Promise<AgentConfig>;
  
  // Tools and MCPs
  getToolsMCPs(): Promise<ToolMCPConfig[]>;
  toggleToolMCP(id: string, isActive: boolean): Promise<void>;
  
  // Evaluation
  getConfusionMatrix(): Promise<ConfusionMatrixData[]>;
  getDriftMetrics(): Promise<DriftMetric[]>;
  
  // Users and Feedback
  getUserFeedback(userId?: string): Promise<UserFeedback[]>;
  updateUser(id: string, updates: Partial<User>): Promise<void>;
}
