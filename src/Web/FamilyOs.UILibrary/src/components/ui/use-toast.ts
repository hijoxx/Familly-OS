import { useEffect, useState, type ReactNode } from 'react';

const TOAST_LIMIT = 4;
const TOAST_REMOVE_DELAY = 5000;

export type ToastVariant = 'default' | 'success' | 'error' | 'warning';

export interface ToasterToast {
  id: string;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  variant?: ToastVariant;
  duration?: number;
  open: boolean;
  onOpenChange?: (open: boolean) => void;
}

type Action =
  | { type: 'ADD'; toast: ToasterToast }
  | { type: 'UPDATE'; toast: Partial<ToasterToast> & { id: string } }
  | { type: 'DISMISS'; toastId?: string }
  | { type: 'REMOVE'; toastId?: string };

interface State {
  toasts: ToasterToast[];
}

let count = 0;
function genId(): string {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const removalTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
let memoryState: State = { toasts: [] };
const listeners: ((state: State) => void)[] = [];

function scheduleRemoval(toastId: string): void {
  if (removalTimeouts.has(toastId)) return;
  const timeout = setTimeout(() => {
    removalTimeouts.delete(toastId);
    dispatch({ type: 'REMOVE', toastId });
  }, TOAST_REMOVE_DELAY);
  removalTimeouts.set(toastId, timeout);
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD':
      return { toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT) };
    case 'UPDATE':
      return {
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t,
        ),
      };
    case 'DISMISS': {
      const { toastId } = action;
      if (toastId) scheduleRemoval(toastId);
      else for (const t of state.toasts) scheduleRemoval(t.id);
      return {
        toasts: state.toasts.map((t) =>
          toastId === undefined || t.id === toastId ? { ...t, open: false } : t,
        ),
      };
    }
    case 'REMOVE':
      if (action.toastId === undefined) return { toasts: [] };
      return { toasts: state.toasts.filter((t) => t.id !== action.toastId) };
  }
}

function dispatch(action: Action): void {
  memoryState = reducer(memoryState, action);
  for (const listener of listeners) listener(memoryState);
}

export interface ToastOptions {
  description?: ReactNode;
  action?: ReactNode;
  variant?: ToastVariant;
  duration?: number;
}

export interface ToastHandle {
  id: string;
  dismiss: () => void;
  update: (options: ToastOptions & { title?: ReactNode }) => void;
}

function createToast(title: ReactNode, options: ToastOptions = {}): ToastHandle {
  const id = genId();
  const dismiss = () => dispatch({ type: 'DISMISS', toastId: id });
  const update = (next: ToastOptions & { title?: ReactNode }) =>
    dispatch({ type: 'UPDATE', toast: { ...next, id } });

  dispatch({
    type: 'ADD',
    toast: {
      id,
      title,
      ...options,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      },
    },
  });

  return { id, dismiss, update };
}

type VariantToast = (title: ReactNode, options?: Omit<ToastOptions, 'variant'>) => ToastHandle;

const withVariant =
  (variant: ToastVariant): VariantToast =>
  (title, options = {}) =>
    createToast(title, { ...options, variant });

/**
 * Imperative toast API. Callable as `toast(title, options)`; variant shortcuts
 * (`toast.success`/`toast.error`/`toast.warning`) preserve the sonner-style
 * ergonomics consumers relied on before the Radix migration.
 */
export const toast = Object.assign(createToast, {
  message: createToast,
  success: withVariant('success'),
  error: withVariant('error'),
  warning: withVariant('warning'),
});

export function useToast(): {
  toasts: ToasterToast[];
  dismiss: (toastId?: string) => void;
} {
  const [state, setState] = useState<State>(memoryState);

  useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return {
    toasts: state.toasts,
    dismiss: (toastId?: string) => dispatch({ type: 'DISMISS', toastId }),
  };
}
