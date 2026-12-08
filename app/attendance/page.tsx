import DashboardLayout from "@/components/layout/DashboardLayout";

const attendance = [
  {
    id: 1,
    member: "John Smith",
    date: "Dec 8, 2026",
    time: "8:00 AM",
    status: "Present",
  },
  {
    id: 2,
    member: "Sarah Johnson",
    date: "Dec 8, 2026",
    time: "9:15 AM",
    status: "Present",
  },
];

export default function AttendancePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-4xl font-bold text-gray-900">
          Attendance
        </h1>

        <div className="flex gap-4">
          <button className="rounded-2xl bg-green-600 px-6 py-3 text-white font-semibold">
            Check In
          </button>

          <button className="rounded-2xl bg-red-600 px-6 py-3 text-white font-semibold">
            Check Out
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Member</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Time</th>
                <th className="p-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {attendance.map((record) => (
                <tr key={record.id} className="border-t">
                  <td className="p-4">{record.member}</td>
                  <td className="p-4">{record.date}</td>
                  <td className="p-4">{record.time}</td>
                  <td className="p-4">{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}