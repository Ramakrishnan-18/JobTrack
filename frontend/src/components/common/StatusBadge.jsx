import { STATUS_COLORS } from '../../utils/constants';

export const StatusBadge = ({ status }) => {
  const palette = STATUS_COLORS[status] || STATUS_COLORS.Withdrawn;

  return (
    <span
      className="status-badge"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
    >
      {status}
    </span>
  );
};
