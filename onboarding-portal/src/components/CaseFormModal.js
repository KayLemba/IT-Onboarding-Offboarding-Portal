import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { DEPARTMENTS, ONBOARDING_TEMPLATE, OFFBOARDING_TEMPLATE } from '../lib/data';
import { uid, today } from '../lib/utils';
import styles from './CaseFormModal.module.css';

const FIELDS = [
  { key: 'employee_name', label: 'Employee Full Name *',   span: 2 },
  { key: 'position',      label: 'Position / Job Title *', span: 2 },
  { key: 'email',         label: 'Work Email',             span: 1 },
  { key: 'phone',         label: 'Phone Number',           span: 1 },
  { key: 'supervisor',    label: 'Supervisor / Manager',   span: 1 },
];

const STATUS_OPTIONS = [
  { value: 'pending',     label: 'Pending'     },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed'   },
];

export default function CaseFormModal({ type, onSave, onClose }) {
  const { fullName } = useAuth();
  const [form, setForm] = useState({
    employee_name: '', department: DEPARTMENTS[0], position: '',
    email: '', phone: '', supervisor: '', start_date: today(),
    notes: '', status: 'pending',
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    if (!form.employee_name.trim() || !form.position.trim()) {
      alert('Employee name and position are required.');
      return;
    }
    const template = type === 'onboarding' ? ONBOARDING_TEMPLATE : OFFBOARDING_TEMPLATE;
    const newCase = {
      id: uid(),
      type,
      created_by: fullName || 'IT Admin',
      created_at: new Date().toISOString(),
      signature: null,
      ...form,
      checklist: template.map((label, i) => ({
        id: uid(), label, done: false, done_by: null, done_at: null, sort_order: i,
      })),
    };
    onSave(newCase);
  };

  const isOnboard = type === 'onboarding';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box ${styles.box}`}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>
              New {isOnboard ? 'Onboarding' : 'Offboarding'} Case
            </h2>
            <p className={styles.sub}>Fields marked * are required</p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className={styles.grid}>
          {FIELDS.map(({ key, label, span }) => (
            <div key={key} style={{ gridColumn: `span ${span}` }}>
              <label className="label">{label}</label>
              <input className="input" value={form[key]} onChange={set(key)} />
            </div>
          ))}

          <div>
            <label className="label">Department *</label>
            <select className="input" value={form.department} onChange={set('department')}>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="label">{isOnboard ? 'Start Date' : 'Last Working Day'}</label>
            <input type="date" className="input" value={form.start_date} onChange={set('start_date')} />
          </div>

          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              {STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label className="label">Notes / Additional Info</label>
            <textarea
              className="input"
              style={{ minHeight: 72, resize: 'vertical' }}
              value={form.notes}
              onChange={set('notes')}
            />
          </div>
        </div>

        <div className={styles.actions}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>Create Case</button>
        </div>
      </div>
    </div>
  );
}
