# RM-Chatbot Admin Dashboard

A comprehensive administrative interface for monitoring and managing the RM-Chatbot system. Built with React, TypeScript, and Material-UI.

## Overview

The Admin Dashboard provides real-time insights into chatbot operations, including:

- **Dashboard**: Aggregated metrics with active users, token usage, and memory consumption
- **Observability**: Workflow logs, guardrail violations, LLM judge scores, and retry events
- **Chat Traceability**: Full conversation history with user, session, and message-level details
- **Token & Memory Metrics**: Detailed usage analytics with drill-down capabilities
- **Configuration**: Manage models, agents, tools, MCPs, and memory settings
- **Evaluation**: Confusion matrix and drift detection for model performance
- **User Management**: User administration and feedback collection

## Features

- 🔐 **Secure Authentication** - Role-based access control
- 📊 **Real-time Metrics** - Auto-refreshing dashboards with trend indicators
- 🎨 **Dark Mode** - Toggle between light and dark themes
- 📱 **Responsive Design** - Optimized for mobile, tablet, and desktop
- ⚡ **Performance Optimized** - Code splitting, lazy loading, and data caching
- 🔍 **Advanced Filtering** - Search and filter across all data views
- 📈 **Data Visualization** - Interactive charts and graphs using Recharts
- 🚨 **Error Handling** - Comprehensive error boundaries and user feedback

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Material-UI (MUI)** - Component library
- **React Router** - Client-side routing
- **Recharts** - Data visualization
- **Axios** - HTTP client

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Clone the repository and navigate to the admin-dashboard directory:

```bash
cd admin-dashboard
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Default Login Credentials

The application uses a dummy data provider for development. Use these credentials to log in:

- **Username**: `admin`
- **Password**: `admin123`


## Project Structure

```
admin-dashboard/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── auth/           # Authentication components
│   │   ├── chat-trace/     # Chat traceability components
│   │   ├── common/         # Shared components (Layout, Header, Sidebar)
│   │   ├── config/         # Configuration management components
│   │   ├── dashboard/      # Dashboard-specific components
│   │   ├── evaluation/     # Evaluation metrics components
│   │   ├── metrics/        # Token and memory metrics components
│   │   ├── observability/  # Observability components
│   │   └── users/          # User management components
│   ├── contexts/           # React contexts (Auth, Theme, Toast)
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Page components
│   ├── providers/          # Data providers (dummy and real)
│   ├── services/           # Data service layer
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── public/                 # Static assets
└── package.json            # Project dependencies
```

## Dummy Data Provider

The `DummyDataProvider` generates realistic mock data for development and testing:

- **Users**: 20-50 user profiles with varied activity levels
- **Chat Sessions**: 100-200 sessions distributed across users
- **Messages**: 500-1000 messages with realistic conversation patterns
- **Metrics**: Time-series data for tokens and memory (30 days)
- **Events**: Guardrail violations, LLM scores, workflow logs
- **Configurations**: Model, agent, and tool/MCP settings

All data is generated with realistic patterns and includes:
- Timestamps with proper chronological ordering
- Relationships between entities (users → sessions → messages)
- Simulated network latency (100-300ms)
- In-memory persistence for session consistency

### Data Generation Logic

The dummy data generator (`src/providers/dummyDataGenerator.ts`) creates:

1. **Users**: Random usernames, emails, roles, and activity status
2. **Sessions**: Distributed across users with realistic timestamps
3. **Messages**: Alternating user/assistant messages with metadata
4. **Token Metrics**: Daily aggregates with realistic usage patterns
5. **Memory Metrics**: STM/LTM usage correlated with activity
6. **Violations**: Random guardrail and grounding violations (5-10% of messages)
7. **LLM Scores**: Normal distribution around 0.7-0.9 range
8. **Workflow Logs**: Multi-step workflows with tool calls and data


## Switching to Real Backend

To connect the dashboard to a real backend API:

### Step 1: Create Real Data Provider

Create a new file `src/providers/realDataProvider.ts`:

```typescript
import axios from 'axios';
import type { IDataProvider, AuthState, User, /* ... other types */ } from '../types';

export class RealDataProvider implements IDataProvider {
  private apiClient = axios.create({
    baseURL: process.env.VITE_API_URL || 'http://localhost:3000/api',
    timeout: 10000,
  });

  async login(username: string, password: string): Promise<AuthState> {
    const response = await this.apiClient.post('/auth/login', {
      username,
      password,
    });
    return response.data;
  }

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const response = await this.apiClient.get('/dashboard/metrics');
    return response.data;
  }

  // Implement all other IDataProvider methods...
}
```

### Step 2: Update Data Service Factory

Modify `src/services/dataServiceFactory.ts`:

```typescript
import { RealDataProvider } from '../providers/realDataProvider';
import { DummyDataProvider } from '../providers/dummyDataProvider';
import { DataService } from './dataService';

