export const ONBOARDING_TEMPLATE = [
  'AD Account Creation',
  'Email Account Setup',
  'Asset Assignment — Laptop',
  'Asset Assignment — Mobile Phone',
  'System Access — Primary System',
  'VPN Access Provisioned',
  'Biometric Enrollment',
  'Security Briefing Completed',
];

export const OFFBOARDING_TEMPLATE = [
  'AD Account Revocation',
  'Email Account Closure',
  'Asset Recovery — Laptop',
  'Asset Recovery — Mobile Phone',
  'All System Access Revoked',
  'VPN Access Revoked',
  'Biometric Access Revoked',
  'Equipment Checked & Logged',
];

export const DEPARTMENTS = [
  'Finance', 'HR', 'IT', 'Operations', 'Sales',
  'Marketing', 'Legal', 'Administration', 'Executive',
];

export const STATUS_META = {
  pending:     { label: 'Pending',     lightColor: '#b45309', lightBg: '#fffbeb', darkColor: '#d29922', darkBg: '#1f1700' },
  in_progress: { label: 'In Progress', lightColor: '#1a56db', lightBg: '#eff6ff', darkColor: '#58a6ff', darkBg: '#0d1f3c' },
  completed:   { label: 'Completed',   lightColor: '#0d7a3e', lightBg: '#f0fdf4', darkColor: '#3fb950', darkBg: '#0d1f14' },
};
