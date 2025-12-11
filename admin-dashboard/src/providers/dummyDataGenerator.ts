import type {
  User,
  ChatSession,
  ChatMessage,
  TokenMetrics,
  MemoryMetrics,
  GuardrailViolation,
  LLMJudgeScore,
  WorkflowLog,
  ModelConfig,
  AgentConfig,
  ToolMCPConfig,
  MemoryConfig,
  ConfusionMatrixData,
  DriftMetric,
  UserFeedback,
  RetryEvent,
  CategorizedLog,
} from '../types';

// Utility functions
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomChoice<T>(array: T[]): T {
  return array[randomInt(0, array.length - 1)];
}

function normalRandom(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * stdDev + mean;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getDateDaysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

// Sample data arrays
const firstNames = [
  'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa',
  'James', 'Mary', 'William', 'Patricia', 'Richard', 'Jennifer', 'Thomas',
  'Linda', 'Charles', 'Barbara', 'Daniel', 'Susan', 'Matthew', 'Jessica',
  'Anthony', 'Karen', 'Mark', 'Nancy', 'Donald', 'Betty', 'Steven', 'Helen',
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
  'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark',
];



const userMessages = [
  'Hello, I need help with my account',
  'Can you check my balance?',
  'I want to apply for a loan',
  'What are the current interest rates?',
  'I noticed an unusual transaction',
  'How do I transfer money?',
  'Can you help me with my credit card?',
  'I need investment advice',
  'What documents do I need?',
  'Thank you for your help',
];

const assistantMessages = [
  'Hello! I\'d be happy to help you with that.',
  'Let me check that information for you.',
  'Your current balance is available in your account dashboard.',
  'I can help you with the loan application process.',
  'The current interest rates vary by product type.',
  'I\'ve reviewed your transaction history.',
  'To transfer money, you can use our online banking portal.',
  'I can provide you with investment options based on your goals.',
  'You\'ll need to provide identification and proof of income.',
  'You\'re welcome! Is there anything else I can help you with?',
];

const violationTypes = [
  'inappropriate_language',
  'pii_disclosure',
  'financial_advice_violation',
  'unauthorized_access_attempt',
  'policy_violation',
];

const workflowSteps = [
  'intent_classification',
  'entity_extraction',
  'context_retrieval',
  'response_generation',
  'guardrail_check',
  'response_formatting',
];

const toolNames = [
  'account_lookup',
  'balance_checker',
  'transaction_search',
  'document_retriever',
  'policy_checker',
  'calculator',
];

// Generator functions
export function generateUsers(count: number = randomInt(20, 50)): User[] {
  const users: User[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = randomChoice(firstNames);
    const lastName = randomChoice(lastNames);
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i > 0 ? i : ''}`;
    const createdDaysAgo = randomInt(1, 365);
    const lastActiveDaysAgo = randomInt(0, 30);

    users.push({
      id: generateId(),
      username,
      email: `${username}@example.com`,
      role: i === 0 ? 'admin' : 'user',
      isActive: Math.random() > 0.1, // 90% active
      lastActive: getDateDaysAgo(lastActiveDaysAgo),
      createdAt: getDateDaysAgo(createdDaysAgo),
    });
  }

  return users;
}

export function generateChatSessions(
  users: User[],
  count: number = randomInt(100, 200)
): ChatSession[] {
  const sessions: ChatSession[] = [];
  const activeUsers = users.filter(u => u.isActive);

  for (let i = 0; i < count; i++) {
    const user = randomChoice(activeUsers);
    const startDaysAgo = randomInt(0, 30);
    const startTime = getDateDaysAgo(startDaysAgo);
    const duration = randomInt(5, 60); // minutes
    const endTime = new Date(startTime.getTime() + duration * 60000);
    const messageCount = randomInt(4, 20);

    sessions.push({
      id: generateId(),
      userId: user.id,
      startTime,
      endTime: Math.random() > 0.1 ? endTime : undefined, // 90% completed
      messageCount,
      totalTokens: 0, // Will be calculated from messages
    });
  }

  return sessions;
}

export function generateChatMessages(
  sessions: ChatSession[]
): ChatMessage[] {
  const messages: ChatMessage[] = [];

  sessions.forEach(session => {
    const messageCount = session.messageCount;
    let totalTokens = 0;

    for (let i = 0; i < messageCount; i++) {
      const role = i % 2 === 0 ? 'user' : 'assistant';
      const content = role === 'user' 
        ? randomChoice(userMessages)
        : randomChoice(assistantMessages);
      
      const tokenCount = randomInt(50, 300);
      totalTokens += tokenCount;

      const timestamp = new Date(
        session.startTime.getTime() + i * 2 * 60000 // 2 minutes apart
      );

      // 5-10% of messages have violations
      const hasViolation = Math.random() < 0.075;
      
      // Generate LLM judge score with normal distribution (mean: 0.75, std: 0.15)
      let llmJudgeScore = normalRandom(0.75, 0.15);
      llmJudgeScore = Math.max(0, Math.min(1, llmJudgeScore)); // Clamp to [0, 1]

      messages.push({
        id: generateId(),
        sessionId: session.id,
        role,
        content,
        timestamp,
        tokenCount,
        hasViolation,
        llmJudgeScore: role === 'assistant' ? llmJudgeScore : undefined,
      });
    }

    // Update session total tokens
    session.totalTokens = totalTokens;
  });

  return messages;
}

export function generateTokenMetrics(
  users: User[],
  sessions: ChatSession[],
  days: number = 30
): TokenMetrics[] {
  const metrics: TokenMetrics[] = [];

  // Generate daily metrics for each user
  users.forEach(user => {
    const userSessions = sessions.filter(s => s.userId === user.id);
    
    for (let day = 0; day < days; day++) {
      const date = getDateDaysAgo(day);
      const totalTokens = randomInt(1000, 10000);
      const inputTokens = Math.floor(totalTokens * randomFloat(0.3, 0.5));
      const outputTokens = totalTokens - inputTokens;

      metrics.push({
        userId: user.id,
        totalTokens,
        inputTokens,
        outputTokens,
        timestamp: date,
      });
    }

    // Generate session-level metrics
    userSessions.forEach(session => {
      const inputTokens = Math.floor(session.totalTokens * randomFloat(0.3, 0.5));
      const outputTokens = session.totalTokens - inputTokens;

      metrics.push({
        userId: user.id,
        sessionId: session.id,
        totalTokens: session.totalTokens,
        inputTokens,
        outputTokens,
        timestamp: session.startTime,
      });
    });
  });

  return metrics;
}

export function generateMemoryMetrics(
  users: User[],
  sessions: ChatSession[],
  days: number = 30
): MemoryMetrics[] {
  const metrics: MemoryMetrics[] = [];

  // Generate daily metrics for each user
  users.forEach(user => {
    const userSessions = sessions.filter(s => s.userId === user.id);
    
    for (let day = 0; day < days; day++) {
      const date = getDateDaysAgo(day);
      
      metrics.push({
        userId: user.id,
        stmUsage: randomInt(100, 5000),
        ltmUsage: randomInt(1000, 50000),
        timestamp: date,
      });
    }

    // Generate session-level metrics
    userSessions.forEach(session => {
      metrics.push({
        userId: user.id,
        sessionId: session.id,
        stmUsage: randomInt(100, 2000),
        ltmUsage: randomInt(500, 10000),
        timestamp: session.startTime,
      });
    });
  });

  return metrics;
}

export function generateGuardrailViolations(
  messages: ChatMessage[]
): GuardrailViolation[] {
  const violations: GuardrailViolation[] = [];
  const violatingMessages = messages.filter(m => m.hasViolation);

  violatingMessages.forEach(message => {
    violations.push({
      id: generateId(),
      sessionId: message.sessionId,
      messageId: message.id,
      violationType: randomChoice(violationTypes),
      severity: randomChoice(['low', 'medium', 'high'] as const),
      details: `Violation detected in message content`,
      timestamp: message.timestamp,
    });
  });

  return violations;
}

export function generateLLMJudgeScores(
  messages: ChatMessage[]
): LLMJudgeScore[] {
  const scores: LLMJudgeScore[] = [];
  const assistantMessages = messages.filter(m => m.role === 'assistant' && m.llmJudgeScore !== undefined);

  assistantMessages.forEach(message => {
    const criteria = randomChoice([
      'relevance',
      'accuracy',
      'helpfulness',
      'coherence',
      'safety',
    ]);

    const feedbackOptions = [
      'Response is highly relevant and accurate',
      'Good response with minor improvements needed',
      'Response could be more specific',
      'Excellent handling of the query',
      'Response meets quality standards',
    ];

    scores.push({
      id: generateId(),
      sessionId: message.sessionId,
      messageId: message.id,
      score: message.llmJudgeScore!,
      criteria,
      feedback: randomChoice(feedbackOptions),
      timestamp: message.timestamp,
    });
  });

  return scores;
}

export function generateWorkflowLogs(
  sessions: ChatSession[]
): WorkflowLog[] {
  const logs: WorkflowLog[] = [];

  sessions.forEach(session => {
    const stepCount = randomInt(3, 6);
    
    for (let i = 0; i < stepCount; i++) {
      const step = randomChoice(workflowSteps);
      const toolCallCount = Math.random() > 0.5 ? randomInt(1, 3) : 0;
      const toolCalls = Array.from(
        { length: toolCallCount },
        () => randomChoice(toolNames)
      );

      logs.push({
        id: generateId(),
        sessionId: session.id,
        step,
        toolCalls,
        input: `Input data for ${step}`,
        output: `Output data from ${step}`,
        timestamp: new Date(session.startTime.getTime() + i * 1000),
        duration: randomInt(50, 500),
      });
    }
  });

  return logs;
}

export function generateModelConfigs(): ModelConfig[] {
  return [
    {
      id: generateId(),
      useCase: 'general_chat',
      modelName: 'gpt-4',
      temperature: 0.7,
      maxTokens: 2048,
      topP: 0.9,
    },
    {
      id: generateId(),
      useCase: 'financial_advice',
      modelName: 'gpt-4',
      temperature: 0.3,
      maxTokens: 1024,
      topP: 0.8,
    },
    {
      id: generateId(),
      useCase: 'llm_judge',
      modelName: 'gpt-3.5-turbo',
      temperature: 0.2,
      maxTokens: 512,
      topP: 0.85,
    },
  ];
}

export function generateAgentConfigs(): AgentConfig[] {
  return [
    {
      id: generateId(),
      name: 'Customer Service Agent',
      description: 'Handles general customer inquiries and support',
      isActive: true,
      capabilities: ['chat', 'account_lookup', 'basic_support'],
    },
    {
      id: generateId(),
      name: 'Financial Advisor Agent',
      description: 'Provides financial advice and investment guidance',
      isActive: true,
      capabilities: ['financial_analysis', 'investment_advice', 'risk_assessment'],
    },
    {
      id: generateId(),
      name: 'Loan Processing Agent',
      description: 'Assists with loan applications and processing',
      isActive: false,
      capabilities: ['loan_evaluation', 'document_verification', 'credit_check'],
    },
    {
      id: generateId(),
      name: 'Fraud Detection Agent',
      description: 'Monitors and detects suspicious activities',
      isActive: true,
      capabilities: ['anomaly_detection', 'pattern_recognition', 'alert_generation'],
    },
  ];
}

export function generateToolMCPConfigs(): ToolMCPConfig[] {
  return [
    {
      id: generateId(),
      name: 'Account Lookup Tool',
      type: 'tool',
      isActive: true,
      config: { endpoint: '/api/accounts', timeout: 5000 },
    },
    {
      id: generateId(),
      name: 'Transaction Search Tool',
      type: 'tool',
      isActive: true,
      config: { endpoint: '/api/transactions', maxResults: 100 },
    },
    {
      id: generateId(),
      name: 'Document Retrieval MCP',
      type: 'mcp',
      isActive: true,
      config: { protocol: 'http', version: '1.0' },
    },
    {
      id: generateId(),
      name: 'Policy Checker Tool',
      type: 'tool',
      isActive: false,
      config: { endpoint: '/api/policies', cacheEnabled: true },
    },
    {
      id: generateId(),
      name: 'Calculator MCP',
      type: 'mcp',
      isActive: true,
      config: { protocol: 'http', version: '1.0' },
    },
  ];
}

export function generateMemoryConfig(): MemoryConfig {
  return {
    stmEnabled: true,
    ltmEnabled: true,
    stmMaxSize: 10000,
    ltmMaxSize: 100000,
  };
}

export function generateConfusionMatrix(): ConfusionMatrixData[] {
  const categories = ['positive', 'negative', 'neutral'];
  const data: ConfusionMatrixData[] = [];

  categories.forEach(predicted => {
    categories.forEach(actual => {
      let count: number;
      if (predicted === actual) {
        count = randomInt(80, 120); // Higher for correct predictions
      } else {
        count = randomInt(5, 25); // Lower for incorrect predictions
      }

      data.push({
        predicted,
        actual,
        count,
      });
    });
  });

  return data;
}

export function generateDriftMetrics(): DriftMetric[] {
  const metrics = [
    'response_time',
    'token_usage',
    'user_satisfaction',
    'error_rate',
    'guardrail_trigger_rate',
  ];

  return metrics.map(metric => {
    const baseline = randomFloat(0.5, 1.0);
    const drift = randomFloat(-0.2, 0.2);
    const current = baseline + drift;

    return {
      metric,
      baseline,
      current,
      drift,
      timestamp: new Date(),
    };
  });
}

export function generateUserFeedback(
  _users: User[],
  sessions: ChatSession[],
  messages: ChatMessage[]
): UserFeedback[] {
  const feedback: UserFeedback[] = [];
  const feedbackCount = randomInt(50, 150);

  for (let i = 0; i < feedbackCount; i++) {
    const session = randomChoice(sessions);
    const sessionMessages = messages.filter(m => m.sessionId === session.id);
    const message = sessionMessages.length > 0 ? randomChoice(sessionMessages) : undefined;

    const rating = Math.random() > 0.3 ? 'thumbs_up' : 'thumbs_down';
    const hasFreeText = Math.random() > 0.5;
    const isHallucination = rating === 'thumbs_down' && Math.random() > 0.7;

    const freeTextOptions = [
      'Very helpful response',
      'Could be more detailed',
      'Exactly what I needed',
      'Response was confusing',
      'Great service!',
      'Not accurate information',
    ];

    feedback.push({
      id: generateId(),
      userId: session.userId,
      sessionId: session.id,
      messageId: message?.id,
      rating,
      freeText: hasFreeText ? randomChoice(freeTextOptions) : undefined,
      isHallucination,
      timestamp: session.startTime,
    });
  }

  return feedback;
}

export function generateRetryEvents(
  messages: ChatMessage[],
  scores: LLMJudgeScore[]
): RetryEvent[] {
  const retryEvents: RetryEvent[] = [];
  
  // Find messages with low scores that would trigger retries
  const lowScoreMessages = scores.filter(s => s.score < 0.5);
  
  lowScoreMessages.forEach(score => {
    const message = messages.find(m => m.id === score.messageId);
    if (!message) return;

    const reasons = [
      'Low quality score',
      'Insufficient detail',
      'Potential inaccuracy',
      'Failed safety check',
      'Incomplete response',
    ];

    retryEvents.push({
      id: generateId(),
      sessionId: message.sessionId,
      messageId: message.id,
      reason: randomChoice(reasons),
      originalScore: score.score,
      retryCount: randomInt(1, 3),
      timestamp: message.timestamp,
    });
  });

  return retryEvents;
}

export function generateCategorizedLogs(
  sessions: ChatSession[]
): CategorizedLog[] {
  const logs: CategorizedLog[] = [];
  const categories = ['system', 'application', 'security', 'performance', 'user_action'];
  const levels: Array<'debug' | 'info' | 'warn' | 'error'> = ['debug', 'info', 'warn', 'error'];
  const sources = ['api_gateway', 'llm_service', 'database', 'auth_service', 'cache'];

  const logMessages: Record<'debug' | 'info' | 'warn' | 'error', string[]> = {
    debug: ['Processing request', 'Cache hit', 'Query executed', 'Token validated'],
    info: ['User logged in', 'Session started', 'Request completed', 'Configuration loaded'],
    warn: ['High latency detected', 'Cache miss', 'Retry attempted', 'Rate limit approaching'],
    error: ['Database connection failed', 'API timeout', 'Authentication failed', 'Invalid request'],
  };

  sessions.forEach(session => {
    const logCount = randomInt(5, 15);
    
    for (let i = 0; i < logCount; i++) {
      const level = randomChoice(levels);
      const category = randomChoice(categories);
      const source = randomChoice(sources);
      const message = randomChoice(logMessages[level]);

      logs.push({
        id: generateId(),
        category,
        level,
        source,
        message,
        metadata: {
          sessionId: session.id,
          userId: session.userId,
          requestId: generateId(),
        },
        timestamp: new Date(session.startTime.getTime() + i * 1000),
      });
    }
  });

  return logs;
}
