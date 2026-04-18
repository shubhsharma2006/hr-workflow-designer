/**
 * Workflow Designer Page
 * 
 * Main application page that brings together the canvas, sidebar, form panel,
 * and sandbox components into a cohesive workflow design interface.
 */

import { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { Button } from '@/components/ui/button';
import { Download, Upload, Play, RotateCcw } from 'lucide-react';
import { useWorkflow } from '@/hooks/useWorkflow';
import NodeSidebar from '@/components/Canvas/NodeSidebar';
import WorkflowCanvas from '@/components/Canvas/WorkflowCanvas';
import NodeFormPanel from '@/components/Forms/NodeFormPanel';
import WorkflowSandbox from '@/components/Sandbox/WorkflowSandbox';
import { toast } from 'sonner';
import type { NodeType } from '@/types/workflow';

export default function WorkflowDesigner() {
  const { workflow, selectNode, initializeWorkflow, exportWorkflow, importWorkflow, resetWorkflow } = useWorkflow();
  const [showSandbox, setShowSandbox] = useState(false);
  const [showFormPanel, setShowFormPanel] = useState(false);

  const handleNodeDrag = (nodeType: NodeType) => {
    // This is called when a node is dragged from the sidebar
  };

  const handleExport = () => {
    try {
      const json = exportWorkflow();
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(json));
      element.setAttribute('download', `workflow-${workflow.id}.json`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success('Workflow exported successfully');
    } catch (error) {
      toast.error('Failed to export workflow');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const json = event.target.result;
            if (importWorkflow(json)) {
              toast.success('Workflow imported successfully');
            } else {
              toast.error('Invalid workflow file');
            }
          } catch (error) {
            toast.error('Failed to import workflow');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset the workflow? This action cannot be undone.')) {
      resetWorkflow();
      selectNode(null);
      toast.success('Workflow reset');
    }
  };

  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">HR Workflow Designer</h1>
              <p className="text-sm text-gray-600 mt-1">Create and test HR workflows visually</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleImport}
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Import
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSandbox(true)}
                className="gap-2"
              >
                <Play className="w-4 h-4" />
                Test
              </Button>\n              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <NodeSidebar onNodeDrag={handleNodeDrag} />

          {/* Canvas */}
          <div className="flex-1 flex flex-col">
            <WorkflowCanvas />
          </div>

          {/* Form Panel */}
          {showFormPanel && (
            <NodeFormPanel
              onClose={() => {
                setShowFormPanel(false);
                selectNode(null);
              }}
            />
          )}
        </div>

        {/* Sandbox Modal */}
        <WorkflowSandbox
          isOpen={showSandbox}
          onClose={() => setShowSandbox(false)}
        />
      </div>
    </ReactFlowProvider>
  );
}
