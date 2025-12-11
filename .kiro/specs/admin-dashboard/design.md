# Admin Dashboard Design Document

## Overview

The Admin Dashboard is a comprehensive web-based interface for monitoring and managing the RM-Chatbot application. It provides real-time observability, user management, configuration controls, and evaluation metrics. The dashboard will be built as a modern single-page application (SPA) with a modular architecture that initially uses dummy data and can seamlessly transition to PostgreSQL database integration.

### Technology Stack

- **Frontend Framework**: React with TypeScript
- **UI Component Library**: Material-UI (MUI) or Ant Design for consistent, professional components
- **State Management**: React Context API or Zustand for lightweight state management
- **Data Visualization**: Recharts or Chart.js for metrics and trends
- **Routing**: React Router for navigation
- **Data Fetching**: Axios or Fetch API with abstraction layer
- **Styling**: CSS Modules or Styled Components

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Admin Dashboard (React SPA)              │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Login   │  │Dashboard │  │Observ-   │  │  Config  │   │
│  │  Page    │  │  Page    │  │ability   │  │  Pages   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Chat    │  │  Users   │  │Evaluation│  │ Feedback │   │
│  │Trace Page│  │  Page    │  │  Page    │  │  Page    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
├─────────────────────────────────────────────────────────────┤
│                    Service Layer                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Data Service (Abstraction Layer)                    │   │
│  └──────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│              Data Provider (Pluggable)                       │
│  ┌────────────────────┐    ┌────────────────────┐          │
│  │  Dummy Data        │    │  PostgreSQL API    │          │
│  │  Provider          │    │  Provider (Future) │          │
│  └────────────────────┘    └────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

### Component Architecture

The application follows a modular component structure:

```
src/
├── components/
│   ├── auth/
│   │   └── LoginForm.tsx
│   ├── dashboard/
│   │   ├── MetricsCard.tsx
│   │   ├── TrendChart.tsx
│   │   └── CriticalEventsPanel.tsx
│   ├── observability/
│   │   ├── WorkflowLogsTable.tsx
│   │   ├── GuardrailViolationsTable.tsx
│   │   └── LLMJudgeScoresTable.tsx
│   ├── chat-trace/
│   │   ├── UserList.tsx
│   │   ├── SessionList.tsx
│   │   └── MessageList.tsx
│   ├── config/
│   │   ├── FrameworkConfig.tsx
│   │   ├── AgentConfig.tsx
│   │   └── ToolMCPConfig.tsx
│   ├── users/
│   │   └── UserManagement.tsx
│   ├── evaluation/
│   │   ├── ConfusionMatrix.tsx
│   │   └── DriftDetection.tsx
│   └── common/
│       ├── Layout.tsx
│       ├── Sidebar.tsx
│       └── Header.tsx
├── services/
│   ├── dataService.ts
│   ├── authService.ts
│   └── configService.ts
├── providers/
│   ├── dummyDataProvider.ts
│   └── types.ts
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── ObservabilityPage.tsx
│   ├── ChatTracePage.tsx
│   ├── ConfigPage.tsx
│   ├── UsersPage.tsx
│   └── EvaluationPage.tsx
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   ├── useAuth.ts
│   └── useData.ts
└── types/
    └── index.ts
```

## Components and Interfaces

### Core Data Types

