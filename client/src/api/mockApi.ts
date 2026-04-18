/**
 * Mock API Layer
 * 
 * Simulates backend API endpoints for:
 * - Fetching available automation actions
 * - Simulating workflow execution
 * - Validating workflows
 * 
 * This layer provides a realistic API interface that can be easily
 * replaced with real API calls in production.
 */

import type { Workflow, SimulationResult, ExecutionStep, ValidationError, WorkflowNode } from '@/types/workflow';

/**
 * Automation action definition
 */
export interface AutomationAction {
  id: string;
  label: string;
  description: string;
  params: Array<{
    name: string;
    label: string;
    type: 'text' | 'email' | 'select';
    required: boolean;
    options?: Array<{ value: string; label: string }>;
  }>;
}

/**
 * Simulated latency in milliseconds
 */
const SIMULATED_LATENCY = 500;

/**
 * Available automation actions
 */
const AVAILABLE_ACTIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    description: 'Send an email notification',
    params: [
      {
        name: 'to',
        label: 'Recipient Email',
        type: 'email',
        required: true,
      },
      {
        name: 'subject',
        label: 'Email Subject',
        type: 'text',
        required: true,
      },
      {
        name: 'template',
        label: 'Email Template',
        type: 'select',
        required: true,
        options: [
          { value: 'onboarding', label: 'Onboarding Welcome' },
          { value: 'approval_request', label: 'Approval Request' },
          { value: 'completion', label: 'Process Completion' },
        ],
      },
    ],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    description: 'Generate and send a document',
    params: [
      {
        name: 'template',
        label: 'Document Template',
        type: 'select',
        required: true,
        options: [
          { value: 'offer_letter', label: 'Offer Letter' },
          { value: 'contract', label: 'Employment Contract' },
          { value: 'nda', label: 'NDA' },
        ],
      },
      {
        name: 'recipient',
        label: 'Recipient',
        type: 'text',
        required: true,
      },
    ],
  },
  {
    id: 'create_task',
    label: 'Create Task',
    description: 'Create a task in project management system',
    params: [
      {
        name: 'project',
        label: 'Project',
        type: 'select',
        required: true,
        options: [
          { value: 'hr_ops', label: 'HR Operations' },
          { value: 'it_setup', label: 'IT Setup' },
          { value: 'facilities', label: 'Facilities' },
        ],
      },
      {
        name: 'title',
        label: 'Task Title',
        type: 'text',
        required: true,
      },
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        required: false,
        options: [
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High' },
        ],
      },
    ],
  },
  {
    id: 'update_database',
    label: 'Update Database',
    description: 'Update employee records in database',
    params: [
      {
        name: 'table',
        label: 'Table',
        type: 'select',
        required: true,
        options: [
          { value: 'employees', label: 'Employees' },
          { value: 'departments', label: 'Departments' },
          { value: 'benefits', label: 'Benefits' },
        ],
      },
      {
        name: 'action',
        label: 'Action',
        type: 'select',
        required: true,
        options: [
          { value: 'insert', label: 'Insert' },
          { value: 'update', label: 'Update' },
          { value: 'delete', label: 'Delete' },
        ],
      },
    ],
  },
  {
    id: 'send_slack',
    label: 'Send Slack Message',
    description: 'Send notification to Slack channel',
    params: [
      {
        name: 'channel',
        label: 'Slack Channel',
        type: 'text',
        required: true,
      },
      {
        name: 'message',
        label: 'Message',
        type: 'text',
        required: true,
      },
    ],
  },
];

/**
 * Fetch available automation actions
 * GET /automations
 */
export async function fetchAutomations(): Promise<AutomationAction[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(AVAILABLE_ACTIONS);
    }, SIMULATED_LATENCY);
  });
}

/**
 * Get a specific automation action by ID
 */
export async function getAutomationById(id: string): Promise<AutomationAction | undefined> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(AVAILABLE_ACTIONS.find((action) => action.id === id));
    }, SIMULATED_LATENCY);
  });
}

/**
 * Simulate workflow execution
 * POST /simulate
 */
export async function simulateWorkflow(workflow: Workflow): Promise<SimulationResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const errors = validateWorkflow(workflow);

      if (errors.length > 0) {
        resolve({
          success: false,
          steps: [],
          errors,
        });
        return;
      }

      // Generate execution steps
      const steps = generateExecutionSteps(workflow);

      resolve({
        success: true,
        steps,
        errors: [],
        summary: {
          totalSteps: steps.length,
          successfulSteps: steps.filter((s) => s.status === 'completed').length,
          duration: `${Math.random() * 5 + 1}s`,
        },
      });
    }, SIMULATED_LATENCY * 2);
  });
}

/**
 * Validate workflow structure
 */
