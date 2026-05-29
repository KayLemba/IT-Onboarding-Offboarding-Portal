import { useState } from 'react';
import StatusBadge      from './StatusBadge';
import SignaturePad     from './SignaturePad';
import { useAuth }      from '../hooks/useAuth';
import { useToast }     from './Toast';
import { progress, fmtDate } from '../lib/utils';
import { generatePDF }       from '../lib/pdfGenerator';
import { downloadCaseXLSX }  from '../lib/xlsxGenerator';
import { DEPARTMENTS }       from '../lib/data';
import styles from './CaseDetailModal.module.css';

const STATUS_OPTIONS = [
  { value: 'pending',     label: 'Pending'     },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed'   },
];

const INFO_FIELDS = (cas) => [
  ['Email',      cas.email],
  ['Phone',      cas.phone],
  ['Supervisor', cas.supervisor],
  [cas.type === 'onboarding' ? 'Start Date' : 'Last Working Day', fmtDate(cas.start_date)],
  ['Case Created', fmtDate(cas.created_at)],
  ['Created By',   cas.created_by],
];

const inputStyle = {
  width: '100%', padding: '7px 11px',
  border: '1px solid var(--border)', borderRadius: 6,
  background: 'var(--bg-secondary)', color: 'var(--text-primary)',
  fontSize: 12, outline: 'none', fontFamily: 'var(--font)',
};
const labelStyle = {
  display: 'block', fontSize: 10, fontWeight: 700,
  letterSpacing: '0.7px', textTransform: 'uppercase',
  color: 'var(--text-muted)', marginBottom: 3,
};

