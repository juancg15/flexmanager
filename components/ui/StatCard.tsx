interface StatCardProps {
  title: string;
  value: string;
}

export default function StatCard({
  title,
  value,
}: StatCardProps) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <p className="text-gray-500">
        {title}
      </p>

      <h2 className="mt-2 text-4xl font-bold text-gray-900">
        {value}
      </h2>
    </div>
  );
}