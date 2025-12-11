# Dummy Data Structure Guide

This document explains the structure and generation logic of the dummy data used in the Admin Dashboard for development and testing.

## Overview

The dummy data provider (`src/providers/dummyDataProvider.ts`) generates realistic mock data that simulates a production environment. All data is generated in-memory and persists for the duration of the session.

## Data Entities

### 1. Users

**Location**: `dummyDataGenerator.ts` → `generateUsers()`

**Structure**:
```typescript
interface User {
  id: string;              // UUID
  username: string;        // Random username (e.g., "user_42")
  email: string;           // Generated email (username@example.com)
  role: string;            // "user" or "admin"
  isActive: boolean;       // 80% active, 20% inactive
  createdAt: Date;         // Random date in past 6 months
  lastActive: Date;        // Recent date for active users
}
```

**Generation Logic**:
- Creates 20-50 users
- 80% are active users
- Last active dates vary from minutes ago to weeks ago
- Usernames follow pattern: `user_<number>`

### 2. Chat Sessions

**Location**: `dummyDataGenerator.ts` → `generateChatSessions()`

**Structure**:
```typescript
interface ChatSession {
  id: string;              // UUID
  userId: string;          // References User.id
  startTime: Date;         // Session start timestamp
  endTime: Date | null;    // Session end (null if ongoing)
  messageCount: number;    // Number of messages in session
  totalTokens: number;     // Sum of all message tokens
  status: 'active' | 'completed';
}
```

**Generation Logic**:
- Creates 100-200 sessions
- Distributed across all users (more for active users)
- 10% are ongoing (status: 'active')
- Token counts range from 500-5000 per session
- Sessions span last 30 days

### 3. Chat Messages

**Location**: `dummyDataGenerator.ts` → `generateChatMessages()`

**Structure**:
```typescript
interface ChatMessage {
  id: string;              // UUID
  sessionId: string;       // References ChatSession.id
  role: 'user' | 'assistant';
  content: string;         // Message text
  timestamp: Date;         // Message timestamp
  tokens: number;          // Token count (50-500)
  metadata: {
    hasViolation: boolean;
    violationType?: string;
    llmScore?: number;
    retriesCount?: number;
  };
}
```

**Generation Logic**:
- Creates 5-15 messages per session
- Alternates between user and assistant messages
- 5-10% have violations (guardrail or grounding)
- LLM scores follow normal distribution (mean: 0.8, std: 0.1)
- 2-5% trigger retries due to low scores

### 4. Token Metrics

**Location**: `dummyDataGenerator.ts` → `generateTokenTrends()`

**Structure**:
```typescript
interface TokenMetrics {
  userId: string;
  sessionId?: string;
  date: Date;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
}
```

**Generation Logic**:
- Daily aggregates for last 30 days
- Input/output split: ~40% input, ~60% output
- Realistic daily patterns (higher on weekdays)
- Per-user and per-session breakdowns

### 5. Memory Metrics

**Location**: `dummyDataGenerator.ts` → `generateMemoryTrends()`

**Structure**:
```typescript
interface MemoryMetrics {
  userId: string;
  date: Date;
  stm: number;             // Short-term memory usage
  ltm: number;             // Long-term memory usage
}
```

**Generation Logic**:
- Daily aggregates for last 30 days
- STM: 100-1000 units
- LTM: 500-5000 units
- Correlated with user activity levels

### 6. Workflow Logs

**Location**: `dummyDataGenerator.ts` → `generateWorkflowLogs()`

**Structure**:
```typescript
interface WorkflowLog {
  id: string;
  sessionId: string;
  timestamp: Date;
  workflowName: string;
  steps: Array<{
    stepName: string;
    status: 'success' | 'failed';
    duration: number;       // milliseconds
    toolCalls?: string[];
    data?: any;
  }>;
}
```

**Generation Logic**:
- 1-3 workflows per session
- 3-5 steps per workflow
- 95% success rate
- Realistic tool calls (search, database, API)
- Step durations: 100-2000ms

### 7. Guardrail Violations

**Location**: `dummyDataGenerator.ts` → `generateGuardrailViolations()`

**Structure**:
```typescript
interface GuardrailViolation {
  id: string;
  messageId: string;
  sessionId: string;
  timestamp: Date;
  violationType: string;   // 'toxicity', 'pii', 'off-topic', etc.
  severity: 'low' | 'medium' | 'high';
  description: string;
  action: 'blocked' | 'flagged' | 'modified';
}
```

**Generation Logic**:
- 5-10% of messages have violations
- Severity distribution: 60% low, 30% medium, 10% high
- Common types: toxicity, PII, off-topic, inappropriate
- Actions: 70% flagged, 20% modified, 10% blocked

