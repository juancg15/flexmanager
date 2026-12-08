import DashboardLayout from "@/components/layout/DashboardLayout";

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-lg p-10">
          <div className="w-24 h-24 rounded-full bg-violet-600 text-white text-4xl flex items-center justify-center">
            G
          </div>

          <h1 className="mt-6 text-4xl font-bold text-gray-900">
            Gaurab
          </h1>

          <p className="mt-2 text-gray-500">
            Administrator
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}