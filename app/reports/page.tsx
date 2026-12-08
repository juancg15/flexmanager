import DashboardLayout from "@/components/layout/DashboardLayout";

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <h1 className="text-4xl font-bold text-gray-900">
          Reports
        </h1>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-3xl shadow-lg">
            <h2 className="font-bold text-xl">
              Attendance Report
            </h2>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-lg">
            <h2 className="font-bold text-xl">
              Revenue Report
            </h2>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-lg">
            <h2 className="font-bold text-xl">
              Membership Report
            </h2>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}