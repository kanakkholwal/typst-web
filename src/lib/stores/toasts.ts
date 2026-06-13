import { writable } from 'svelte/store';

export type ToastKind = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

let seq = 0;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export const toasts = writable<Toast[]>([]);

export function pushToast(message: string, kind: ToastKind = 'info', timeout = 2800): number {
  const id = ++seq;
  toasts.update((list) => [...list, { id, kind, message }]);
  if (timeout > 0) {
    timers.set(
      id,
      setTimeout(() => dismissToast(id), timeout)
    );
  }
  return id;
}

export function dismissToast(id: number): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  toasts.update((list) => list.filter((toast) => toast.id !== id));
}
