/**
 * Workflow State Management Hook
 * 
 * Centralized state management for the workflow designer using Zustand.
 * Handles all workflow operations: adding, updating, deleting nodes and edges.
 */

import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Workflow, WorkflowNode, WorkflowEdge, NodeType, NodeData } from '@/types/workflow';

interface WorkflowStore {
  workflow: Workflow;
  selectedNodeId: string | null;

  // Workflow operations
  initializeWorkflow: (name: string, description?: string) => void;
  setWorkflow: (workflow: Workflow) => void;
  resetWorkflow: () => void;

  // Node operations
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNode: (id: string, data: Partial<NodeData>) => void;
  deleteNode: (id: string) => void;
  selectNode: (id: string | null) => void;
  getSelectedNode: () => WorkflowNode | undefined;

  // Edge operations
  addEdge: (source: string, target: string, label?: string) => void;
  deleteEdge: (id: string) => void;
  deleteEdgesByNode: (nodeId: string) => void;

  // Utility operations
  getNodeById: (id: string) => WorkflowNode | undefined;
  getEdgesForNode: (nodeId: string) => WorkflowEdge[];
  getConnectedNodes: (nodeId: string) => WorkflowNode[];
  exportWorkflow: () => string;
  importWorkflow: (json: string) => boolean;
}

/**
 * Default empty workflow
 */
const createEmptyWorkflow = (name: string, description?: string): Workflow => ({
  id: nanoid(),
  name,
  description,
  nodes: [],
  edges: [],
  metadata: {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

/**
 * Create default node data based on node type
 */
const createDefaultNodeData = (type: NodeType): NodeData => {
  switch (type) {
    case 'start':
      return {
        title: 'Start',
        metadata: {},
      };
    case 'task':
      return {
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: {},
      };
    case 'approval':
      return {
        title: 'Approval',
        approverRole: 'Manager',
        autoApproveThreshold: undefined,
      };
    case 'automated':
      return {
        title: 'Automated Action',
        actionId: '',
        actionParams: {},
      };
    case 'end':
      return {
        endMessage: 'Process completed successfully',
        showSummary: false,
      };
  }
};

/**
 * Zustand store for workflow state management
 */
export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  workflow: createEmptyWorkflow('New Workflow'),
  selectedNodeId: null,

  // Initialize a new workflow
  initializeWorkflow: (name: string, description?: string) => {
    set({
      workflow: createEmptyWorkflow(name, description),
      selectedNodeId: null,
    });
  },

  // Set entire workflow
  setWorkflow: (workflow: Workflow) => {
    set({ workflow, selectedNodeId: null });
  },

  // Reset to empty workflow
  resetWorkflow: () => {
    set({
      workflow: createEmptyWorkflow('New Workflow'),
      selectedNodeId: null,
    });
  },

  // Add a new node
  addNode: (type: NodeType, position: { x: number; y: number }) => {
    const newNode: WorkflowNode = {
      id: nanoid(),
      type,
      position,
      data: createDefaultNodeData(type),
    };

    set((state) => ({
      workflow: {
        ...state.workflow,
        nodes: [...state.workflow.nodes, newNode],
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  // Update node data
  updateNode: (id: string, data: Partial<NodeData>) => {
    set((state) => ({
      workflow: {
        ...state.workflow,
        nodes: state.workflow.nodes.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, ...data } } : node
        ),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  // Delete a node and its connected edges
  deleteNode: (id: string) => {
    set((state) => ({
      workflow: {
        ...state.workflow,
        nodes: state.workflow.nodes.filter((node) => node.id !== id),
        edges: state.workflow.edges.filter(
          (edge) => edge.source !== id && edge.target !== id
        ),
        updatedAt: new Date().toISOString(),
      },
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    }));
  },

  // Select a node
  selectNode: (id: string | null) => {
    set({ selectedNodeId: id });
  },

  // Get selected node
  getSelectedNode: () => {
    const state = get();
    if (!state.selectedNodeId) return undefined;
    return state.workflow.nodes.find((node) => node.id === state.selectedNodeId);
  },

  // Add an edge between nodes
  addEdge: (source: string, target: string, label?: string) => {
    const newEdge: WorkflowEdge = {
      id: nanoid(),
      source,
      target,
      label,
    };

    set((state) => ({
      workflow: {
        ...state.workflow,
        edges: [...state.workflow.edges, newEdge],
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  // Delete an edge
  deleteEdge: (id: string) => {
    set((state) => ({
      workflow: {
        ...state.workflow,
        edges: state.workflow.edges.filter((edge) => edge.id !== id),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  // Delete all edges connected to a node
  deleteEdgesByNode: (nodeId: string) => {
    set((state) => ({
      workflow: {
        ...state.workflow,
        edges: state.workflow.edges.filter(
          (edge) => edge.source !== nodeId && edge.target !== nodeId
        ),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  // Get node by ID
  getNodeById: (id: string) => {
    const state = get();
    return state.workflow.nodes.find((node) => node.id === id);
  },

  // Get all edges for a node
  getEdgesForNode: (nodeId: string) => {
    const state = get();
    return state.workflow.edges.filter(
      (edge) => edge.source === nodeId || edge.target === nodeId
    );
  },

  // Get nodes connected to a given node
  getConnectedNodes: (nodeId: string) => {
    const state = get();
    const edges = state.workflow.edges.filter(
      (edge) => edge.source === nodeId || edge.target === nodeId
    );
    const connectedIds = new Set<string>();

    edges.forEach((edge) => {
      if (edge.source === nodeId) connectedIds.add(edge.target);
      if (edge.target === nodeId) connectedIds.add(edge.source);
    });

    return state.workflow.nodes.filter((node) => connectedIds.has(node.id));
  },

  // Export workflow as JSON
  exportWorkflow: () => {
    const state = get();
    return JSON.stringify(state.workflow, null, 2);
  },

  // Import workflow from JSON
  importWorkflow: (json: string) => {
    try {
      const workflow = JSON.parse(json) as Workflow;
      // Basic validation
      if (!workflow.nodes || !Array.isArray(workflow.nodes)) {
        throw new Error('Invalid workflow format');
      }
      set({ workflow, selectedNodeId: null });
      return true;
    } catch {
      return false;
    }
  },
}));

/**
 * Custom hook for workflow operations
 * Provides a simpler interface to the Zustand store
 */
export const useWorkflow = () => {
  const store = useWorkflowStore();

  return {
    workflow: store.workflow,
    selectedNodeId: store.selectedNodeId,
    selectedNode: store.getSelectedNode(),

    // Workflow operations
    initializeWorkflow: store.initializeWorkflow,
    setWorkflow: store.setWorkflow,
    resetWorkflow: store.resetWorkflow,

    // Node operations
    addNode: store.addNode,
    updateNode: store.updateNode,
    deleteNode: store.deleteNode,
    selectNode: store.selectNode,
    getNodeById: store.getNodeById,

    // Edge operations
    addEdge: store.addEdge,
    deleteEdge: store.deleteEdge,
    deleteEdgesByNode: store.deleteEdgesByNode,
    getEdgesForNode: store.getEdgesForNode,
    getConnectedNodes: store.getConnectedNodes,

    // Utility operations
    exportWorkflow: store.exportWorkflow,
    importWorkflow: store.importWorkflow,
  };
};
