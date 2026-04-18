import { memo } from 'react';
import { Play } from 'lucide-react';
import BaseNode from './BaseNode';
import type { NodeProps } from 'reactflow';
import type { StartNodeData } from '@/types/workflow';

type StartNodeProps = NodeProps<StartNodeData>;

const StartNode = memo(function StartNode({ data, selected, id }: StartNodeProps) {
  return (
    <BaseNode
      id={id}
      title={data.title}
      icon={<Play className="w-4 h-4 text-white" />}
      color="bg-green-500"
      selected={selected}
    >
      {data.metadata && Object.keys(data.metadata).length > 0 && (
        <div className="space-y-1">
          {Object.entries(data.metadata).map(([key, value]) => (
            <div key={key} className="text-xs">
              <span className="font-medium">{key}:</span> {value}
            </div>
          ))}
        </div>
      )}
    </BaseNode>
  );
});

export default StartNode;
