import { useState } from 'react';
import { useActivityLog } from '../hooks/useActivityLog';

import styles from './ActivityLogPage.module.css';

const ACTION_META = {
  created_case:   { label: 'Created Case',     color: 'var(--blue)',   bg: 'var(--blue-light)'   },
  checked_item:   { label: 'Completed Task',   color: 'var(--green)',  bg: 'var(--green-light)'  },
  unchecked_item: { label: 'Unchecked Task',   color: 'var(--amber)',  bg: 'var(--amber-light)'  },
  updated_case:   { label: 'Updated Case',     color: 'var(--amber)',  bg: 'var(--amber-light)'  },
  deleted_case:   { label: 'Deleted Case',     color: 'var(--accent)', bg: 'var(--accent-light)' },
  saved_signature:{ label: 'Signature Saved',  color: 'var(--green)',  bg: 'var(--green-light)'  },
  completed_case: { label: 'Case Completed',   color: 'var(--green)',  bg: 'var(--green-light)'  },
};

function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ActivityLogPage() {
  const { logs, loading } = useActivityLog();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const actions = ['all', ...Object.keys(ACTION_META)];

  const filtered = logs
    .filter((l) => filter === 'all' || l.action === filter)
    .filter((l) => !search ||
      l.detail?.toLowerCase().includes(search.toLowerCase()) ||
      l.actor?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Activity Log</h1>
        <p className="page-subtitle">Full audit trail of all IT portal actions</p>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <input
          className="input"
          style={{ maxWidth: 280 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by actor or detail…"
        />
        <select
          className="input"
          style={{ maxWidth: 180 }}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {actions.map((a) => (
            <option key={a} value={a}>
              {a === 'all' ? 'All Actions' : ACTION_META[a]?.label || a}
            </option>
          ))}
        </select>
        <span className={styles.count}>{filtered.length} entries</span>
      </div>

      {loading ? (
        <div className={styles.empty}>Loading activity log…</div>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>No activity found.</div>
      ) : (
        <div className={styles.logList}>
          {filtered.map((log, i) => {
            const meta = ACTION_META[log.action] || { label: log.action, color: 'var(--text-muted)', bg: 'var(--bg-tertiary)' };
            return (
              <div key={log.id || i} className={styles.logRow}>
                <div className={styles.timeCol}>
                  <span className={styles.time}>{fmtDateTime(log.created_at)}</span>
                </div>
                <div className={styles.dot} style={{ background: meta.color }} />
                <div className={styles.content}>
                  <div className={styles.topRow}>
                    <span className="badge" style={{ color: meta.color, background: meta.bg, fontSize: 9 }}>
                      {meta.label}
                    </span>
                    <span className={styles.actor}>{log.actor}</span>
                  </div>
                  <p className={styles.detail}>{log.detail || '—'}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