export function getDataService(): DataService {
  // Use environment variable to switch providers
  const useDummyData = import.meta.env.VITE_USE_DUMMY_DATA === 'true';
  
  const provider = useDummyData 
    ? new DummyDataProvider() 
    : new RealDataProvider();
    
  return new DataService(provider);
}
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root:

```bash
# API Configuration
VITE_API_URL=https://your-api-url.com/api
VITE_USE_DUMMY_DATA=false

# Optional: API Key
VITE_API_KEY=your-api-key
```

### Step 4: Update API Client with Authentication

Add token management to your real data provider:

```typescript
export class RealDataProvider implements IDataProvider {
  private apiClient = axios.create({
    baseURL: process.env.VITE_API_URL,
  });

  constructor() {
    // Add auth token to requests
    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async login(username: string, password: string): Promise<AuthState> {
    const response = await this.apiClient.post('/auth/login', {
      username,
      password,
    });
    
    // Store token
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    
    return response.data;
  }
}
```


## Performance Optimizations

The dashboard implements several performance optimizations:

### 1. Code Splitting
Routes are lazy-loaded to reduce initial bundle size:

```typescript
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
```

### 2. React.memo
Expensive components are memoized to prevent unnecessary re-renders:

```typescript
export const MetricsCard = React.memo(({ title, value, trend }) => {
  // Component logic
});
```

### 3. Debounced Search
Search inputs use debouncing to reduce API calls:

```typescript
const debouncedSearchTerm = useDebounce(searchTerm, 300);
```

### 4. Virtual Scrolling
Large lists use virtual scrolling for better performance:

```typescript
<VirtualList
  items={messages}
  itemHeight={80}
  containerHeight={600}
  renderItem={(item) => <MessageItem message={item} />}
/>
```

### 5. Data Caching
The DataService implements caching with configurable TTL:

```typescript
// Cache dashboard metrics for 30 seconds
await dataService.getDashboardMetrics(); // Cached automatically
```

## Available Scripts

- `npm run dev` - Start development server (http://localhost:5173)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Features by Page

### Dashboard
- Active users (7-day trend)
- Total token usage with top 5 users
- Memory metrics (STM/LTM) with top 5 users
- Critical events panel (violations, hallucinations, retries)
- Auto-refresh every 60 seconds

### Observability
- Workflow logs with step-by-step execution
- Guardrail violations with severity indicators
- LLM judge scores with criteria breakdown
- Grounding violations tracking
- Retry events monitoring
- Categorized logs viewer

### Chat Traceability
- Three-level hierarchy: Users → Sessions → Messages
- Real-time activity indicators
- Search and filter capabilities
- Message metadata (tokens, violations, scores)
- Breadcrumb navigation

### Token & Memory Metrics
- User-level and session-level metrics
- Drill-down from user to session
- Trend charts (30-day history)
- Token breakdown (input/output)
- Memory usage (STM/LTM)

### Configuration
- Model configuration per use case
- LLM-as-a-judge settings
- Memory configuration (STM/LTM toggles)
- Agent management (enable/disable, add new)
- Tool and MCP configuration

### Evaluation
- Confusion matrix visualization
- Accuracy, precision, recall metrics
- Drift detection with baseline comparison
- Time-series drift charts

### User Management
- User list with activity status
- User activation/deactivation
- Feedback collection (thumbs up/down)
- Survey responses
- Hallucination flagging


## Customization

### Theme Customization

Edit `src/contexts/ThemeContext.tsx` to customize colors and styles:

```typescript
const theme = createTheme({
  palette: {
    mode,
    primary: {
      main: '#667eea', // Change primary color
    },
    secondary: {
      main: '#764ba2', // Change secondary color
    },
  },
});
```

### Adding New Pages

1. Create page component in `src/pages/`:

```typescript
// src/pages/NewPage.tsx
export const NewPage = () => {
  return <Layout><h1>New Page</h1></Layout>;
};
```

2. Add route in `src/App.tsx`:

```typescript
const NewPage = lazy(() => import('./pages/NewPage').then(m => ({ default: m.NewPage })));

// In Routes:
<Route path="/new-page" element={<ProtectedRoute><NewPage /></ProtectedRoute>} />
```

3. Add navigation item in `src/components/common/Sidebar.tsx`:

```typescript
const navItems = [
  // ... existing items
  { text: 'New Page', icon: <NewIcon />, path: '/new-page' },
];
```

## Troubleshooting

### Port Already in Use

If port 5173 is already in use, you can change it in `vite.config.ts`:

```typescript
export default defineConfig({
  server: {
    port: 3000, // Change to desired port
  },
});
```

### Build Errors

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Type Errors

Ensure TypeScript is properly configured:

```bash
npm run build
```

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)

## Contributing

1. Follow the existing code structure and naming conventions
2. Add TypeScript types for all new code
3. Use Material-UI components for consistency
4. Test on multiple screen sizes
5. Add comments for complex logic

## License

Copyright © 2024 RM-Chatbot. All rights reserved.

## Support

For issues or questions, please contact the development team or create an issue in the repository.
