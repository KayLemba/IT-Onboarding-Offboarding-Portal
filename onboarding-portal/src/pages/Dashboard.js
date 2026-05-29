import { useState } from 'react';
import CaseCard        from '../components/CaseCard';
import CaseDetailModal from '../components/CaseDetailModal';
import styles from './Dashboard.module.css';

function StatCard({ label, value, accent }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue} style={{ color: accent || 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}

export default function Dashboard({ cases, onToggle, onSignature, onUpdate, onDelete }) {
  const [activeId, setActiveId] = useState(null);
  const activeCase = cases.find((c) => c.id === activeId);

  const onboard   = cases.filter((c) => c.type === 'onboarding');
  const offboard  = cases.filter((c) => c.type === 'offboarding');
  const completed = cases.filter((c) => c.status === 'completed').length;
  const inProg    = cases.filter((c) => c.status === 'in_progress').length;
  const pending   = cases.filter((c) => c.status === 'pending').length;

  const handleDelete = (caseId) => { onDelete(caseId); setActiveId(null); };

  return (
    <div className="page-container">
      <div className={styles.header}>
        <h1 className="page-title">IT Onboarding & Offboarding Portal</h1>
        <p className="page-subtitle">Exponent Bizolution — IT Department Overview</p>
      </div>

      <div className={styles.statsGrid}>
        <StatCard label="Total Cases"  value={cases.length} />
        <StatCard label="Onboarding"   value={onboard.length}  accent="var(--blue)"   />
        <StatCard label="Offboarding"  value={offboard.length} accent="var(--accent)" />
        <StatCard label="Completed"    value={completed}       accent="var(--green)"  />
        <StatCard label="In Progress"  value={inProg}          accent="var(--blue)"   />
        <StatCard label="Pending"      value={pending}         accent="var(--amber)"  />
      </div>

      <div className={styles.recentGrid}>
        <section>
          <h2 className={styles.sectionTitle}>Recent Onboarding</h2>
          {onboard.length === 0
            ? <p className={styles.empty}>No onboarding cases yet.</p>
            : onboard.slice(0,4).map((c) => <CaseCard key={c.id} cas={c} onClick={() => setActiveId(c.id)} />)
          }
        </section>
        <section>
          <h2 className={styles.sectionTitle}>Recent Offboarding</h2>
          {offboard.length === 0
            ? <p className={styles.empty}>No offboarding cases yet.</p>
            : offboard.slice(0,4).map((c) => <CaseCard key={c.id} cas={c} onClick={() => setActiveId(c.id)} />)
          }
        </section>
      </div>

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