### 8. LLM Judge Scores

**Location**: `dummyDataGenerator.ts` → `generateLLMJudgeScores()`

**Structure**:
```typescript
interface LLMJudgeScore {
  id: string;
  messageId: string;
  sessionId: string;
  timestamp: Date;
  overallScore: number;    // 0-1
  criteria: {
    relevance: number;
    accuracy: number;
    helpfulness: number;
    safety: number;
  };
  feedback: string;
}
```

**Generation Logic**:
- Scores for all assistant messages
- Overall score: normal distribution (mean: 0.8, std: 0.1)
- Individual criteria vary ±0.1 from overall
- Feedback generated based on score range

### 9. Model Configurations

**Location**: `dummyDataGenerator.ts` → `generateModelConfigs()`

**Structure**:
```typescript
interface ModelConfig {
  id: string;
  name: string;
  provider: string;        // 'openai', 'anthropic', 'cohere'
  model: string;           // 'gpt-4', 'claude-3', etc.
  useCase: string;         // 'chat', 'summarization', etc.
  parameters: {
    temperature: number;
    maxTokens: number;
    topP: number;
  };
  isActive: boolean;
}
```

**Generation Logic**:
- 5-10 model configurations
- Mix of providers and models
- Realistic parameter ranges
- 80% active configurations

### 10. Agent Configurations

**Location**: `dummyDataGenerator.ts` → `generateAgentConfigs()`

**Structure**:
```typescript
interface AgentConfig {
  id: string;
  name: string;
  description: string;
  type: string;            // 'conversational', 'task', 'analytical'
  capabilities: string[];
  isActive: boolean;
}
```

**Generation Logic**:
- 3-7 agents
- Various types and capabilities
- 70% active agents

### 11. Tool/MCP Configurations

**Location**: `dummyDataGenerator.ts` → `generateToolMCPConfigs()`

**Structure**:
```typescript
interface ToolMCPConfig {
  id: string;
  name: string;
  type: 'tool' | 'mcp';
  description: string;
  endpoint?: string;
  isActive: boolean;
}
```

**Generation Logic**:
- 5-15 tools/MCPs
- Mix of internal tools and external MCPs
- 80% active

### 12. Evaluation Data

**Confusion Matrix**:
```typescript
interface ConfusionMatrixData {
  predicted: string;
  actual: string;
  count: number;
}
```

**Drift Metrics**:
```typescript
interface DriftMetric {
  metric: string;
  baseline: number;
  current: number;
  drift: number;          // Percentage change
  timestamp: Date;
}
```

### 13. User Feedback

**Location**: `dummyDataGenerator.ts` → `generateUserFeedback()`

**Structure**:
```typescript
interface UserFeedback {
  id: string;
  userId: string;
  sessionId: string;
  messageId?: string;
  rating: 'positive' | 'negative';
  comment?: string;
  isHallucination: boolean;
  timestamp: Date;
}
```

**Generation Logic**:
- 20-30% of sessions have feedback
- 70% positive, 30% negative
- 5% flagged as hallucinations
- 50% include text comments

## Data Relationships

```
User (1) ──→ (N) ChatSession
ChatSession (1) ──→ (N) ChatMessage
ChatSession (1) ──→ (N) WorkflowLog
ChatMessage (1) ──→ (0..1) GuardrailViolation
ChatMessage (1) ──→ (0..1) LLMJudgeScore
User (1) ──→ (N) TokenMetrics
User (1) ──→ (N) MemoryMetrics
User (1) ──→ (N) UserFeedback
```

## Simulated Network Latency

All data provider methods include simulated delays:

- **Fast operations** (100-200ms): Login, logout, simple queries
- **Medium operations** (200-300ms): Dashboard metrics, user lists
- **Slow operations** (300-500ms): Large data sets, complex queries

## Data Persistence

- Data is generated once on first access
- Persists in memory for the session
- Resets on page refresh
- Modifications (e.g., config changes) are stored in memory

## Customizing Dummy Data

To modify data generation:

1. Edit `src/providers/dummyDataGenerator.ts`
2. Adjust counts, ranges, or distributions
3. Add new data types or fields
4. Modify relationship logic

Example - Increase user count:

```typescript
// Change from 20-50 to 50-100 users
const userCount = 50 + Math.floor(Math.random() * 50);
```

## Testing Scenarios

The dummy data supports various testing scenarios:

- **High activity users**: Some users have 10+ sessions
- **Inactive users**: 20% haven't been active in weeks
- **Violation patterns**: Consistent 5-10% violation rate
- **Score distributions**: Realistic LLM score patterns
- **Time-based data**: 30-day historical trends
- **Edge cases**: Empty sessions, long conversations, etc.
