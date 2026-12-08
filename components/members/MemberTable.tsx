/*
 * Author: Gaurab Sapkota
 * Date: December 7, 2026
 * Description:
 * This component displays gym members in a reusable table.
 * It receives member information through props.
 * Members can be viewed and deleted.
 * The component supports reusable member management.
 * The output is a responsive members table.
 */

interface Member {
  id: number;
  name: string;
  email: string;
  plan: string;
  status: string;
}

interface MemberTableProps {
  members: Member[];
  onDelete: (id: number) => void;
}

export default function MemberTable({
  members,
  onDelete,
}: MemberTableProps) {
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
      <table className="w-full">
        <thead className="bg-gray-100">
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
              className="border-t hover:bg-gray-50"
            >
              <td className="p-4 text-gray-900">
                {member.name}
              </td>

              <td className="p-4 text-gray-600">
                {member.email}
              </td>

              <td className="p-4 text-gray-600">
                {member.plan}
              </td>

              <td className="p-4">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    member.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {member.status}
                </span>
              </td>

              <td className="p-4 flex gap-4">
                <button
                  onClick={() =>
                    alert(
                      `Edit ${member.name}`
                    )
                  }
                  className="font-semibold text-blue-600"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    onDelete(member.id)
                  }
                  className="font-semibold text-red-600"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}