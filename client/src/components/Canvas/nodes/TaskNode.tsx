import { memo } from 'react';
import { CheckSquare } from 'lucide-react';
import BaseNode from './BaseNode';
import type { NodeProps } from 'reactflow';
import type { TaskNodeData } from '@/types/workflow';

type TaskNodeProps = NodeProps<TaskNodeData>;

const TaskNode = memo(function TaskNode({ data, selected, id }: TaskNodeProps) {
  return (
    <BaseNode
      id={id}
      title={data.title}
      subtitle={data.assignee ? `Assigned to: ${data.assignee}` : undefined}
      icon={<CheckSquare className="w-4 h-4 text-white" />}
      color="bg-blue-500"
      selected={selected}
    >
      {(data.description || data.dueDate) && (
        <div className="space-y-1">
          {data.description && <p>{data.description}</p>}
          {data.dueDate && <p>Due: {data.dueDate}</p>}
        </div>
      )}
    </BaseNode>
  );
});

export default TaskNode;
