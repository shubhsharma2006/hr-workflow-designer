/**
 * Workflow Sandbox Component
 * 
 * Allows users to test and simulate workflows, showing step-by-step execution
 * and validation errors.
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { useWorkflow } from '@/hooks/useWorkflow';
import { simulateWorkflow } from '@/api/mockApi';
import type { SimulationResult, ExecutionStep, ValidationError } from '@/types/workflow';

interface WorkflowSandboxProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WorkflowSandbox({ isOpen, onClose }: WorkflowSandboxProps) {
  const { workflow } = useWorkflow();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const simulationResult = await simulateWorkflow(workflow);
      setResult(simulationResult);
    } catch (error) {
      console.error('Simulation error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[80vh] flex flex-col bg-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Workflow Sandbox</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!result ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Click the button below to simulate your workflow and see step-by-step execution.
              </p>
              <Button
                onClick={handleSimulate}
                disabled={loading}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Simulating...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Run Simulation
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary */}
              <div className={`p-4 rounded-lg border-2 ${
                result.success
                  ? 'bg-green-50 border-green-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {result.success ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span className={`font-semibold ${
                    result.success ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {result.success ? 'Workflow Valid' : 'Workflow Invalid'}
                  </span>
                </div>
                {result.summary && (
                  <div className="text-sm text-gray-700 mt-2">
                    <p>Total Steps: {String(result.summary.totalSteps)}</p>
                    <p>Successful: {String(result.summary.successfulSteps)}</p>
                    <p>Duration: {String(result.summary.duration)}</p>
                  </div>
                )}
              </div>

              {/* Errors */}
              {result.errors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-red-900 text-sm">Validation Errors</h3>
                  {result.errors.map((error, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800"
                    >
                      <p className="font-medium">{error.message}</p>
                      {error.nodeId && (
                        <p className="text-xs text-red-700 mt-1">Node ID: {error.nodeId}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Execution Steps */}
              {result.steps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900 text-sm">Execution Steps</h3>
                  <div className="space-y-2">
                    {result.steps.map((step, idx) => (
                      <ExecutionStepCard key={idx} step={step} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200 bg-gray-50">
          {result && (
            <Button
              variant="outline"
              onClick={() => setResult(null)}
            >
              Clear Results
            </Button>
          )}
          <Button
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ExecutionStepCard({ step }: { step: ExecutionStep }) {
  const statusColors = {
    pending: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
  };

  return (
    <div className="p-3 border border-gray-200 rounded-lg">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-gray-500">Step {step.stepNumber}</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusColors[step.status]}`}>
              {step.status}
            </span>
          </div>
          <h4 className="font-semibold text-sm text-gray-900">{step.nodeTitle}</h4>
          <p className="text-sm text-gray-600 mt-1">{step.message}</p>
          {step.data && Object.keys(step.data).length > 0 && (
            <div className="mt-2 text-xs text-gray-700 bg-gray-50 p-2 rounded">
              {Object.entries(step.data).map(([key, value]) => (
                <div key={key}>
                  <span className="font-medium">{key}:</span> {String(value)}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="text-xs text-gray-500 ml-4">
          {new Date(step.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
