/**
 * Workflow Designer Page - Full Stack Version
 * 
 * Main application page with database persistence and file storage integration.
 * Replaces the previous mock-based WorkflowDesigner component.
 */

import { useState, useEffect } from 'react';
import { ReactFlowProvider } from 'reactflow';
import { Button } from '@/components/ui/button';
import { Download, Upload, Play, RotateCcw, Files } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { nanoid } from 'nanoid';
import NodeSidebar from '@/components/Canvas/NodeSidebar';
import WorkflowCanvas from '@/components/Canvas/WorkflowCanvas';
import NodeFormPanel from '@/components/Forms/NodeFormPanel';
import WorkflowSandbox from '@/components/Sandbox/WorkflowSandbox';
import FileUploadPanel from '@/components/Files/FileUploadPanel';
import { useWorkflow } from '@/hooks/useWorkflow';
import type { NodeType } from '@/types/workflow';

export default function WorkflowDesignerPage() {
  const { user } = useAuth();
  const { workflow, selectNode, initializeWorkflow, resetWorkflow } = useWorkflow();
  const [showSandbox, setShowSandbox] = useState(false);
  const [showFormPanel, setShowFormPanel] = useState(false);
  const [showFilePanel, setShowFilePanel] = useState(false);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [showWorkflowList, setShowWorkflowList] = useState(true);

  // API queries and mutations
  const { data: workflows, isLoading: workflowsLoading, refetch: refetchWorkflows } = trpc.workflows.list.useQuery();
  const createWorkflowMutation = trpc.workflows.create.useMutation();
  const updateWorkflowMutation = trpc.workflows.update.useMutation();
  const deleteWorkflowMutation = trpc.workflows.delete.useMutation();
  const getWorkflowQuery = trpc.workflows.get.useQuery(
    { id: selectedWorkflowId! },
    { enabled: !!selectedWorkflowId }
  );

  // Load workflow when selected
  useEffect(() => {
    if (getWorkflowQuery.data) {
      try {
        const graphData = JSON.parse(getWorkflowQuery.data.graphData);
        initializeWorkflow(graphData);
      } catch (error) {
        toast.error('Failed to load workflow');
      }
    }
  }, [getWorkflowQuery.data]);

  const handleCreateWorkflow = async () => {
    try {
      const newWorkflow = await createWorkflowMutation.mutateAsync({
        name: `Workflow ${new Date().toLocaleDateString()}`,
        description: 'New workflow',
        graphData: JSON.stringify({ nodes: [], edges: [] }),
      });
      
      if (newWorkflow) {
        setSelectedWorkflowId(newWorkflow.id);
      }
      setShowWorkflowList(false);
      refetchWorkflows();
      toast.success('Workflow created');
    } catch (error) {
      toast.error('Failed to create workflow');
    }
  };

  const handleSaveWorkflow = async () => {
    if (!selectedWorkflowId) return;

    try {
      const graphData = {
        nodes: workflow.nodes,
        edges: workflow.edges,
      };

      await updateWorkflowMutation.mutateAsync({
        id: selectedWorkflowId,
        graphData: JSON.stringify(graphData),
      });

      toast.success('Workflow saved');
      refetchWorkflows();
    } catch (error) {
      toast.error('Failed to save workflow');
    }
  };

  const handleDeleteWorkflow = async (workflowId: string) => {
    if (!window.confirm('Are you sure you want to delete this workflow?')) return;

    try {
      await deleteWorkflowMutation.mutateAsync({ id: workflowId });
      if (selectedWorkflowId === workflowId) {
        setSelectedWorkflowId(null);
        resetWorkflow();
      }
      refetchWorkflows();
      toast.success('Workflow deleted');
    } catch (error) {
      toast.error('Failed to delete workflow');
    }
  };

  const handleExport = async () => {
    if (!selectedWorkflowId) return;

    try {
      const graphData = {
        nodes: workflow.nodes,
        edges: workflow.edges,
      };

      const json = JSON.stringify(graphData, null, 2);
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(json));
      element.setAttribute('download', `workflow-${selectedWorkflowId}.json`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success('Workflow exported');
    } catch (error) {
      toast.error('Failed to export workflow');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (event: any) => {
          try {
            const json = event.target.result;
            const graphData = JSON.parse(json);

            const newWorkflow = await createWorkflowMutation.mutateAsync({
              name: file.name.replace('.json', ''),
              description: 'Imported workflow',
              graphData: json,
            });

            if (newWorkflow) {
              setSelectedWorkflowId(newWorkflow.id);
            }
            setShowWorkflowList(false);
            refetchWorkflows();
            toast.success('Workflow imported');
          } catch (error) {
            toast.error('Failed to import workflow');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleSimulate = async () => {
    if (!selectedWorkflowId) return;

    try {
      const graphData = {
        nodes: workflow.nodes,
        edges: workflow.edges,
      };

      // Call simulate API
      // This would be added to the workflow execution router
      setShowSandbox(true);
    } catch (error) {
      toast.error('Failed to simulate workflow');
    }
  };

  if (!user) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  // Show workflow list
  if (showWorkflowList) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Workflows</h1>
            <p className="text-gray-600 mt-1">Manage your HR workflows</p>
          </div>

          <div className="flex gap-3 mb-6">
            <Button onClick={handleCreateWorkflow} disabled={createWorkflowMutation.isPending}>
              Create New Workflow
            </Button>
            <Button variant="outline" onClick={handleImport}>
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
          </div>

          {workflowsLoading ? (
            <div className="text-center py-8 text-gray-500">Loading workflows...</div>
          ) : workflows && workflows.length > 0 ? (
            <div className="grid gap-4">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{wf.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{wf.description}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <span className="capitalize px-2 py-1 bg-gray-100 rounded">{wf.status}</span>
                        <span>v{wf.version}</span>
                        <span>{new Date(wf.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedWorkflowId(wf.id);
                          setShowWorkflowList(false);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteWorkflow(wf.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No workflows yet. Create one to get started!</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show workflow editor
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
                onClick={() => setShowWorkflowList(true)}
              >
                Back to Workflows
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveWorkflow}
                disabled={updateWorkflowMutation.isPending}
              >
                Save
              </Button>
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
                onClick={() => setShowFilePanel(true)}
                className="gap-2"
              >
                <Files className="w-4 h-4" />
                Files
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSimulate}
                className="gap-2"
              >
                <Play className="w-4 h-4" />
                Test
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <NodeSidebar onNodeDrag={() => {}} />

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

        {/* Modals */}
        <WorkflowSandbox
          isOpen={showSandbox}
          onClose={() => setShowSandbox(false)}
        />

        {selectedWorkflowId && showFilePanel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <FileUploadPanel
              workflowId={selectedWorkflowId}
              onClose={() => setShowFilePanel(false)}
            />
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
