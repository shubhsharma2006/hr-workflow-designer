/**
 * Node Sidebar Component
 * 
 * Provides a draggable palette of node types that can be added to the workflow canvas.
 */

import { Play, CheckSquare, Shield, Zap, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { NodeType } from '@/types/workflow';

interface DraggableNodeType {
  type: NodeType;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const NODE_TYPES: DraggableNodeType[] = [
  {
    type: 'start',
    label: 'Start',
    icon: <Play className="w-4 h-4" />,
    color: 'bg-green-100 text-green-700 hover:bg-green-200',
    description: 'Workflow entry point',
  },
  {
    type: 'task',
    label: 'Task',
    icon: <CheckSquare className="w-4 h-4" />,
    color: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    description: 'Human task assignment',
  },
  {
    type: 'approval',
    label: 'Approval',
    icon: <Shield className="w-4 h-4" />,
    color: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
    description: 'Manager/HR approval',
  },
  {
    type: 'automated',
    label: 'Automated',
    icon: <Zap className="w-4 h-4" />,
    color: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    description: 'System action',
  },
  {
    type: 'end',
    label: 'End',
    icon: <CheckCircle className="w-4 h-4" />,
    color: 'bg-red-100 text-red-700 hover:bg-red-200',
    description: 'Workflow completion',
  },
];

interface NodeSidebarProps {
  onNodeDrag: (nodeType: NodeType, event: React.DragEvent) => void;
}

export default function NodeSidebar({ onNodeDrag }: NodeSidebarProps) {
  const handleDragStart = (nodeType: NodeType, event: React.DragEvent) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/reactflow', nodeType);
    onNodeDrag(nodeType, event);
  };

  return (
    <Card className="w-64 h-full flex flex-col bg-white border-r border-gray-200 rounded-none">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900">Node Types</h2>
        <p className="text-xs text-gray-500 mt-1">Drag nodes to canvas</p>
      </div>

      {/* Node List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {NODE_TYPES.map((nodeType) => (
          <div
            key={nodeType.type}
            draggable
            onDragStart={(e) => handleDragStart(nodeType.type, e)}
            className="cursor-move"
          >
            <Button
              variant="outline"
              className={`w-full justify-start gap-2 ${nodeType.color} border-0 text-sm font-medium transition-colors`}
              asChild
            >
              <div>
                {nodeType.icon}
                <div className="flex-1 text-left">
                  <div>{nodeType.label}</div>
                  <div className="text-xs opacity-75 font-normal">{nodeType.description}</div>
                </div>
              </div>
            </Button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 text-xs text-gray-600">
        <p>💡 Tip: Drag a node type onto the canvas to add it to your workflow.</p>
      </div>
    </Card>
  );
}
