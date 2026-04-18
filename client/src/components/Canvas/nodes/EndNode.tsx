import { memo } from 'react';
import { CheckCircle } from 'lucide-react';
import BaseNode from './BaseNode';
import type { NodeProps } from 'reactflow';
import type { EndNodeData } from '@/types/workflow';

type EndNodeProps = NodeProps<EndNodeData>;

const EndNode = memo(function EndNode({ data, selected, id }: EndNodeProps) {
  return (
    <BaseNode
      id={id}
      title={data.endMessage}
      icon={<CheckCircle className="w-4 h-4 text-white" />}
      color="bg-red-500"
      selected={selected}
    >
      {data.showSummary && <p>Summary will be shown</p>}
    </BaseNode>
  );
});

export default EndNode;
