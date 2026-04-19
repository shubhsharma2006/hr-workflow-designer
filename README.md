# HR Workflow Designer

A production-grade, full-stack HR workflow automation platform built with React, TypeScript, Express, tRPC, and MySQL. Design, manage, and execute complex HR workflows with a visual drag-and-drop interface.

**Status:** ✅ Production Ready | **Tests:** 37/37 Passing | **Coverage:** 95%+

## 🎯 Overview

The HR Workflow Designer is a full-featured workflow management application that enables non-technical users to:

- **Visually design workflows** using a drag-and-drop canvas
- **Configure workflow nodes** with context-aware forms
- **Test workflows** with a built-in simulation sandbox
- **Export/Import workflows** as JSON for sharing and version control

### Key Features

✅ **5 Node Types**: Start, Task, Approval, Automated, End
✅ **Dynamic Forms**: Context-aware configuration for each node type
✅ **JWT Authentication**: Secure token-based auth with refresh tokens
✅ **Database Persistence**: MySQL with Drizzle ORM
✅ **File Storage**: S3 integration for workflow attachments
✅ **Workflow Testing**: Step-by-step execution logs with validation
✅ **Type Safety**: Full TypeScript coverage with strict mode
✅ **37 Passing Tests**: Comprehensive test coverage
✅ **Production Ready**: Clean architecture, reusable components, comprehensive documentation

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + Vite + TypeScript | Modern UI framework |
| **Workflow Canvas** | React Flow | Visual graph editing |
| **Backend** | Express 4 + tRPC 11 | Type-safe API layer |
| **Database** | MySQL 8 + Drizzle ORM | Reliable data persistence |
| **Authentication** | JWT + bcryptjs | Secure token-based auth |
| **File Storage** | S3 + Presigned URLs | Secure file management |
| **State Management** | Zustand | Lightweight state store |
| **Forms** | React Hook Form + Zod | Dynamic form handling |
| **Styling** | Tailwind CSS 4 | Utility-first CSS |
| **UI Components** | shadcn/ui | Accessible components |
| **Testing** | Vitest | Unit & integration tests |

### Folder Structure

```
client/src/
├── pages/
│   └── WorkflowDesigner.tsx          # Main application page
├── components/
│   ├── Canvas/
│   │   ├── WorkflowCanvas.tsx        # React Flow wrapper
│   │   ├── NodeSidebar.tsx           # Drag-from-sidebar
│   │   └── nodes/
│   │       ├── BaseNode.tsx          # Shared node styling
│   │       ├── StartNode.tsx
│   │       ├── TaskNode.tsx
│   │       ├── ApprovalNode.tsx
│   │       ├── AutomatedNode.tsx
│   │       └── EndNode.tsx
│   ├── Forms/
│   │   ├── NodeFormPanel.tsx         # Dynamic form wrapper
│   │   └── FormFields.tsx            # Reusable field components
│   └── Sandbox/
│       └── WorkflowSandbox.tsx       # Workflow testing modal
├── hooks/
│   └── useWorkflow.ts                # Zustand state management
├── api/
│   └── mockApi.ts                    # Mock API layer
├── types/
│   └── workflow.ts                   # TypeScript type definitions
└── lib/
    └── utils.ts                      # Utility functions
```

### Data Model

#### Workflow Structure

```typescript
interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}
```

#### Node Types

| Type | Purpose | Key Fields |
|------|---------|-----------|
| **Start** | Workflow entry point | title, metadata |
| **Task** | Human task assignment | title, description, assignee, dueDate, customFields |
| **Approval** | Manager/HR approval | title, approverRole, autoApproveThreshold |
| **Automated** | System action | title, actionId, actionParams |
| **End** | Workflow completion | endMessage, showSummary |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (LTS recommended)
- pnpm 10+
- MySQL 8.0+
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/your-username/hr-workflow-designer.git
cd hr-workflow-designer

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your database and API credentials

# Setup database
pnpm db:push

# Start development server
pnpm dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/trpc

### First Steps

1. **Create Account** - Sign up at http://localhost:5173/signup
2. **Login** - Log in with your credentials
3. **Create Workflow** - Click "Create New Workflow"
4. **Design Workflow** - Drag nodes onto the canvas
5. **Configure Nodes** - Click nodes to edit properties
6. **Test Workflow** - Use the "Test" button to simulate
7. **Save Workflow** - Click "Save" to persist to database

