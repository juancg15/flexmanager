interface PageHeaderProps {
  title: string;
  description: string;
}

export default function PageHeader({
  title,
  description,
}: PageHeaderProps) {
  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-900">
        {title}
      </h1>

      <p className="mt-2 text-gray-500">
        {description}
      </p>
    </div>
  );
}