interface ReservationCardProps {
  name: string;
  capacity: number;
  status: string;
}

export default function ReservationCard({
  name,
  capacity,
  status,
}: ReservationCardProps) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="text-xl font-bold text-gray-900">
        {name}
      </h2>

      <p className="mt-2 text-gray-500">
        Capacity: {capacity}
      </p>

      <div className="mt-4">
        <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
          {status}
        </span>
      </div>
    </div>
  );
}