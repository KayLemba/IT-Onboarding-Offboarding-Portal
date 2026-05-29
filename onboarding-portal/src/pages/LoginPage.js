import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import logoDark from '../assets/exponent-logo-transparent.png';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [fullName,  setFullName]  = useState('');
  const [confirm,   setConfirm]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [showPass,  setShowPass]  = useState(false);
  const [error,     setError]     = useState('');
  const [mode,      setMode]      = useState('login'); // 'login' | 'signup' | 'reset'
  const [resetSent, setResetSent] = useState(false);
  const [signedUp,  setSignedUp]  = useState(false);

  const switchMode = (m) => { setMode(m); setError(''); setResetSent(false); setSignedUp(false); };

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setError(''); setLoading(true);
    const { error: err } = await signIn(email, password);
    if (err) setError(err.message || 'Invalid credentials. Please try again.');
    setLoading(false);
  };

  const submitSignUp = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) { setError('Please enter your full name.'); return; }
    if (!email)           { setError('Please enter your email address.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirm)  { setError('Passwords do not match.'); return; }
    setError(''); setLoading(true);
    const { error: err } = await signUp(email, password, fullName.trim());
    if (err) { setError(err.message); setLoading(false); return; }
    setSignedUp(true);
    setLoading(false);
  };

  const sendReset = async (e) => {
    e.preventDefault();
    if (!email) { setError('Please enter your email address.'); return; }
    setError(''); setLoading(true);
    if (isSupabaseConfigured) {
      const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/profile',
      });
      if (err) { setError(err.message); setLoading(false); return; }
    }
    setResetSent(true);
    setLoading(false);
  };

  const subtitle = mode === 'login'
    ? 'Sign in to access the Onboarding & Offboarding Portal'
    : mode === 'signup'
    ? 'Create your account to request access'
    : 'Reset your password';

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logoWrap}>
          <img src={logoDark} alt="Exponent Bizolution" className={styles.logo} />
        </div>

        <div className={styles.titleBlock}>
          <h1 className={styles.title}>IT Portal</h1>
          <p className={styles.sub}>{subtitle}</p>
        </div>

        {mode === 'login' && (
          <form onSubmit={submit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label className="label" htmlFor="email">Email Address</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@exponent.co.zm" autoComplete="email" autoFocus />
            </div>
            <div className={styles.field}>
              <label className="label" htmlFor="password">Password</label>
              <div className={styles.passWrap}>
                <input id="password" type={showPass ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" />
                <button type="button" className={styles.eyeBtn} onClick={() => setShowPass((v) => !v)} tabIndex={-1}>{showPass ? '🙈' : '👁'}</button>
              </div>
              <button type="button" className={styles.forgotBtn} onClick={() => switchMode('reset')}>Forgot password?</button>
            </div>
            {error && <div className={styles.errorBox}>{error}</div>}
            <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
            <p className={styles.switchText}>
              Don't have an account?{' '}
              <button type="button" className={styles.switchBtn} onClick={() => switchMode('signup')}>Sign Up</button>
            </p>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={submitSignUp} className={styles.form} noValidate>
            {signedUp ? (
              <div className={styles.successBox}>
                Account created! Check your email <strong>{email}</strong> to confirm your address, then sign in.
              </div>
            ) : (
              <>
                <div className={styles.field}>
                  <label className="label" htmlFor="fullname">Full Name</label>
                  <input id="fullname" type="text" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" autoFocus />
                </div>
                <div className={styles.field}>
                  <label className="label" htmlFor="su-email">Email Address</label>
                  <input id="su-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@exponent.co.zm" autoComplete="email" />
                </div>
                <div className={styles.field}>
                  <label className="label" htmlFor="su-password">Password</label>
                  <div className={styles.passWrap}>
                    <input id="su-password" type={showPass ? 'text' : 'password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" autoComplete="new-password" />
                    <button type="button" className={styles.eyeBtn} onClick={() => setShowPass((v) => !v)} tabIndex={-1}>{showPass ? '🙈' : '👁'}</button>
                  </div>
                </div>
                <div className={styles.field}>
                  <label className="label" htmlFor="su-confirm">Confirm Password</label>
                  <input id="su-confirm" type={showPass ? 'text' : 'password'} className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter your password" autoComplete="new-password" />
                </div>
                {error && <div className={styles.errorBox}>{error}</div>}
                <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>
              </>
            )}
            <p className={styles.switchText}>
              Already have an account?{' '}
              <button type="button" className={styles.switchBtn} onClick={() => switchMode('login')}>Sign In</button>
            </p>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={sendReset} className={styles.form} noValidate>
            {resetSent ? (
              <div className={styles.successBox}>
                A password reset link has been sent to <strong>{email}</strong>. Check your inbox.
              </div>
            ) : (
              <>
                <div className={styles.field}>
                  <label className="label" htmlFor="reset-email">Email Address</label>
                  <input id="reset-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@exponent.co.zm" autoFocus />
                </div>
                {error && <div className={styles.errorBox}>{error}</div>}
                <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
                  {loading ? 'Sending…' : 'Send Reset Link'}
                </button>
              </>
            )}
            <button type="button" className={styles.forgotBtn} style={{ marginTop: 8 }} onClick={() => switchMode('login')}>
              Back to Sign In
            </button>
          </form>
        )}

        <p className={styles.hint}>New accounts are assigned <strong>viewer</strong> role by default. Contact your IT Administrator to be promoted.</p>
      </div>
      <p className={styles.footer}>Exponent Bizolution — IT Department &copy; {new Date().getFullYear()}</p>
    </div>
  );
}