export default function CaseDetailModal({ cas, onToggle, onSignature, onUpdate, onDelete, onClose }) {
  const { role, fullName } = useAuth();
  const { addToast } = useToast();
  const [showSig,     setShowSig]     = useState(null); // null | 'employee' | 'it'
  const [editing,     setEditing]     = useState(false);
  const [confirmDel,  setConfirmDel]  = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [editForm,    setEditForm]    = useState({
    employee_name: cas.employee_name,
    department:    cas.department,
    position:      cas.position,
    email:         cas.email      || '',
    phone:         cas.phone      || '',
    supervisor:    cas.supervisor || '',
    start_date:    cas.start_date || '',
    notes:         cas.notes      || '',
    status:        cas.status,
  });

  const canEdit   = role === 'it_admin' || role === 'hr';
  const canDelete = role === 'it_admin' || role === 'hr';
  const pct  = progress(cas.checklist);
  const done = cas.checklist.filter((c) => c.done).length;

  const setField = (k) => (e) => setEditForm((f) => ({ ...f, [k]: e.target.value }));

  const saveEdit = () => {
    if (!editForm.employee_name.trim() || !editForm.position.trim()) {
      addToast('Employee name and position are required.', 'error');
      return;
    }
    const updated = { ...cas, ...editForm };
    onUpdate(updated);
    addToast('Case updated successfully.', 'success');
    setEditing(false);
  };

  const handleDelete = () => {
    onDelete(cas.id);
    onClose();
  };

  const handlePDF = async () => {
    setDownloading(true);
    try { await generatePDF(cas); }
    finally { setDownloading(false); }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {showSig && (
        <SignaturePad
          title={showSig === 'employee' ? 'Employee Signature' : 'IT / HR Signoff'}
          existingSig={showSig === 'employee' ? cas.signature : cas.it_signature}
          onSave={(sig) => {
            const field = showSig === 'employee' ? 'signature' : 'it_signature';
            onSignature(cas.id, sig, field);
            setShowSig(null);
            addToast('Signature saved.', 'success');
          }}
          onClose={() => setShowSig(null)}
        />
      )}

      {confirmDel && (
        <div className="modal-overlay" style={{ zIndex: 700 }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', padding: 28, maxWidth: 380, width: '100%', boxShadow: 'var(--shadow-md)' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10 }}>Delete Case?</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
              This will permanently delete the case for <strong>{cas.employee_name}</strong> and all associated checklist items. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setConfirmDel(false)}>Cancel</button>
              <button className="btn" onClick={handleDelete} style={{ background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent-dark)', fontWeight: 600 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className={`modal-box ${styles.box}`}>
        {/* ── Header ── */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.badges}>
              <span className="badge" style={{ color: cas.type === 'onboarding' ? 'var(--blue)' : 'var(--accent)', background: cas.type === 'onboarding' ? 'var(--blue-light)' : 'var(--accent-light)' }}>
                {cas.type}
              </span>
              <StatusBadge status={cas.status} />
            </div>
            <h2 className={styles.name}>{cas.employee_name}</h2>
            <p className={styles.sub}>{cas.position} — {cas.department}</p>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
            {canEdit && !editing && (
              <button className="btn btn-sm" onClick={() => setEditing(true)}>✏ Edit</button>
            )}
            {canDelete && !editing && (
              <button className="btn btn-sm" onClick={() => setConfirmDel(true)} style={{ color: 'var(--accent)', borderColor: 'var(--accent-border)' }}>🗑 Delete</button>
            )}
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className={styles.body}>

          {/* EDIT FORM */}
          {editing ? (
            <div className={styles.editGrid}>
              {[
                ['employee_name', 'Employee Name *', 2, 'input'],
                ['position',      'Position / Job Title *', 2, 'input'],
                ['email',         'Work Email', 1, 'input'],
                ['phone',         'Phone Number', 1, 'input'],
                ['supervisor',    'Supervisor', 1, 'input'],
              ].map(([k, l, span]) => (
                <div key={k} style={{ gridColumn: `span ${span}` }}>
                  <label style={labelStyle}>{l}</label>
                  <input style={inputStyle} value={editForm[k]} onChange={setField(k)} />
                </div>
              ))}

              <div>
                <label style={labelStyle}>Department</label>
                <select style={inputStyle} value={editForm.department} onChange={setField('department')}>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label style={labelStyle}>{cas.type === 'onboarding' ? 'Start Date' : 'Last Working Day'}</label>
                <input type="date" style={inputStyle} value={editForm.start_date} onChange={setField('start_date')} />
              </div>

              <div>
                <label style={labelStyle}>Status</label>
                <select style={inputStyle} value={editForm.status} onChange={setField('status')}>
                  {STATUS_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={labelStyle}>Notes</label>
                <textarea style={{ ...inputStyle, minHeight: 64, resize: 'vertical' }} value={editForm.notes} onChange={setField('notes')} />
              </div>

              <div style={{ gridColumn: 'span 3', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
              </div>
            </div>
          ) : (
            /* INFO GRID */
            <div className={styles.infoGrid}>
              {INFO_FIELDS(cas).map(([k, v]) => (
                <div key={k} className={styles.infoCell}>
                  <div className="section-label" style={{ marginBottom: 2 }}>{k}</div>
                  <div className={styles.infoVal}>{v || '—'}</div>
                </div>
              ))}
            </div>
          )}

          {/* Progress */}
          {!editing && (
            <div className={styles.progressSection}>
              <div className={styles.progressHeader}>
                <span className="section-label" style={{ marginBottom: 0 }}>Completion Progress</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: pct === 100 ? 'var(--green)' : 'var(--text-secondary)' }}>{pct}%</span>
              </div>
              <div className="progress-track" style={{ height: 7 }}>
                <div className="progress-fill" style={{ width: pct + '%', background: pct === 100 ? 'var(--green)' : 'var(--blue)' }} />
              </div>
            </div>
          )}

          {/* Checklist */}
          {!editing && (
            <>
              <div className="section-label">Checklist — {done} / {cas.checklist.length} Completed</div>
              <div className={styles.checklist}>
                {cas.checklist.map((item, i) => (
                  <div
                    key={item.id}
                    className={[styles.checkItem, role !== 'viewer' ? styles.clickable : ''].join(' ')}
                    style={{ background: i % 2 === 0 ? 'var(--bg-card)' : 'var(--bg-secondary)' }}
                    onClick={() => role !== 'viewer' && onToggle(cas.id, item.id, fullName)}
                  >
                    <div className={styles.checkbox} style={{ background: item.done ? 'var(--green)' : 'transparent', borderColor: item.done ? 'var(--green)' : 'var(--border-strong)' }}>
                      {item.done && <span>✓</span>}
                    </div>
                    <span className={styles.checkLabel} style={{ color: item.done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: item.done ? 'line-through' : 'none' }}>
                      {item.label}
                    </span>
                    {item.done && item.done_by && (
                      <span className={styles.checkMeta}>{item.done_by} · {fmtDate(item.done_at)}</span>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Signatures — two blocks side by side */}
          {!editing && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 4 }}>
              {/* Employee Signature */}
              <div className={styles.sigSection}>
                <div className={styles.sigHeader}>
                  <span className="section-label" style={{ marginBottom: 0 }}>Employee Signature</span>
                  <button className="btn btn-sm" onClick={() => setShowSig('employee')}>
                    {cas.signature ? '✏ Re-sign' : '✍ Sign'}
                  </button>
                </div>
                {cas.signature
                  ? <img src={cas.signature} alt="Employee signature" className={styles.sigImg} />
                  : <div className={styles.sigEmpty}>Not yet signed</div>
                }
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                  Employee: <strong>{cas.employee_name}</strong>
                </div>
              </div>

              {/* IT / HR Signoff */}
              <div className={styles.sigSection}>
                <div className={styles.sigHeader}>
                  <span className="section-label" style={{ marginBottom: 0 }}>IT / HR Signoff</span>
                  <button className="btn btn-sm" onClick={() => setShowSig('it')}>
                    {cas.it_signature ? '✏ Re-sign' : '✍ Sign Off'}
                  </button>
                </div>
                {cas.it_signature
                  ? <img src={cas.it_signature} alt="IT/HR signoff" className={styles.sigImg} />
                  : <div className={styles.sigEmpty}>Awaiting signoff</div>
                }
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                  Authorised by IT / HR Department
                </div>
              </div>
            </div>
          )}

          {/* Notes (view mode) */}
          {!editing && cas.notes && (
            <div className={styles.notes}>
              <div className="section-label">Notes</div>
              <p>{cas.notes}</p>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        {!editing && (
          <div className={styles.footer}>
            <button className="btn" onClick={() => downloadCaseXLSX(cas)}>⬇ Excel</button>
            <button className="btn btn-primary" onClick={handlePDF} disabled={downloading}>
              {downloading ? 'Generating…' : '⬇ PDF Report'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
