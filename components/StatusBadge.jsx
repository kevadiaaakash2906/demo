const STYLES = {
  'Not Sold': 'bg-surface-2 text-muted',
  Unpaid: 'bg-danger-soft text-danger',
  Partial: 'bg-warn-soft text-warn',
  Paid: 'bg-good-soft text-good'
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${
        STYLES[status] || STYLES['Not Sold']
      }`}
    >
      {status}
    </span>
  );
}
