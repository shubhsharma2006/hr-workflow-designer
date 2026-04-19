import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setLocation("/login");
    }
  }, [loading, isAuthenticated, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-2xl text-center space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Welcome, {user?.name || "User"}!
          </h1>
          <p className="text-lg text-slate-600">
            HR Workflow Designer - Automate your HR processes
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          <p className="text-slate-700">
            Create, manage, and automate HR workflows with our powerful visual workflow designer.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <h3 className="font-semibold text-slate-900 mb-2">🎨 Visual Designer</h3>
              <p className="text-sm text-slate-600">
                Drag and drop workflow nodes to create complex automation
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <h3 className="font-semibold text-slate-900 mb-2">⚙️ Automation</h3>
              <p className="text-sm text-slate-600">
                Automate emails, documents, tasks, and more
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <h3 className="font-semibold text-slate-900 mb-2">📊 Analytics</h3>
              <p className="text-sm text-slate-600">
                Track workflow execution and performance metrics
              </p>
            </div>
          </div>

          <Button
            onClick={() => setLocation("/workflows")}
            size="lg"
            className="w-full"
          >
            Go to Workflows
          </Button>
        </div>
      </div>
    </div>
  );
}
