import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useAuth  } from '../hooks/useAuth';
import logoDark from '../assets/exponent-logo-transparent.png';
import styles from './Navbar.module.css';

export default function Navbar({ caseCounts }) {
  const { theme, toggle } = useTheme();
  const { isAdmin, fullName, signOut } = useAuth();
  const { pathname } = useLocation();

  const NAV_LINKS = [
    { to: '/',              label: 'Dashboard'     },
    { to: '/onboarding',   label: 'Onboarding',   count: caseCounts?.onboarding  },
    { to: '/offboarding',  label: 'Offboarding',  count: caseCounts?.offboarding },
    { to: '/activity-log', label: 'Activity Log'  },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logoWrap}>
          <img src={logoDark} alt="Exponent Bizolution" className={styles.logoImg} />
        </Link>

        <nav className={styles.nav}>
          {NAV_LINKS.map(({ to, label, count }) => (
            <Link
              key={to}
              to={to}
              className={[styles.navLink, pathname === to ? styles.active : ''].join(' ')}
            >
              {label}
              {count !== undefined && count > 0 && (
                <span className={styles.countBadge}>{count}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className={styles.controls}>
          <Link to="/profile" className={styles.userBtn} title="My Profile">
            <span className={styles.avatarCircle}>{fullName.charAt(0).toUpperCase()}</span>
            <span className={styles.userName}>{fullName.split(' ')[0]}</span>
          </Link>
          <button className={styles.iconBtn} onClick={toggle} title={theme === 'light' ? 'Dark mode' : 'Light mode'}>
            {theme === 'light' ? '☾' : '☀'}
          </button>
          <button className={`${styles.iconBtn} ${styles.signOutBtn}`} onClick={signOut}>
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
