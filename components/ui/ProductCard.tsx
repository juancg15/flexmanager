interface ProductCardProps {
  name: string;
  price: string;
  stock: number;
  emoji: string;
}

export default function ProductCard({
  name,
  price,
  stock,
  emoji,
}: ProductCardProps) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div className="text-5xl">
        {emoji}
      </div>

      <h2 className="mt-4 text-xl font-bold">
        {name}
      </h2>

      <p className="mt-1 text-violet-700 font-semibold">
        {price}
      </p>

      <p className="mt-2 text-gray-500">
        Stock: {stock}
      </p>
    </div>
  );
}