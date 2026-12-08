interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const styles = {
    Active: "bg-green-100 text-green-700",
    Present: "bg-green-100 text-green-700",
    Available: "bg-green-100 text-green-700",
    Reserved: "bg-violet-100 text-violet-700",
    Expired: "bg-red-100 text-red-700",
    "Low Stock": "bg-yellow-100 text-yellow-700",
    "Out of Stock": "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium ${
        styles[status as keyof typeof styles] ||
        "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}