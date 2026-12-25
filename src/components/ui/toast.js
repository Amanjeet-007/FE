// Tiny toast store: call toast.success("...") from anywhere.
let toasts = [];
let nextId = 1;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getToasts = () => toasts;

export const dismiss = (id) => {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
};

const push = (type, message, { action, duration = 3000 } = {}) => {
  const id = nextId++;
  toasts = [...toasts.slice(-2), { id, type, message, action }];
  emit();
  setTimeout(() => dismiss(id), duration);
};

export const toast = {
  success: (message, options) => push("success", message, options),
  error: (message, options) => push("error", message, options),
  info: (message, options) => push("info", message, options),
};
