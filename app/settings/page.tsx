import DashboardLayout from "@/components/layout/DashboardLayout";

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <h1 className="text-4xl font-bold text-gray-900">
          Settings
        </h1>

        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="space-y-6">
            <div>
              <label className="block font-medium mb-2">
                Gym Name
              </label>

              <input
                type="text"
                value="FlexManager Gym"
                readOnly
                className="w-full border rounded-2xl p-4"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Email
              </label>

              <input
                type="email"
                value="admin@flexmanager.com"
                readOnly
                className="w-full border rounded-2xl p-4"
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}