function validateWorkflow(workflow: Workflow): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check if workflow has nodes
  if (!workflow.nodes || workflow.nodes.length === 0) {
    errors.push({
      type: 'structure',
      message: 'Workflow must have at least one node',
    });
    return errors;
  }

  // Check for start node
  const startNode = workflow.nodes.find((n) => n.type === 'start');
  if (!startNode) {
    errors.push({
      type: 'structure',
      message: 'Workflow must have a Start node',
    });
  }

  // Check for end node
  const endNode = workflow.nodes.find((n) => n.type === 'end');
  if (!endNode) {
    errors.push({
      type: 'structure',
      message: 'Workflow must have an End node',
    });
  }

  // Check for cycles (simplified check)
  if (hasCycle(workflow)) {
    errors.push({
      type: 'structure',
      message: 'Workflow contains a cycle - workflows must be acyclic',
    });
  }

  // Check for disconnected nodes
  const connectedNodes = new Set<string>();
  if (startNode) {
    connectedNodes.add(startNode.id);
    findConnectedNodes(startNode.id, workflow, connectedNodes);
  }

  workflow.nodes.forEach((node) => {
    if (!connectedNodes.has(node.id)) {
      const nodeTitle = getNodeTitle(node);
      errors.push({
        type: 'connection',
        message: `Node "${nodeTitle}" is not connected to the workflow`,
        nodeId: node.id,
      });
    }
  });

  // Validate node-specific fields
  workflow.nodes.forEach((node) => {
    const data = node.data as any;
    if (!data.title && node.type !== 'start' && node.type !== 'end') {
      errors.push({
        type: 'field',
        message: `Node must have a title`,
        nodeId: node.id,
      });
    }
  });

  return errors;
}

/**
 * Find all nodes connected to a given node
 */
function findConnectedNodes(nodeId: string, workflow: Workflow, visited: Set<string>): void {
  const edges = workflow.edges.filter((e) => e.source === nodeId);
  edges.forEach((edge) => {
    if (!visited.has(edge.target)) {
      visited.add(edge.target);
      findConnectedNodes(edge.target, workflow, visited);
    }
  });
}

/**
 * Detect cycles in the workflow graph
 */
function hasCycle(workflow: Workflow): boolean {
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  const dfs = (nodeId: string): boolean => {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const edges = workflow.edges.filter((e) => e.source === nodeId);
    for (const edge of edges) {
      if (!visited.has(edge.target)) {
        if (dfs(edge.target)) {
          return true;
        }
      } else if (recursionStack.has(edge.target)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  for (const node of workflow.nodes) {
    if (!visited.has(node.id)) {
      if (dfs(node.id)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Generate execution steps for workflow simulation
 */
function generateExecutionSteps(workflow: Workflow): ExecutionStep[] {
  const steps: ExecutionStep[] = [];
  let stepNumber = 1;

  // Find start node and traverse
  const startNode = workflow.nodes.find((n) => n.type === 'start');
  if (!startNode) return steps;

  const visited = new Set<string>();
  const queue: string[] = [startNode.id];

  while (queue.length > 0) {
    const nodeId = queue.shift();
    if (!nodeId || visited.has(nodeId)) continue;

    visited.add(nodeId);
    const node = workflow.nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    // Create execution step
    const step: ExecutionStep = {
      stepNumber: stepNumber++,
      nodeId: node.id,
      nodeType: node.type,
      nodeTitle: getNodeTitle(node),
      status: 'completed',
      message: getStepMessage(node),
      timestamp: new Date().toISOString(),
    };

    steps.push(step);

    // Find next nodes
    const nextEdges = workflow.edges.filter((e) => e.source === nodeId);
    nextEdges.forEach((edge) => {
      if (!visited.has(edge.target)) {
        queue.push(edge.target);
      }
    });
  }

  return steps;
}

/**
 * Get node title from node data
 */
function getNodeTitle(node: WorkflowNode): string {
  const data = node.data;
  if ('title' in data) {
    return (data as any).title || node.type;
  }
  if ('endMessage' in data) {
    return (data as any).endMessage || node.type;
  }
  return node.type;
}

/**
 * Get a human-readable message for an execution step
 */
function getStepMessage(node: WorkflowNode): string {
  const data = node.data;
  switch (node.type) {
    case 'start':
      return 'Workflow started';
    case 'task':
      return `Task assigned: ${('title' in data && data.title) || 'Untitled'}`;
    case 'approval':
      return `Approval required from ${('approverRole' in data && data.approverRole) || 'Approver'}`;
    case 'automated':
      return `Executing automated action: ${('title' in data && data.title) || 'Untitled'}`;
    case 'end':
      return 'Workflow completed';
    default:
      return 'Step executed';
  }
}
