"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const initialProducts = [
  {
    id: 1,
    name: "Whey Protein",
    price: "$59.99",
    stock: 34,
    category: "Protein",
    emoji: "🥤",
  },
  {
    id: 2,
    name: "Creatine",
    price: "$29.99",
    stock: 22,
    category: "Supplement",
    emoji: "⚡",
  },
  {
    id: 3,
    name: "Gym Gloves",
    price: "$24.99",
    stock: 15,
    category: "Accessories",
    emoji: "🧤",
  },
];

export default function StorePage() {
  const [products, setProducts] =
    useState(initialProducts);

  const [showForm, setShowForm] =
    useState(false);

  const [name, setName] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [stock, setStock] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [emoji, setEmoji] =
    useState("📦");

  function addProduct() {
    if (
      !name ||
      !price ||
      !stock ||
      !category
    )
      return;

    const newProduct = {
      id: Date.now(),
      name,
      price,
      stock: Number(stock),
      category,
      emoji,
    };

    setProducts([
      ...products,
      newProduct,
    ]);

    setName("");
    setPrice("");
    setStock("");
    setCategory("");
    setEmoji("📦");

    setShowForm(false);
  }

  function deleteProduct(id: number) {
    setProducts(
      products.filter(
        (product) =>
          product.id !== id
      )
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Store
            </h1>

            <p className="mt-2 text-gray-500">
              Supplements and gym products
            </p>
          </div>

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold"
          >
            + Add Product
          </button>
        </div>

        {showForm && (
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <div className="grid gap-4">
              <input
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Product Name"
                className="rounded-xl border p-3 text-black"
              />

              <input
                value={price}
                onChange={(e) =>
                  setPrice(
                    e.target.value
                  )
                }
                placeholder="Price"
                className="rounded-xl border p-3 text-black"
              />

              <input
                value={stock}
                onChange={(e) =>
                  setStock(
                    e.target.value
                  )
                }
                placeholder="Stock Quantity"
                className="rounded-xl border p-3 text-black"
              />

              <select
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value
                  )
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Category
                </option>

                <option value="Protein">
                  Protein
                </option>

                <option value="Supplement">
                  Supplement
                </option>

                <option value="Accessories">
                  Accessories
                </option>

                <option value="Merchandise">
                  Merchandise
                </option>
              </select>

              <input
                value={emoji}
                onChange={(e) =>
                  setEmoji(
                    e.target.value
                  )
                }
                placeholder="Emoji"
                className="rounded-xl border p-3 text-black"
              />

              <button
                onClick={addProduct}
                className="rounded-xl bg-green-600 p-3 font-semibold text-white"
              >
                Save Product
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-3xl bg-white p-6 shadow-lg"
            >
              <div className="text-5xl">
                {product.emoji}
              </div>

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                {product.name}
              </h2>

              <p className="mt-1 text-gray-500">
                {product.category}
              </p>

              <p className="mt-4 text-2xl font-bold text-violet-700">
                {product.price}
              </p>

              <p className="mt-2 text-gray-600">
                Stock: {product.stock}
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() =>
                    alert(
                      `Edit ${product.name}`
                    )
                  }
                  className="font-semibold text-blue-600"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    deleteProduct(
                      product.id
                    )
                  }
                  className="font-semibold text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}