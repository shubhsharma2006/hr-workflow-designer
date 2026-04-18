/**
 * Node Form Panel Component
 * 
 * Displays context-aware configuration forms for each node type.
 * Dynamically renders appropriate form fields based on selected node.
 */

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useWorkflow } from '@/hooks/useWorkflow';
import { fetchAutomations } from '@/api/mockApi';
import type { AutomationAction } from '@/api/mockApi';
import type { NodeData, ApproverRole } from '@/types/workflow';

import {
  TextField,
  TextareaField,
  SelectField,
  DateField,
  NumberField,
  CheckboxField,
  KeyValueField,
} from './FormFields';

interface NodeFormPanelProps {
  onClose: () => void;
}

export default function NodeFormPanel({ onClose }: NodeFormPanelProps) {
  const { selectedNode, updateNode } = useWorkflow();
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load automation actions
  useEffect(() => {
    fetchAutomations().then(setAutomations);
  }, []);

  if (!selectedNode) {
    return (
      <Card className="w-80 h-full flex flex-col bg-white border-l border-gray-200 rounded-none p-4">
        <div className="text-center text-gray-500 text-sm">Select a node to edit</div>
      </Card>
    );
  }

  const handleFieldChange = (fieldName: string, value: any) => {
    updateNode(selectedNode.id, { [fieldName]: value });
    setErrors({ ...errors, [fieldName]: '' });
  };

  const renderFormFields = () => {
    const data = selectedNode.data as any;

    switch (selectedNode.type) {
      case 'start':
        return (
          <div className="space-y-4">
            <TextField
              label="Title"
              value={data.title}
              onChange={(v) => handleFieldChange('title', v)}
              placeholder="Start"
              required
            />
            <KeyValueField
              label="Metadata"
              value={data.metadata || {}}
              onChange={(v) => handleFieldChange('metadata', v)}
            />
          </div>
        );

      case 'task':
        return (
          <div className="space-y-4">
            <TextField
              label="Title"
              value={data.title}
              onChange={(v) => handleFieldChange('title', v)}
              placeholder="Task title"
              required
            />
            <TextareaField
              label="Description"
              value={data.description}
              onChange={(v) => handleFieldChange('description', v)}
              placeholder="Task description"
            />
            <TextField
              label="Assignee"
              value={data.assignee}
              onChange={(v) => handleFieldChange('assignee', v)}
              placeholder="e.g., john@example.com"
            />
            <DateField
              label="Due Date"
              value={data.dueDate}
              onChange={(v) => handleFieldChange('dueDate', v)}
            />
            <KeyValueField
              label="Custom Fields"
              value={data.customFields || {}}
              onChange={(v) => handleFieldChange('customFields', v)}
            />
          </div>
        );

      case 'approval':
        return (
          <div className="space-y-4">
            <TextField
              label="Title"
              value={data.title}
              onChange={(v) => handleFieldChange('title', v)}
              placeholder="Approval title"
              required
            />
            <SelectField
              label="Approver Role"
              value={data.approverRole}
              onChange={(v) => handleFieldChange('approverRole', v as ApproverRole)}
              options={[
                { value: 'Manager', label: 'Manager' },
                { value: 'HRBP', label: 'HR Business Partner' },
                { value: 'Director', label: 'Director' },
              ]}
              required
            />
            <NumberField
              label="Auto-approve Threshold (%)"
              value={data.autoApproveThreshold}
              onChange={(v) => handleFieldChange('autoApproveThreshold', v)}
              placeholder="e.g., 80"
            />
          </div>
        );

      case 'automated':
        return (
          <div className="space-y-4">
            <TextField
              label="Title"
              value={data.title}
              onChange={(v) => handleFieldChange('title', v)}
              placeholder="Action title"
              required
            />
            <SelectField
              label="Action Type"
              value={data.actionId}
              onChange={(v) => handleFieldChange('actionId', v)}
              options={automations.map((a) => ({ value: a.id, label: a.label }))}
              required
            />
            {data.actionId && (
              <ActionParametersForm
                actionId={data.actionId}
                automations={automations}
                params={data.actionParams || {}}
                onChange={(v) => handleFieldChange('actionParams', v)}
              />
            )}
          </div>
        );

      case 'end':
        return (
          <div className="space-y-4">
            <TextField
              label="End Message"
              value={data.endMessage}
              onChange={(v) => handleFieldChange('endMessage', v)}
              placeholder="Process completed successfully"
              required
            />
            <CheckboxField
              label="Show Summary"
              value={data.showSummary}
              onChange={(v) => handleFieldChange('showSummary', v)}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-80 h-full flex flex-col bg-white border-l border-gray-200 rounded-none">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Edit Node</h3>
          <p className="text-xs text-gray-500 mt-0.5">{selectedNode.type}</p>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Form Fields */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {renderFormFields()}
      </div>
    </Card>
  );
}

interface ActionParametersFormProps {
  actionId: string;
  automations: AutomationAction[];
  params: Record<string, any>;
  onChange: (params: Record<string, any>) => void;
}

function ActionParametersForm({
  actionId,
  automations,
  params,
  onChange,
}: ActionParametersFormProps) {
  const action = automations.find((a) => a.id === actionId);

  if (!action) return null;

  return (
    <div className="space-y-3 p-3 bg-gray-50 rounded border border-gray-200">
      <p className="text-xs font-medium text-gray-700">Parameters</p>
      {action.params.map((param) => {
        const value = params[param.name] || '';

        if (param.type === 'select') {
          return (
            <SelectField
              key={param.name}
              label={param.label}
              value={value}
              onChange={(v) => onChange({ ...params, [param.name]: v })}
              options={param.options || []}
              required={param.required}
            />
          );
        }

        return (
          <TextField
            key={param.name}
            label={param.label}
            value={value}
            onChange={(v) => onChange({ ...params, [param.name]: v })}
            placeholder={param.label}
            required={param.required}
          />
        );
      })}
    </div>
  );
}