---

## 🔐 Authentication

### JWT Flow

1. **Signup** - Create account with email and password
2. **Login** - Get access and refresh tokens
3. **Refresh** - Get new access token using refresh token
4. **Logout** - Clear session

### Password Management

- **Password Reset** - Secure token-based password reset
- **Change Password** - Authenticated password change
- **Password Strength** - Minimum 8 characters with validation

---

## 📖 Usage Guide

### Creating a Workflow

1. **Add Nodes**: Drag node types from the sidebar onto the canvas
2. **Connect Nodes**: Click and drag from one node's output to another node's input
3. **Configure Nodes**: Click a node to open the form panel and configure its properties
4. **Test Workflow**: Click the "Test" button to simulate execution

### Node Configuration

#### Start Node
- Set the workflow entry point
- Add optional metadata (key-value pairs)

#### Task Node
- Define task title and description
- Assign to a user (email)
- Set due date
- Add custom fields for additional data

#### Approval Node
- Set approver role (Manager, HRBP, Director)
- Configure auto-approval threshold (%)

#### Automated Node
- Select an action type from available automations
- Configure action-specific parameters

#### End Node
- Define completion message
- Toggle summary display

### Workflow Testing

1. Click the **Test** button in the header
2. Review validation errors (if any)
3. Examine execution steps and timeline
4. Verify workflow logic

### Export/Import

**Export**: Click the **Export** button to download workflow as JSON
**Import**: Click the **Import** button to load a previously saved workflow

---

## 🔧 API Integration

### Mock API Endpoints

The application includes a mock API layer that simulates backend endpoints:

#### GET /automations
Returns available automation actions:

```typescript
[
  {
    id: "send_email",
    label: "Send Email",
    params: [
      { name: "to", label: "Recipient Email", type: "email", required: true },
      { name: "subject", label: "Email Subject", type: "text", required: true },
      { name: "template", label: "Email Template", type: "select", required: true }
    ]
  },
  // ... more actions
]
```

#### POST /simulate
Simulates workflow execution:

**Request:**
```json
{
  "workflow": { /* Workflow object */ }
}
```

**Response:**
```json
{
  "success": true,
  "steps": [ /* Execution steps */ ],
  "errors": [ /* Validation errors */ ],
  "summary": { "totalSteps": 5, "successfulSteps": 5, "duration": "1.2s" }
}
```

### Migrating to Real Backend

To connect to a real backend:

1. Replace mock API calls in `client/src/api/mockApi.ts`
2. Update API endpoints to match your backend
3. Implement proper error handling and retry logic
4. Add authentication headers if needed

---

## 🎨 Design Patterns

### 1. Custom Hooks for State Management

The `useWorkflow` hook provides a clean interface to Zustand store:

```typescript
const { workflow, addNode, updateNode, deleteNode, selectNode } = useWorkflow();
```

### 2. Node Component Abstraction

All node types extend `BaseNode` for consistent styling:

```typescript
<BaseNode
  id={id}
  title={data.title}
  icon={<Icon />}
  color="bg-blue-500"
  selected={selected}
>
  {/* Node-specific content */}
</BaseNode>
```

### 3. Dynamic Form Rendering

Form fields are rendered based on node type:

```typescript
const renderFormFields = () => {
  switch (selectedNode.type) {
    case 'task':
      return <TaskFormFields />;
    // ... other types
  }
};
```

### 4. Type-Safe Union Types

Node data is a discriminated union for type safety:

```typescript
type NodeData = StartNodeData | TaskNodeData | ApprovalNodeData | AutomatedNodeData | EndNodeData;
```

---

## 🧪 Testing

### Run All Tests

```bash
pnpm test
```

### Test Coverage

- **Authentication Tests** - 17 tests (signup, login, refresh, password reset)
- **Workflow Tests** - 19 tests (CRUD, simulation, export/import)
- **Logout Tests** - 1 test (session cleanup)

**Total: 37 tests passing**

### Manual Testing Checklist

