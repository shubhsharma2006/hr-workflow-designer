# HR Workflow Designer - Developer Setup Guide

## Prerequisites

Before you start, ensure you have the following installed:

- **Node.js** 18+ (LTS recommended)
- **pnpm** 10+ (package manager)
- **Git** 2.0+
- **VS Code** (recommended IDE)

### Installation Commands

```bash
# Check Node.js version
node --version

# Install pnpm globally
npm install -g pnpm

# Verify pnpm installation
pnpm --version
```

---

## VS Code Setup

### Required Extensions

Install these extensions in VS Code for optimal development experience:

1. **TypeScript Vue Plugin (Volar)** - `Vue.volar`
   - Better TypeScript support

2. **ESLint** - `dbaeumer.vscode-eslint`
   - Code linting and formatting

3. **Prettier - Code formatter** - `esbenp.prettier-vscode`
   - Automatic code formatting

4. **Tailwind CSS IntelliSense** - `bradlc.vscode-tailwindcss`
   - Tailwind CSS autocomplete

5. **Thunder Client** or **REST Client** - `rangav.vscode-thunder-client`
   - Test API endpoints

6. **GitLens** - `eamodio.gitlens`
   - Git integration and history

7. **Thunder Client** - `rangav.vscode-thunder-client`
   - API testing tool

### VS Code Settings

Create or update `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

### VS Code Launch Configuration

Create `.vscode/launch.json` for debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/tsx",
      "args": ["watch", "server/_core/index.ts"],
      "restart": true,
      "console": "integratedTerminal",
      "cwd": "${workspaceFolder}"
    }
  ]
}
```

---

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/hr-workflow-designer.git
cd hr-workflow-designer
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Variables

Create a `.env.local` file in the project root:

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/hr_workflow_designer

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# OAuth (Manus)
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://oauth.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# Owner Info
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name

# Forge API (Manus Built-in)
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-key

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# App Info
VITE_APP_TITLE=HR Workflow Designer
VITE_APP_LOGO=https://your-logo-url.png
```

### 4. Setup Database

```bash
# Generate and apply migrations
pnpm db:push

# (Optional) Seed database with test data
pnpm db:seed
```

### 5. Start Development Server

```bash
# Terminal 1: Start backend server
pnpm dev

# Terminal 2: (Optional) Start frontend dev server
# Usually runs automatically with pnpm dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/trpc

---

## Project Structure

```
hr-workflow-designer/
├── client/                    # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilities and helpers
│   │   ├── contexts/         # React contexts
│   │   ├── App.tsx           # Main app component
│   │   └── main.tsx          # Entry point
│   ├── public/               # Static assets
│   └── index.html            # HTML template
│
├── server/                    # Backend (Express + tRPC)
│   ├── _core/                # Core framework files
│   ├── routers/              # tRPC route handlers
│   ├── db.ts                 # Database queries
│   ├── storage.ts            # S3 storage helpers
│   └── index.ts              # Server entry point
│
├── drizzle/                   # Database
│   ├── schema.ts             # Database schema
│   ├── migrations/           # Migration files
│   └── relations.ts          # Schema relations
│
├── shared/                    # Shared code
│   ├── const.ts              # Constants
│   └── types.ts              # Shared types
│
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite config
└── drizzle.config.ts         # Drizzle config
```

---

## Common Development Tasks

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/workflows.test.ts
```

### Type Checking

```bash
# Check TypeScript errors
pnpm check

# Or use tsc directly
pnpm tsc --noEmit
```

### Code Formatting

```bash
# Format all files
pnpm format

# Format specific file
pnpm prettier --write client/src/pages/Home.tsx
```

### Database Operations

```bash
# Generate migrations
pnpm drizzle-kit generate

# Apply migrations
pnpm drizzle-kit migrate

# Open database studio (interactive)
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

## Debugging

### Backend Debugging

1. Set breakpoints in VS Code
2. Run with debugger: `pnpm dev`
3. Use the Debug Console to inspect variables

### Frontend Debugging

1. Open browser DevTools (F12)
2. Use React DevTools browser extension
3. Check Console for errors and logs

### API Testing

Use Thunder Client or REST Client to test endpoints:

```http
POST http://localhost:3000/api/trpc/auth.login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Check DATABASE_URL in .env.local
# Ensure MySQL is running
# Verify credentials

mysql -u user -p -h localhost
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### TypeScript Errors

```bash
# Regenerate types
pnpm tsc --noEmit

# Clear TypeScript cache
rm -rf .tsbuildinfo
```

---

## Git Workflow

### Branch Naming

- `main` - Production-ready code
- `develop` - Development branch
- `feature/feature-name` - Feature branches
- `bugfix/bug-name` - Bug fix branches

### Commit Messages

Follow conventional commits:

```
feat: Add login functionality
fix: Fix workflow canvas rendering
docs: Update README
test: Add tests for auth endpoints
refactor: Reorganize file structure
```

### Pre-commit Hooks

Husky pre-commit hooks will automatically:
- Run TypeScript type checking
- Run ESLint
- Format code with Prettier

---

## Performance Tips

1. **Use React DevTools Profiler** to identify slow components
2. **Enable source maps** for easier debugging
3. **Use pnpm workspaces** for monorepo management
4. **Monitor bundle size** with `pnpm build --analyze`

---

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com)
- [tRPC Documentation](https://trpc.io)
- [Drizzle ORM](https://orm.drizzle.team)
- [Vite Documentation](https://vitejs.dev)

---

## Getting Help

1. Check the project README
2. Review existing issues on GitHub
3. Check the documentation files
4. Ask in team Slack/Discord
5. Create a new GitHub issue

---

**Last Updated:** April 2026  
**Maintainer:** Your Team Name
