# HR Workflow Designer

A production-grade visual workflow designer built with React, React Flow, and TypeScript. Designed for HR administrators to create, configure, and test internal workflows such as onboarding, leave approval, and document verification.

## 🎯 Overview

The HR Workflow Designer is a full-featured workflow management application that enables non-technical users to:

- **Visually design workflows** using a drag-and-drop canvas
- **Configure workflow nodes** with context-aware forms
- **Test workflows** with a built-in simulation sandbox
- **Export/Import workflows** as JSON for sharing and version control

### Key Features

✅ **5 Node Types**: Start, Task, Approval, Automated, End
✅ **Dynamic Forms**: Context-aware configuration for each node type
✅ **Mock API Integration**: Realistic automation actions and workflow simulation
✅ **Workflow Testing**: Step-by-step execution logs with validation
✅ **Type Safety**: Full TypeScript coverage with strict mode
✅ **Production Ready**: Clean architecture, reusable components, comprehensive documentation

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend Framework** | React 19 + TypeScript | UI components and state management |
| **Workflow Canvas** | React Flow | Visual graph editing and node management |
| **State Management** | Zustand | Lightweight, performant state store |
| **Forms** | React Hook Form + Zod | Dynamic form handling with validation |
| **Styling** | Tailwind CSS 4 | Utility-first CSS framework |
| **UI Components** | shadcn/ui | Pre-built accessible components |
| **Icons** | Lucide React | Consistent icon library |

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

- Node.js 18+ and pnpm
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Run TypeScript checks
pnpm check
```

The application will be available at `http://localhost:3000`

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

### Unit Tests

```bash
# Run unit tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate coverage report
pnpm test:coverage
```

### Manual Testing Checklist

- [ ] Add all 5 node types to canvas
- [ ] Connect nodes with edges
- [ ] Edit each node type's configuration
- [ ] Delete nodes and edges
- [ ] Test workflow simulation with valid workflow
- [ ] Test workflow simulation with invalid workflow
- [ ] Export workflow to JSON
- [ ] Import workflow from JSON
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