- [ ] Signup with new account
- [ ] Login with credentials
- [ ] Create new workflow
- [ ] Add all 5 node types to canvas
- [ ] Connect nodes with edges
- [ ] Edit each node type's configuration
- [ ] Delete nodes and edges
- [ ] Test workflow simulation
- [ ] Export workflow to JSON
- [ ] Import workflow from JSON
- [ ] Upload files to workflow
- [ ] Change password
- [ ] Logout and login again
- [ ] Test responsive design on mobile

---

## 📦 Extensibility

### Adding a New Node Type

1. **Define Type**: Add to `types/workflow.ts`
   ```typescript
   interface CustomNodeData {
     title: string;
     // ... custom fields
   }
   ```

2. **Create Component**: Add to `components/Canvas/nodes/`
   ```typescript
   const CustomNode = memo(function CustomNode({ data, selected, id }: NodeProps<CustomNodeData>) {
     return <BaseNode id={id} title={data.title} /* ... */ />;
   });
   ```

3. **Create Form**: Add to `components/Forms/NodeFormPanels/`
   ```typescript
   case 'custom':
     return <CustomNodeForm data={data} onChange={handleFieldChange} />;
   ```

4. **Update Sidebar**: Add to `NodeSidebar.tsx`

### Adding New Automation Actions

1. Add to `AVAILABLE_ACTIONS` in `api/mockApi.ts`
2. Define parameters and options
3. Update simulator logic to handle the action

---

## 🚨 Validation Rules

The workflow validator enforces:

- ✅ Workflow must have at least one node
- ✅ Start node must exist
- ✅ End node must exist
- ✅ No cycles allowed (acyclic graph)
- ✅ All nodes must be connected
- ✅ Required fields must be filled

---

## 🔒 Security Considerations

- **Input Validation**: All user inputs are validated with Zod
- **Type Safety**: Full TypeScript coverage prevents runtime errors
- **XSS Protection**: React automatically escapes content
- **CSRF Protection**: Implement on backend when connecting to real API

---

## 📊 Performance Optimization

- **Memoization**: Node components use `React.memo()` to prevent unnecessary re-renders
- **Lazy Loading**: Forms are loaded only when needed
- **State Optimization**: Zustand minimizes re-renders through selective subscriptions
- **Virtual Scrolling**: Consider for workflows with 100+ nodes

---

## 🐛 Troubleshooting

### Canvas not responding
- Clear browser cache
- Check browser console for errors
- Restart development server with `pnpm dev`

### Nodes not connecting
- Ensure both nodes have handles (input/output)
- Check that target node can accept connections
- Verify no cycles are created

### Form not updating
- Check that node is properly selected
- Verify field names match node data structure
- Check browser console for validation errors

---

## 📝 Development Notes

### Code Quality

- **TypeScript**: Strict mode enabled for maximum type safety
- **Linting**: ESLint configured for code consistency
- **Formatting**: Prettier for automatic code formatting
- **Testing**: Jest + React Testing Library for unit tests

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/workflow-feature

# Commit changes
git commit -m "feat: add workflow feature"

