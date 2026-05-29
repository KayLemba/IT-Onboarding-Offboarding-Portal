import { useState, useEffect } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { useToast } from '../components/Toast';
import styles from './AdminPage.module.css';

export default function AdminPage() {
  const { addToast } = useToast();
  const [users,        setUsers]        = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [inviteEmail,  setInviteEmail]  = useState('');
  const [inviteRole,   setInviteRole]   = useState('viewer');
  const [inviting,     setInviting]     = useState(false);
  const [tab,          setTab]          = useState('users');

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setUsers([
        { id: 'mock-1', email: 'admin@exponent.co.zm',   full_name: 'IT Administrator', role: 'it_admin', created_at: new Date().toISOString() },
        { id: 'mock-2', email: 'hr@exponent.co.zm',      full_name: 'HR Manager',       role: 'hr',       created_at: new Date().toISOString() },
        { id: 'mock-3', email: 'manager@exponent.co.zm', full_name: 'Dept Manager',     role: 'viewer',   created_at: new Date().toISOString() },
      ]);
      return;
    }
    fetchUsers();
  // eslint-disable-next-line
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (!error) setUsers(data || []);
    setLoadingUsers(false);
  };

  const changeRole = async (userId, newRole) => {
    if (!isSupabaseConfigured) {
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
      addToast('Role updated.', 'success');
      return;
    }
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if (error) { addToast('Failed to update role.', 'error'); return; }
    await fetchUsers();
    addToast('Role updated successfully.', 'success');
  };

  const sendInvite = async () => {
    if (!inviteEmail.trim()) { addToast('Please enter an email address.', 'error'); return; }
    setInviting(true);
    if (!isSupabaseConfigured) {
      addToast(`Invite sent to ${inviteEmail} (mock mode).`, 'info');
      setInviteEmail('');
      setInviting(false);
      return;
    }
    const { error } = await supabase.auth.admin.inviteUserByEmail(inviteEmail, { data: { role: inviteRole } });
    if (error) { addToast('Could not send invite: ' + error.message, 'error'); }
    else { addToast(`Invite sent to ${inviteEmail}.`, 'success'); setInviteEmail(''); }
    setInviting(false);
  };

  const roleMeta = {
    it_admin: { label: 'IT Admin', color: 'var(--accent)', bg: 'var(--accent-light)' },
    hr:       { label: 'HR',       color: 'var(--blue)',   bg: 'var(--blue-light)'   },
    viewer:   { label: 'Viewer',   color: 'var(--text-muted)', bg: 'var(--bg-tertiary)' },
  };

  const TABS = [
    { key: 'users',  label: 'User Management' },
    { key: 'setup',  label: 'DB Setup'         },
    { key: 'roles',  label: 'Role Reference'   },
  ];

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">User management, database setup, and role reference.</p>
      </div>

      {/* Status */}
      <div className={styles.statusCard} style={{ borderColor: isSupabaseConfigured ? 'var(--green)' : 'var(--amber)' }}>
        <div className={styles.statusDot} style={{ background: isSupabaseConfigured ? 'var(--green)' : 'var(--amber)' }} />
        <div>
          <p className={styles.statusTitle}>{isSupabaseConfigured ? 'Supabase Connected' : 'Running on Mock Data'}</p>
          <p className={styles.statusSub}>{isSupabaseConfigured ? 'All changes are persisted to your Supabase project.' : 'Add REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY to your .env file.'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {TABS.map(({ key, label }) => (
          <button key={key} className={[styles.tabBtn, tab === key ? styles.activeTab : ''].join(' ')} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {/* USER MANAGEMENT */}
      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Invite New User</h3>
            <p className={styles.cardSub}>Send an invitation email. The user will receive a link to set their password.</p>
            <div className={styles.inviteRow}>
              <input className="input" style={{ flex: 1 }} placeholder="user@exponent.co.zm" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              <select className="input" style={{ width: 140 }} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                <option value="viewer">Viewer</option>
                <option value="hr">HR</option>
                <option value="it_admin">IT Admin</option>
              </select>
              <button className="btn btn-primary" onClick={sendInvite} disabled={inviting}>{inviting ? 'Sending…' : 'Send Invite'}</button>
            </div>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Portal Users ({users.length})</h3>
            {loadingUsers ? <p className={styles.cardSub}>Loading users…</p> : (
              <table className={styles.table}>
                <thead>
                  <tr>{['Name','Email','Current Role','Joined','Change Role'].map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const rm = roleMeta[u.role] || roleMeta.viewer;
                    return (
                      <tr key={u.id}>
                        <td className={styles.roleName}>{u.full_name || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{u.email}</td>
                        <td><span className="badge" style={{ color: rm.color, background: rm.bg }}>{rm.label}</span></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>{u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB') : '—'}</td>
                        <td>
                          <select className="input" style={{ padding: '4px 8px', fontSize: 12, width: 120 }} value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}>
                            <option value="viewer">Viewer</option>
                            <option value="hr">HR</option>
                            <option value="it_admin">IT Admin</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* DB SETUP */}
      {tab === 'setup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Environment Variables</h3>
            <p className={styles.cardSub}>Create a <code>.env</code> file in the project root with the following:</p>
            <pre className={styles.code}>{`REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co\nREACT_APP_SUPABASE_ANON_KEY=your-anon-key-here`}</pre>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>SQL Files — Run in Order</h3>
            <p className={styles.cardSub}>Paste each file into <strong>Supabase → SQL Editor → New Query</strong> and run:</p>
            <div className={styles.sqlFileList}>
              {[
                ['database/schema.sql',    'Full schema — tables, indexes, RLS, triggers, seed data'],
                ['database/fix_rls.sql',   'Open RLS policies for anon key access'],
                ['database/auth_setup.sql','Assign roles to users after they sign up'],
              ].map(([file, desc]) => (
                <div key={file} className={styles.sqlFile}>
                  <code className={styles.fileName}>{file}</code>
                  <span className={styles.fileDesc}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Enable Email Auth</h3>
            <p className={styles.cardSub}>Go to <strong>Supabase → Authentication → Providers → Email</strong> and enable the Email Provider. For development, disable "Confirm email" so users can log in immediately without email verification.</p>
          </div>
        </div>
      )}

      {/* ROLE REFERENCE */}
      {tab === 'roles' && (
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Role Permissions</h3>
          <table className={styles.table}>
            <thead>
              <tr>{['Role','Create Cases','Update Checklist','Edit / Delete','Downloads','Admin Panel'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                ['IT Admin', true,  true,  true,  true,  true ],
                ['HR',       true,  false, true,  true,  false],
                ['Viewer',   false, false, false, true,  false],
              ].map(([r, ...vals]) => (
                <tr key={r}>
                  <td className={styles.roleName}>{r}</td>
                  {vals.map((v, i) => <td key={i} style={{ color: v ? 'var(--green)' : 'var(--text-muted)', fontWeight: v ? 600 : 400 }}>{v ? '✓' : '—'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
