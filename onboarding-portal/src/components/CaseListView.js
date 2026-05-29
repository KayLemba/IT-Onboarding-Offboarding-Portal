import { useState } from 'react';
import CaseCard        from './CaseCard';
import CaseDetailModal from './CaseDetailModal';
import CaseFormModal   from './CaseFormModal';
import { useAuth }     from '../hooks/useAuth';
import { useToast }    from './Toast';
import { downloadAllXLSX } from '../lib/xlsxGenerator';
import styles from './CaseListView.module.css';

const FILTERS = [
  { key: 'all',         label: 'All'         },
  { key: 'pending',     label: 'Pending'     },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed',   label: 'Completed'   },
];

export default function CaseListView({ title, subtitle, type, cases, onCreateCase, onToggle, onSignature, onUpdate, onDelete }) {
  const { role } = useAuth();
  const [filter,   setFilter]   = useState('all');
  const [search,   setSearch]   = useState('');
  const [activeId, setActiveId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const activeCase = cases.find((c) => c.id === activeId);
  const label = type === 'onboarding' ? 'Onboarding' : 'Offboarding';

  const filtered = cases
    .filter((c) => filter === 'all' || c.status === filter)
    .filter((c) => !search ||
      c.employee_name.toLowerCase().includes(search.toLowerCase()) ||
      c.department.toLowerCase().includes(search.toLowerCase()) ||
      c.position.toLowerCase().includes(search.toLowerCase())
    );

  const { addToast } = useToast();

  const handleCreate = (newCase) => {
    onCreateCase(newCase);
    addToast(`Case created for ${newCase.employee_name}.`, 'success');
    setShowForm(false);
    setActiveId(newCase.id);
  };

  const handleDelete = (caseId) => {
    onDelete(caseId);
    addToast('Case deleted successfully.', 'success');
    setActiveId(null);
  };

  return (
    <div className="page-container">
      <div className={styles.pageHeader}>
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <input className={`input ${styles.searchInput}`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, department or position…" />
          <div className={styles.filters}>
            {FILTERS.map(({ key, label: fl }) => (
              <button key={key} className={[styles.filterBtn, filter === key ? styles.active : ''].join(' ')} onClick={() => setFilter(key)}>{fl}</button>
            ))}
          </div>
        </div>
        <div className={styles.toolbarRight}>
          {role !== 'viewer' && cases.length > 0 && (
            <button className="btn" onClick={() => downloadAllXLSX(cases, label)}>⬇ Export All</button>
          )}
          {role !== 'viewer' && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Case</button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          {search || filter !== 'all' ? 'No cases match the current filters.' : `No ${label.toLowerCase()} cases yet.`}
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((c) => <CaseCard key={c.id} cas={c} onClick={() => setActiveId(c.id)} />)}
        </div>
      )}

      {showForm && <CaseFormModal type={type} onSave={handleCreate} onClose={() => setShowForm(false)} />}
      {activeCase && (
        <CaseDetailModal
          cas={activeCase}
          onToggle={onToggle}
          onSignature={onSignature}
          onUpdate={onUpdate}
          onDelete={handleDelete}
          onClose={() => setActiveId(null)}
        />
      )}
    </div>
  );
}