```typescript
// User and Authentication
interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  lastActive: Date;
  createdAt: Date;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// Metrics
interface TokenMetrics {
  userId: string;
  sessionId?: string;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  timestamp: Date;
}

interface MemoryMetrics {
  userId: string;
  sessionId?: string;
  stmUsage: number;
  ltmUsage: number;
  timestamp: Date;
}

interface DashboardMetrics {
  activeUsersLast7Days: number;
  activeUsersTrend: number; // percentage change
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
interface ChatSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  messageCount: number;
  totalTokens: number;
}

interface ChatMessage {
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
interface WorkflowLog {
  id: string;
  sessionId: string;
  step: string;
  toolCalls: string[];
  input: string;
  output: string;
  timestamp: Date;
  duration: number;
}

interface GuardrailViolation {
  id: string;
  sessionId: string;
  messageId: string;
  violationType: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
  timestamp: Date;
}

interface LLMJudgeScore {
  id: string;
  sessionId: string;
  messageId: string;
  score: number;
  criteria: string;
  feedback: string;
  timestamp: Date;
}

// Configuration
interface ModelConfig {
  id: string;
  useCase: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  topP: number;
}

interface AgentConfig {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  capabilities: string[];
}

interface ToolMCPConfig {
  id: string;
  name: string;
  type: 'tool' | 'mcp';
  isActive: boolean;
  config: Record<string, any>;
}

interface MemoryConfig {
  stmEnabled: boolean;
  ltmEnabled: boolean;
  stmMaxSize: number;
  ltmMaxSize: number;
}

// Evaluation
interface ConfusionMatrixData {
  predicted: string;
  actual: string;
  count: number;
}

interface DriftMetric {
  metric: string;
  baseline: number;
  current: number;
  drift: number;
  timestamp: Date;
}

// Feedback
interface UserFeedback {
  id: string;
  userId: string;
  sessionId: string;
  messageId?: string;
  rating: 'thumbs_up' | 'thumbs_down';
  freeText?: string;
  isHallucination: boolean;
  timestamp: Date;
}
```

### Data Service Interface

```typescript
interface IDataProvider {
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
  getGroundingViolations(filters?: any): Promise<any[]>;
  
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
```

## Data Models

### Dummy Data Generation Strategy

The dummy data provider will generate realistic data that mimics production patterns:

1. **Users**: 20-50 dummy users with varied activity levels
2. **Chat Sessions**: 100-200 sessions distributed across users
3. **Messages**: 500-1000 messages with realistic conversation patterns
4. **Metrics**: Time-series data for the last 30 days with realistic trends
5. **Violations**: 5-10% of messages flagged with various violation types
6. **Scores**: LLM judge scores following a normal distribution (mean: 0.75, std: 0.15)

### Database Schema (Future Integration)

The PostgreSQL schema will include:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_active TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Chat sessions table
CREATE TABLE chat_sessions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP,
  message_count INTEGER DEFAULT 0,
  total_tokens INTEGER DEFAULT 0
);

-- Chat messages table
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id),
  role VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW(),
  token_count INTEGER,
  has_violation BOOLEAN DEFAULT false,
  llm_judge_score DECIMAL(3,2)
);

-- Token metrics table
CREATE TABLE token_metrics (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  session_id UUID REFERENCES chat_sessions(id),
  total_tokens INTEGER NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Memory metrics table
CREATE TABLE memory_metrics (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  session_id UUID REFERENCES chat_sessions(id),
  stm_usage INTEGER NOT NULL,
  ltm_usage INTEGER NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Workflow logs table
CREATE TABLE workflow_logs (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id),
  step VARCHAR(255) NOT NULL,
  tool_calls TEXT[],
  input TEXT,
  output TEXT,
  timestamp TIMESTAMP DEFAULT NOW(),
  duration INTEGER
);

-- Guardrail violations table
CREATE TABLE guardrail_violations (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES chat_sessions(id),
  message_id UUID REFERENCES chat_messages(id),
  violation_type VARCHAR(255) NOT NULL,
  severity VARCHAR(50) NOT NULL,
  details TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Additional tables for other entities...
```

## Error Handling

### Error Types

1. **Authentication Errors**: Invalid credentials, expired sessions
2. **Data Fetch Errors**: Network failures, timeout errors
3. **Validation Errors**: Invalid configuration inputs
4. **Permission Errors**: Unauthorized access attempts

### Error Handling Strategy

```typescript
class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500
  ) {
    super(message);
  }
}

// Error boundary component for React
class ErrorBoundary extends React.Component {
  // Catches rendering errors
}

