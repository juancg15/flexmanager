import DashboardLayout from "@/components/layout/DashboardLayout";

const facilities = [
  {
    id: 1,
    name: "Yoga Studio",
    capacity: 20,
    status: "Available",
  },
  {
    id: 2,
    name: "Basketball Court",
    capacity: 10,
    status: "Available",
  },
  {
    id: 3,
    name: "Spin Studio",
    capacity: 15,
    status: "Reserved",
  },
  {
    id: 4,
    name: "Personal Training Room",
    capacity: 5,
    status: "Available",
  },
];

const reservations = [
  {
    id: 1,
    member: "John Smith",
    facility: "Yoga Studio",
    time: "5:00 PM",
    status: "Reserved",
  },
  {
    id: 2,
    member: "Sarah Johnson",
    facility: "Basketball Court",
    time: "6:30 PM",
    status: "Reserved",
  },
];

export default function ReservationsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Reservations
            </h1>

            <p className="mt-2 text-gray-500">
              Manage facility bookings
            </p>
          </div>

          <button className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold shadow-lg">
            + New Reservation
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {facilities.map((facility) => (
            <div
              key={facility.id}
              className="rounded-3xl bg-white p-6 shadow-lg"
            >
              <h3 className="text-xl font-bold text-gray-900">
                {facility.name}
              </h3>

              <p className="mt-2 text-gray-500">
                Capacity: {facility.capacity}
              </p>

              <span
                className={`mt-4 inline-block rounded-full px-3 py-1 text-sm font-medium ${
                  facility.status === "Available"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {facility.status}
              </span>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <div className="border-b p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Recent Reservations
            </h2>
          </div>

          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Member</th>
                <th className="p-4 text-left">Facility</th>
                <th className="p-4 text-left">Time</th>
                <th className="p-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4">{reservation.member}</td>

                  <td className="p-4">{reservation.facility}</td>

                  <td className="p-4">{reservation.time}</td>

                  <td className="p-4">
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-700">
                      {reservation.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}