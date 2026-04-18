/**
 * Core Workflow Type Definitions
 * 
 * This module defines the complete type system for the HR Workflow Designer.
 * All workflow data structures, node types, and edge definitions are centralized here
 * to ensure type safety and consistency across the application.
 */

export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export type ApproverRole = 'Manager' | 'HRBP' | 'Director';

/**
 * Base workflow node structure
 * All nodes share these common properties
 */
export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: NodeData;
  selected?: boolean;
}

/**
 * Union type for all possible node data
 * Each node type has its own specific data structure
 */
export type NodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

/**
 * Start Node - Entry point of the workflow
 * Marks the beginning of a workflow process
 */
export interface StartNodeData {
  title: string;
  metadata?: Record<string, string>;
}

/**
 * Task Node - Human task assignment
 * Represents work that needs to be completed by a person
 */
export interface TaskNodeData {
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  customFields?: Record<string, unknown>;
}

/**
 * Approval Node - Manager/HR approval step
 * Requires approval from a specific role before proceeding
 */
export interface ApprovalNodeData {
  title: string;
  approverRole: ApproverRole;
  autoApproveThreshold?: number;
}

/**
 * Automated Node - System-triggered action
 * Executes automated actions like sending emails or generating documents
 */
export interface AutomatedNodeData {
  title: string;
  actionId: string;
  actionParams: Record<string, unknown>;
}

/**
 * End Node - Workflow completion
 * Marks the end of a workflow process
 */
export interface EndNodeData {
  endMessage: string;
  showSummary: boolean;
}

/**
 * Workflow edge/connection between nodes
 */
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

/**
 * Complete workflow definition
 * Contains all nodes, edges, and metadata
 */
export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Workflow validation error
 */
export interface ValidationError {
  type: 'structure' | 'connection' | 'field';
  message: string;
  nodeId?: string;
}

/**
 * Workflow simulation result
 */
export interface SimulationResult {
  success: boolean;
  steps: ExecutionStep[];
  errors: ValidationError[];
  summary?: Record<string, unknown>;
}

/**
 * Single execution step in workflow simulation
 */
export interface ExecutionStep {
  stepNumber: number;
  nodeId: string;
  nodeType: NodeType;
  nodeTitle: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

/**
 * Custom field definition for dynamic forms
 */
export interface CustomField {
  key: string;
  value: string;
}

/**
 * Form field definition
 */
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'select' | 'number' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}
