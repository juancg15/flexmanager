export default function ActivityCard({
  activity,
}: {
  activity: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-100 p-4">
      {activity}
    </div>
  );
}