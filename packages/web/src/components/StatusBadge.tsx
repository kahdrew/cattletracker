const STATUS_COLORS: Record<string, string> = {
  open: 'bg-gray-100 text-gray-800',
  bred: 'bg-blue-100 text-blue-800',
  pregnant: 'bg-purple-100 text-purple-800',
  lactating: 'bg-pink-100 text-pink-800',
  active: 'bg-green-100 text-green-800',
  delivered: 'bg-blue-100 text-blue-800',
  lost: 'bg-red-100 text-red-800',
  high: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  High: 'bg-green-100 text-green-800',
  Moderate: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-orange-100 text-orange-800',
  'Not Ready': 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'
      }`}
    >
      {status}
    </span>
  );
}
