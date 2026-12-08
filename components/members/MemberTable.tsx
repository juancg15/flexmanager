/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This component displays gym members in a reusable table.
 * It receives member information retrieved from the backend.
 * It displays membership plans and membership statuses.
 * Administrators can edit and delete member records.
 * The output is a responsive member management table.
 */

export interface Member {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  plan: string;
  status: string;
}

interface MemberTableProps {
  members: Member[];
  onDelete: (id: number) => void;
  onEdit: (member: Member) => void;
  isAdmin: boolean;
}

export default function MemberTable({
  members,
  onDelete,
  onEdit,
  isAdmin,
}: MemberTableProps) {
  return (
    <div className="overflow-x-auto rounded-3xl bg-white shadow-lg">
      <table className="w-full text-gray-900">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-4 text-left">Name</th>
            <th className="p-4 text-left">Email</th>
            <th className="p-4 text-left">Phone</th>
            <th className="p-4 text-left">Plan</th>
            <th className="p-4 text-left">Status</th>

            {isAdmin && (
              <th className="p-4 text-left">Actions</th>
            )}
          </tr>
        </thead>

        <tbody>
          {members.map((member) => (
            <tr
              key={member.id}
              className="border-t hover:bg-gray-50"
            >
              <td className="p-4 text-gray-900">
                {member.first_name} {member.last_name}
              </td>

              <td className="p-4 text-gray-600">
                {member.email}
              </td>

              <td className="p-4 text-gray-600">
                {member.phone || "N/A"}
              </td>

              <td className="p-4 text-gray-600">
                {member.plan}
              </td>

              <td className="p-4">
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    member.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : member.status === "Expired"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {member.status}
                </span>
              </td>

              {isAdmin && (
                <td className="p-4">
                  <div className="flex gap-4">
                    <button
                      onClick={() => onEdit(member)}
                      className="cursor-pointer font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => onDelete(member.id)}
                      className="cursor-pointer font-semibold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}

          {members.length === 0 && (
            <tr>
              <td
                colSpan={isAdmin ? 6 : 5}
                className="p-8 text-center text-gray-500"
              >
                No members found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}