# Admin Dashboard Project Structure

## Overview
This is a React TypeScript application built with Vite for the RM-Chatbot Admin Dashboard.

## Technology Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router DOM
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Styling**: Emotion (CSS-in-JS)

## Folder Structure

```
admin-dashboard/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── auth/           # Authentication components
│   │   ├── dashboard/      # Dashboard-specific components
│   │   ├── observability/  # Observability components
│   │   ├── chat-trace/     # Chat traceability components
│   │   ├── config/         # Configuration management components
│   │   ├── users/          # User management components
│   │   ├── evaluation/     # Evaluation metrics components
│   │   └── common/         # Shared/common components
│   ├── pages/              # Page-level components
│   ├── services/           # Service layer (API calls, business logic)
│   ├── providers/          # Data providers (dummy/real data)
│   ├── contexts/           # React contexts for state management
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript type definitions
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── public/                 # Static assets
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── package.json            # Project dependencies
```

## Key Features
- **TypeScript Strict Mode**: Enabled for type safety
- **Modular Architecture**: Clear separation of concerns
- **Data Provider Pattern**: Abstraction layer for easy switching between dummy and real data
- **Component-Based Design**: Reusable, maintainable components

## Getting Started

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Development Guidelines

### Component Organization
- Place components in appropriate subdirectories based on their purpose
- Keep components small and focused on a single responsibility
- Use TypeScript interfaces from `types/index.ts`

### Data Flow
1. **Pages** fetch data using services
2. **Services** interact with data providers
3. **Data Providers** implement the `IDataProvider` interface
4. **Components** receive data via props or contexts

### Type Safety
- All components should use proper TypeScript types
- Import types from `types/index.ts`
- Avoid using `any` type

## Next Steps
Refer to `.kiro/specs/admin-dashboard/tasks.md` for the implementation plan.
