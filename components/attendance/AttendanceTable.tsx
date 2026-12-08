interface AttendanceRecord {
  id: number;
  member: string;
  date: string;
  time: string;
  status: string;
}

export default function AttendanceTable({
  records,
}: {
  records: AttendanceRecord[];
}) {
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
      <table className="w-full">
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td className="p-4">{record.member}</td>
              <td className="p-4">{record.date}</td>
              <td className="p-4">{record.time}</td>
              <td className="p-4">{record.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}