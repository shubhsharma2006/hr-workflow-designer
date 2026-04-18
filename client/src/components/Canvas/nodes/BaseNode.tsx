/**
 * Base Node Component
 * 
 * Shared styling and structure for all node types.
 * Each specific node type extends this base component.
 */

import { memo, ReactNode } from 'react';
import { Handle, Position } from 'reactflow';
import { cn } from '@/lib/utils';

interface BaseNodeProps {
  id: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  color: string;
  selected?: boolean;
  children?: ReactNode;
}

const BaseNode = memo(function BaseNode({
  id,
  title,
  subtitle,
  icon,
  color,
  selected,
  children,
}: BaseNodeProps) {
  return (
    <div
      className={cn(
        'px-4 py-3 rounded-lg border-2 bg-white shadow-md transition-all duration-200',
        selected ? 'border-blue-500 shadow-lg' : 'border-gray-200',
        'min-w-[180px] max-w-[220px]'
      )}
      data-id={id}
    >
      {/* Input Handle */}
      <Handle type="target" position={Position.Top} />

      {/* Node Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className={cn('p-1.5 rounded', color)}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 truncate">{title}</h3>
          {subtitle && (
            <p className="text-xs text-gray-500 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Node Content */}
      {children && <div className="text-xs text-gray-600 mt-2">{children}</div>}

      {/* Output Handle */}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
});

export default BaseNode;
