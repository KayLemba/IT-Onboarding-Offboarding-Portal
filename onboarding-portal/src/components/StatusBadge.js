import { useTheme } from '../hooks/useTheme';
import { STATUS_META } from '../lib/data';

export default function StatusBadge({ status }) {
  const { theme } = useTheme();
  const meta = STATUS_META[status] || STATUS_META.pending;
  const color = theme === 'dark' ? meta.darkColor : meta.lightColor;
  const bg    = theme === 'dark' ? meta.darkBg    : meta.lightBg;

  return (
    <span
      className="badge"
      style={{ color, background: bg }}
    >
      {meta.label}
    </span>
  );
}
