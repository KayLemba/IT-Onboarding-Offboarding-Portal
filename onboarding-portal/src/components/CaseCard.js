import StatusBadge from './StatusBadge';
import { progress, fmtDate } from '../lib/utils';
import styles from './CaseCard.module.css';

export default function CaseCard({ cas, onClick }) {
  const pct  = progress(cas.checklist);
  const done = cas.checklist.filter((c) => c.done).length;

  return (
    <div className={styles.card} onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <div className={styles.top}>
        <div>
          <div className={styles.name}>{cas.employee_name}</div>
          <div className={styles.sub}>{cas.position} — {cas.department}</div>
        </div>
        <StatusBadge status={cas.status} />
      </div>

      <div className="progress-track" style={{ margin: '10px 0 8px' }}>
        <div
          className="progress-fill"
          style={{
            width: pct + '%',
            background: pct === 100 ? 'var(--green)' : 'var(--blue)',
          }}
        />
      </div>

      <div className={styles.footer}>
        <span>{done}/{cas.checklist.length} tasks · {pct}%</span>
        <span>{fmtDate(cas.start_date)}</span>
      </div>
    </div>
  );
}
