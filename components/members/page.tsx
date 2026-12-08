import DashboardLayout from "@/components/layout/DashboardLayout";

const members = [
  {
    id: 1,
    name: "John Smith",
    email: "john@email.com",
    plan: "Premium",
    status: "Active",
  },
  {
    id: 2,
    name: "Sarah Johnson",
    email: "sarah@email.com",
    plan: "Basic",
    status: "Active",
  },
  {
    id: 3,
    name: "Mike Brown",
    email: "mike@email.com",
    plan: "Student",
    status: "Expired",
  },
];

export default function MembersPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Members
            </h1>

            <p className="text-gray-500 mt-2">
              Manage all gym members
            </p>
          </div>

          <button className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold">
            + Add Member
          </button>
        </div>

        <input
          type="text"
          placeholder="Search members..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4"
        />

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Plan</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {members.map((member) => (
                <tr
                  key={member.id}
                  className="border-t"
                >
                  <td className="p-4">{member.name}</td>
                  <td className="p-4">{member.email}</td>
                  <td className="p-4">{member.plan}</td>

                  <td className="p-4">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                      {member.status}
                    </span>
                  </td>

                  <td className="p-4">
                    <button className="text-violet-600 font-semibold">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}okok