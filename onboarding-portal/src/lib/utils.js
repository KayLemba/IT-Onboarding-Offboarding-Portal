export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);

export const today = () => new Date().toISOString().split('T')[0];

export const fmtDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

export const progress = (checklist = []) => {
  if (!checklist.length) return 0;
  return Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);
};

export const deriveStatus = (checklist = []) => {
  const done = checklist.filter((c) => c.done).length;
  if (done === 0) return 'pending';
  if (done === checklist.length) return 'completed';
  return 'in_progress';
};
