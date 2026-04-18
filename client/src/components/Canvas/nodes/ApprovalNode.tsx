import { memo } from 'react';
import { Shield } from 'lucide-react';
import BaseNode from './BaseNode';
import type { NodeProps } from 'reactflow';
import type { ApprovalNodeData } from '@/types/workflow';

type ApprovalNodeProps = NodeProps<ApprovalNodeData>;

const ApprovalNode = memo(function ApprovalNode({ data, selected, id }: ApprovalNodeProps) {
  return (
    <BaseNode
      id={id}
      title={data.title}
      subtitle={`Approver: ${data.approverRole}`}
      icon={<Shield className="w-4 h-4 text-white" />}
      color="bg-purple-500"
      selected={selected}
    >
      {data.autoApproveThreshold && (
        <p>Auto-approve: {data.autoApproveThreshold}%</p>
      )}
    </BaseNode>
  );
});

export default ApprovalNode;