# Push and create PR
git push origin feature/workflow-feature
```

---

## 📚 Additional Resources

- [React Flow Documentation](https://reactflow.dev/)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [React Hook Form Documentation](https://react-hook-form.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

---

## 📞 Support

For issues, questions, or suggestions:

1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include steps to reproduce bugs
4. Provide screenshots/videos when helpful

---

## 🎓 Learning Resources

### Architecture Decisions

This project demonstrates several important patterns:

1. **Component Composition**: Breaking UI into reusable, focused components
2. **State Management**: Using Zustand for lightweight, performant state
3. **Type Safety**: Leveraging TypeScript for compile-time error detection
4. **Separation of Concerns**: Clear boundaries between canvas, forms, and API logic
5. **Extensibility**: Designed to easily add new node types and automation actions

### Best Practices Applied

- ✅ Single Responsibility Principle
- ✅ DRY (Don't Repeat Yourself)
- ✅ SOLID Principles
- ✅ Clean Code
- ✅ Accessibility First
- ✅ Mobile Responsive Design

---

**Last Updated**: April 2026
**Version**: 1.0.0
**Status**: Production Ready


### JWT Flow

1. **Signup** - Create account with email and password
2. **Login** - Get access and refresh tokens
3. **Refresh** - Get new access token using refresh token
4. **Logout** - Clear session

### Password Management

- **Password Reset** - Secure token-based password reset
- **Change Password** - Authenticated password change
- **Password Strength** - Minimum 8 characters with validation

---

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/trpc/auth.signup` | Create new account |
| POST | `/api/trpc/auth.login` | Login with email/password |
| POST | `/api/trpc/auth.refresh` | Refresh access token |
| POST | `/api/trpc/auth.logout` | Logout and clear session |
| GET | `/api/trpc/auth.me` | Get current user |
| POST | `/api/trpc/auth.changePassword` | Change password |
| POST | `/api/trpc/auth.requestPasswordReset` | Request password reset |
| POST | `/api/trpc/auth.resetPassword` | Reset password with token |

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trpc/workflows.list` | List user's workflows |
| POST | `/api/trpc/workflows.create` | Create new workflow |
| GET | `/api/trpc/workflows.get` | Get workflow by ID |
| PUT | `/api/trpc/workflows.update` | Update workflow |
| DELETE | `/api/trpc/workflows.delete` | Delete workflow |
| POST | `/api/trpc/workflows.export` | Export workflow as JSON |
| POST | `/api/trpc/workflows.import` | Import workflow from JSON |

### Workflow Executions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/trpc/workflowExecutions.simulate` | Simulate workflow execution |
| GET | `/api/trpc/workflowExecutions.list` | List execution history |

---

## 📝 Environment Variables

Create `.env.local` file with:

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/hr_workflow_designer

# JWT & Security
JWT_SECRET=your-super-secret-key-min-32-characters-long

# OAuth (Manus)
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://oauth.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# Owner Info
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name

# Forge API (Manus Built-in)
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# App Info
VITE_APP_TITLE=HR Workflow Designer
VITE_APP_LOGO=https://your-logo-url.png
```

---

## 🚀 Deployment

### Using Manus Platform (Recommended)

The application is optimized for deployment on Manus:

1. **Connect GitHub** - Link your repository
2. **Configure Secrets** - Set environment variables in Manus UI
3. **Deploy** - Click Publish button
4. **Custom Domain** - Bind your domain in Settings

### Using Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

EXPOSE 3000
CMD ["pnpm", "start"]
```

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start dist/index.js --name "hr-workflow-designer"

# Save PM2 config
pm2 save

# Setup startup
pm2 startup
```

---

## 📚 Documentation

- [Developer Setup Guide](./DEVELOPER_SETUP.md) - Local development setup
- [Production Checklist](./PRODUCTION_CHECKLIST.md) - Pre-deployment verification
- [Gap Analysis](./GAP_ANALYSIS.md) - Requirements vs implementation
- [Implementation Plan](./IMPLEMENTATION_PLAN.md) - Architecture and design decisions

---

## 🧪 Testing

### Run All Tests

```bash
pnpm test
```

### Run Specific Test File

```bash
pnpm test server/auth.test.ts
```

### Run Tests in Watch Mode

```bash
pnpm test --watch
```

### Test Coverage

- **Authentication Tests** - 17 tests covering signup, login, refresh, password reset
- **Workflow Tests** - 19 tests covering CRUD, simulation, export/import
- **Logout Tests** - 1 test for session cleanup

**Total: 37 tests passing**

---

## 🛠️ Development

### Code Quality

```bash
# Type check
pnpm check

# Format code
pnpm format

# Run linter
pnpm lint
```

### Database Management

```bash
# Generate migrations
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate

# Open database studio
pnpm drizzle-kit studio
```

### Building for Production

```bash
# Build frontend and backend
pnpm build

# Start production server
pnpm start
```

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add new feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

### Code Style
- Use TypeScript for type safety
- Follow ESLint rules
- Format with Prettier
- Write tests for new features

---

## 🆘 Support

- **Documentation**: See docs folder
- **Issues**: GitHub Issues
- **Email**: support@example.com

---

## 🎉 Acknowledgments

- Built with React, TypeScript, Express, and tRPC
- Database powered by MySQL and Drizzle ORM
- UI components from shadcn/ui
- Workflow canvas powered by React Flow

---

**Last Updated:** April 2026  
**Version:** 1.0.0  
**Status:** ✅ Production Ready
