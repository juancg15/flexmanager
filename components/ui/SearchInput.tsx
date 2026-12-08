interface SearchInputProps {
  placeholder: string;
}

export default function SearchInput({
  placeholder,
}: SearchInputProps) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-gray-900 shadow-sm placeholder:text-gray-400"
    />
  );
}