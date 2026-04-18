import { memo } from 'react';
import { Zap } from 'lucide-react';
import BaseNode from './BaseNode';
import type { NodeProps } from 'reactflow';
import type { AutomatedNodeData } from '@/types/workflow';

type AutomatedNodeProps = NodeProps<AutomatedNodeData>;

const AutomatedNode = memo(function AutomatedNode({ data, selected, id }: AutomatedNodeProps) {
  return (
    <BaseNode
      id={id}
      title={data.title}
      subtitle={`Action: ${data.actionId}`}
      icon={<Zap className="w-4 h-4 text-white" />}
      color="bg-orange-500"
      selected={selected}
    >
      {Object.keys(data.actionParams).length > 0 && (
        <div className="space-y-1">
          {Object.entries(data.actionParams).map(([key, value]) => (
            <div key={key} className="text-xs">
              <span className="font-medium">{key}:</span> {String(value)}
            </div>
          ))}
        </div>
      )}
    </BaseNode>
  );
});

export default AutomatedNode;