// Service-level error handling
async function handleServiceError(error: any): Promise<never> {
  if (error.response) {
    // API error
    throw new AppError(
      'API_ERROR',
      error.response.data.message,
      error.response.status
    );
  } else if (error.request) {
    // Network error
    throw new AppError('NETWORK_ERROR', 'Network connection failed', 503);
  } else {
    // Unknown error
    throw new AppError('UNKNOWN_ERROR', error.message, 500);
  }
}
```

### User-Facing Error Messages

- Display toast notifications for transient errors
- Show error states in components for data fetch failures
- Provide retry mechanisms for failed operations
- Log errors to console for debugging (in development)

## Testing Strategy

### Unit Testing

- **Components**: Test individual React components with React Testing Library
- **Services**: Test data service methods with mocked providers
- **Utilities**: Test helper functions and data transformations
- **Coverage Target**: 70%+ code coverage

### Integration Testing

- **Data Flow**: Test data flow from provider through service to components
- **User Interactions**: Test multi-step user workflows
- **Configuration Changes**: Test config updates and their effects

### E2E Testing (Optional)

- **Critical Paths**: Login → Dashboard → Observability
- **User Management**: Create, update, deactivate users
- **Configuration**: Update model configs and verify changes

### Testing Tools

- **Unit/Integration**: Jest + React Testing Library
- **E2E**: Playwright or Cypress (optional)
- **Mocking**: MSW (Mock Service Worker) for API mocking

## UI/UX Design Principles

### Layout

- **Sidebar Navigation**: Fixed left sidebar with main navigation items
- **Header**: Top bar with user info, notifications, and logout
- **Content Area**: Main content area with breadcrumbs and page title
- **Responsive**: Mobile-friendly responsive design

### Visual Design

- **Color Scheme**: Professional blue/gray palette with accent colors for alerts
- **Typography**: Clear, readable fonts (Inter, Roboto, or system fonts)
- **Spacing**: Consistent spacing using 8px grid system
- **Cards**: Use cards for grouping related information

### Data Visualization

- **Charts**: Line charts for trends, bar charts for comparisons, pie charts for distributions
- **Tables**: Sortable, filterable tables with pagination
- **Indicators**: Color-coded indicators for status (green/yellow/red)
- **Trends**: Up/down arrows with percentage changes

### Interaction Patterns

- **Loading States**: Skeleton loaders for data fetching
- **Empty States**: Helpful messages when no data is available
- **Confirmations**: Modal dialogs for destructive actions
- **Feedback**: Toast notifications for action results

## Performance Considerations

### Optimization Strategies

1. **Code Splitting**: Lazy load routes and heavy components
2. **Memoization**: Use React.memo and useMemo for expensive computations
3. **Virtual Scrolling**: For large lists (messages, logs)
4. **Debouncing**: For search and filter inputs
5. **Caching**: Cache frequently accessed data in memory

### Data Loading

- **Pagination**: Load data in chunks (20-50 items per page)
- **Infinite Scroll**: For chat messages and logs
- **Polling**: Auto-refresh dashboard metrics every 30-60 seconds
- **Lazy Loading**: Load detailed data only when needed

## Security Considerations

### Authentication

- **JWT Tokens**: Store in httpOnly cookies or secure localStorage
- **Session Management**: Auto-logout after inactivity
- **Password Requirements**: Enforce strong password policies (future)

### Authorization

- **Role-Based Access**: Admin-only access to configuration pages
- **API Security**: Validate all requests on backend
- **Input Validation**: Sanitize all user inputs

### Data Protection

- **Sensitive Data**: Mask or redact sensitive information in logs
- **HTTPS**: Enforce HTTPS in production
- **CORS**: Configure proper CORS policies

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for live metrics
2. **Advanced Filtering**: Complex query builder for logs and messages
3. **Export Functionality**: Export data to CSV/JSON
4. **Alerting**: Email/Slack notifications for critical events
5. **Custom Dashboards**: User-configurable dashboard widgets
6. **Audit Logs**: Track all admin actions
7. **Multi-tenancy**: Support for multiple organizations
