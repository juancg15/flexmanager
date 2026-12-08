interface ActivityCardProps {
  activity: string;
}

export default function ActivityCard({
  activity,
}: ActivityCardProps) {
  return (
    <div className="rounded-2xl bg-slate-100 p-4 text-gray-800">
      {activity}
    </div>
  );
}