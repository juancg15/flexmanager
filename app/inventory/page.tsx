"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const initialInventory = [
  {
    id: 1,
    product: "Whey Protein",
    category: "Protein",
    stock: 34,
    updated: "Dec 7, 2026",
  },
  {
    id: 2,
    product: "Creatine",
    category: "Supplement",
    stock: 22,
    updated: "Dec 7, 2026",
  },
  {
    id: 3,
    product: "Gym Gloves",
    category: "Accessories",
    stock: 8,
    updated: "Dec 6, 2026",
  },
];

export default function InventoryPage() {
  const [inventory, setInventory] =
    useState(initialInventory);

  const [showForm, setShowForm] =
    useState(false);

  const [product, setProduct] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [stock, setStock] =
    useState("");

  function getStatus(stock: number) {
    if (stock === 0)
      return "Out of Stock";

    if (stock <= 10)
      return "Low Stock";

    return "In Stock";
  }

  function addItem() {
    if (
      !product ||
      !category ||
      !stock
    )
      return;

    const newItem = {
      id: Date.now(),
      product,
      category,
      stock: Number(stock),
      updated: "Today",
    };

    setInventory([
      ...inventory,
      newItem,
    ]);

    setProduct("");
    setCategory("");
    setStock("");

    setShowForm(false);
  }

  function deleteItem(id: number) {
    setInventory(
      inventory.filter(
        (item) =>
          item.id !== id
      )
    );
  }

  function increaseStock(
    id: number
  ) {
    setInventory(
      inventory.map((item) =>
        item.id === id
          ? {
              ...item,
              stock:
                item.stock + 1,
            }
          : item
      )
    );
  }

  function decreaseStock(
    id: number
  ) {
    setInventory(
      inventory.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: Math.max(
                0,
                item.stock - 1
              ),
            }
          : item
      )
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Inventory
            </h1>

            <p className="mt-2 text-gray-500">
              Monitor stock levels and manage products
            </p>
          </div>

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold"
          >
            + Add Item
          </button>
        </div>

        {showForm && (
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <div className="grid gap-4">
              <input
                value={product}
                onChange={(e) =>
                  setProduct(
                    e.target.value
                  )
                }
                placeholder="Product Name"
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

                <option>
                  Protein
                </option>

                <option>
                  Supplement
                </option>

                <option>
                  Accessories
                </option>

                <option>
                  Merchandise
                </option>
              </select>

              <input
                value={stock}
                onChange={(e) =>
                  setStock(
                    e.target.value
                  )
                }
                placeholder="Stock Quantity"
                type="number"
                className="rounded-xl border p-3 text-black"
              />

              <button
                onClick={addItem}
                className="rounded-xl bg-green-600 p-3 text-white font-semibold"
              >
                Save Item
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p>Total Products</p>

            <h2 className="text-4xl font-bold">
              {inventory.length}
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p>Low Stock</p>

            <h2 className="text-4xl font-bold text-yellow-600">
              {
                inventory.filter(
                  (item) =>
                    item.stock > 0 &&
                    item.stock <= 10
                ).length
              }
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p>Out of Stock</p>

            <h2 className="text-4xl font-bold text-red-600">
              {
                inventory.filter(
                  (item) =>
                    item.stock === 0
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">
                  Product
                </th>
                <th className="p-4 text-left">
                  Category
                </th>
                <th className="p-4 text-left">
                  Stock
                </th>
                <th className="p-4 text-left">
                  Status
                </th>
                <th className="p-4 text-left">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {inventory.map(
                (item) => (
                  <tr
                    key={item.id}
                    className="border-t"
                  >
                    <td className="p-4">
                      {
                        item.product
                      }
                    </td>

                    <td className="p-4">
                      {
                        item.category
                      }
                    </td>

                    <td className="p-4">
                      {item.stock}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${
                          getStatus(
                            item.stock
                          ) ===
                          "In Stock"
                            ? "bg-green-100 text-green-700"
                            : getStatus(
                                  item.stock
                                ) ===
                              "Low Stock"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {getStatus(
                          item.stock
                        )}
                      </span>
                    </td>

                    <td className="p-4 flex gap-3">
                      <button
                        onClick={() =>
                          increaseStock(
                            item.id
                          )
                        }
                        className="text-green-600 font-bold"
                      >
                        +
                      </button>

                      <button
                        onClick={() =>
                          decreaseStock(
                            item.id
                          )
                        }
                        className="text-yellow-600 font-bold"
                      >
                        -
                      </button>

                      <button
                        onClick={() =>
                          deleteItem(
                            item.id
                          )
                        }
                        className="text-red-600 font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}