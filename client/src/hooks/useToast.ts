import { toast } from 'sonner';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastOptions {
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Hook for showing toast notifications
 * Uses Sonner toast library
 */
export function useToast() {
  const showToast = (message: string, type: ToastType = 'info', options?: ToastOptions) => {
    const { duration = 4000, action } = options || {};

    switch (type) {
      case 'success':
        toast.success(message, { duration, action });
        break;
      case 'error':
        toast.error(message, { duration, action });
        break;
      case 'warning':
        toast.warning(message, { duration, action });
        break;
      case 'info':
      default:
        toast(message, { duration, action });
        break;
    }
  };

  return {
    success: (message: string, options?: ToastOptions) => showToast(message, 'success', options),
    error: (message: string, options?: ToastOptions) => showToast(message, 'error', options),
    warning: (message: string, options?: ToastOptions) => showToast(message, 'warning', options),
    info: (message: string, options?: ToastOptions) => showToast(message, 'info', options),
  };
}
