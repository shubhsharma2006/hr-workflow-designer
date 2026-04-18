/**
 * Workflow Canvas Component
 * 
 * Main React Flow canvas for the workflow designer.
 * Handles node and edge rendering, user interactions, and workflow visualization.
 */

import { useCallback, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useWorkflow } from '@/hooks/useWorkflow';
import {
  StartNode,
  TaskNode,
  ApprovalNode,
  AutomatedNode,
  EndNode,
} from './nodes';
import type { NodeType } from '@/types/workflow';

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

export default function WorkflowCanvas() {
  const { workflow, selectNode, addEdge: addWorkflowEdge, deleteEdge } = useWorkflow();
  const { fitView } = useReactFlow();

  // Convert workflow nodes to React Flow nodes
  const initialNodes: Node[] = workflow.nodes.map((node) => ({
    id: node.id,
    type: node.type as NodeType,
    position: node.position,
    data: node.data,
    selected: node.selected,
  }));

  // Convert workflow edges to React Flow edges
  const initialEdges: Edge[] = workflow.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync React Flow nodes with workflow state
  useEffect(() => {
    setNodes(initialNodes);
  }, [workflow.nodes, setNodes]);

  // Sync React Flow edges with workflow state
  useEffect(() => {
    setEdges(initialEdges);
  }, [workflow.edges, setEdges]);

  // Handle node selection
  const handleNodeClick = useCallback(
    (_: any, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  // Handle edge connection
  const handleConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addWorkflowEdge(connection.source, connection.target);
      }
    },
    [addWorkflowEdge]
  );

  // Handle edge deletion
  const handleEdgesDelete = useCallback(
    (edgesToDelete: Edge[]) => {
      edgesToDelete.forEach((edge) => {
        deleteEdge(edge.id);
      });
    },
    [deleteEdge]
  );

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onEdgesDelete={handleEdgesDelete}
        onNodeClick={handleNodeClick}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
