import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useToast } from '../components/Toast';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, profile, role, fullName, fetchProfile } = useAuth();
  const { addToast } = useToast();
  const [editing,  setEditing]  = useState(false);
  const [name,     setName]     = useState(fullName);
  const [saving,   setSaving]   = useState(false);
  const [pwForm,   setPwForm]   = useState({ current: '', next: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [showPw,   setShowPw]   = useState(false);

  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: name.trim() })
        .eq('id', user.id);
      if (error) { addToast('Failed to update name.', 'error'); setSaving(false); return; }
      await fetchProfile(user.id);
    }
    addToast('Name updated successfully.', 'success');
    setSaving(false);
    setEditing(false);
  };

  const changePassword = async () => {
    if (pwForm.next !== pwForm.confirm) { addToast('Passwords do not match.', 'error'); return; }
    if (pwForm.next.length < 6) { addToast('Password must be at least 6 characters.', 'error'); return; }
    setPwSaving(true);
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.updateUser({ password: pwForm.next });
      if (error) { addToast(error.message, 'error'); setPwSaving(false); return; }
    }
    addToast('Password changed successfully.', 'success');
    setPwForm({ current: '', next: '', confirm: '' });
    setPwSaving(false);
  };

  const roleLabel = role === 'it_admin' ? 'IT Admin' : role === 'hr' ? 'HR' : 'Viewer';
  const roleColor = role === 'it_admin' ? 'var(--accent)' : role === 'hr' ? 'var(--blue)' : 'var(--text-muted)';
  const roleBg    = role === 'it_admin' ? 'var(--accent-light)' : role === 'hr' ? 'var(--blue-light)' : 'var(--bg-tertiary)';

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">View and update your account details</p>
      </div>

      {/* Profile card */}
      <div className={styles.card}>
        <div className={styles.avatar}>
          {fullName.charAt(0).toUpperCase()}
        </div>
        <div className={styles.info}>
          {editing ? (
            <div className={styles.editRow}>
              <input
                className="input"
                style={{ maxWidth: 280 }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              <button className="btn btn-primary btn-sm" onClick={saveName} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button className="btn btn-sm" onClick={() => { setEditing(false); setName(fullName); }}>Cancel</button>
            </div>
          ) : (
            <div className={styles.nameRow}>
              <h2 className={styles.name}>{fullName}</h2>
              <button className="btn btn-sm" onClick={() => setEditing(true)}>Edit Name</button>
            </div>
          )}
          <p className={styles.email}>{user?.email || profile?.email || '—'}</p>
          <span className="badge" style={{ color: roleColor, background: roleBg, marginTop: 6, display: 'inline-block' }}>
            {roleLabel}
          </span>
        </div>
      </div>

      {/* Change password */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Change Password</h3>
        <div className={styles.pwGrid}>
          {[['next', 'New Password'], ['confirm', 'Confirm New Password']].map(([k, l]) => (
            <div key={k}>
              <label className="label">{l}</label>
              <input
                type={showPw ? 'text' : 'password'}
                className="input"
                value={pwForm[k]}
                onChange={(e) => setPwForm((f) => ({ ...f, [k]: e.target.value }))}
              />
            </div>
          ))}
          <div style={{ gridColumn: 'span 2', display: 'flex', gap: 10, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} />
              Show passwords
            </label>
            <button className="btn btn-primary btn-sm" onClick={changePassword} disabled={pwSaving || !pwForm.next}>
              {pwSaving ? 'Saving…' : 'Change Password'}
            </button>
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Account Details</h3>
        <div className={styles.detailGrid}>
          {[
            ['User ID',    user?.id || '—'],
            ['Email',      user?.email || '—'],
            ['Role',       roleLabel],
            ['Member Since', user?.created_at ? new Date(user.created_at).toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' }) : '—'],
          ].map(([k, v]) => (
            <div key={k} className={styles.detailCell}>
              <div className="section-label" style={{ marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, wordBreak: 'break-all' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
