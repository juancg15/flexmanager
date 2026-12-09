/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page allows administrators to manage gym inventory.
 * It retrieves inventory records through the REST API.
 * Users can add products, adjust stock quantities, and delete items.
 * Inventory statistics are calculated from database records.
 * The page displays loading, success, and error messages.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type InventoryItem = {
  id: number;
  product_name: string;
  category: string;
  stock: number;
  updated_at: string;
};

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [product, setProduct] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve inventory from the database
  async function loadInventory() {
    try {
      const response = await fetch("/api/inventory", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load inventory.");
      }

      setInventory(data);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load inventory."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInventory();
  }, []);

  function getStatus(stock: number) {
    if (stock === 0) return "Out of Stock";
    if (stock <= 10) return "Low Stock";
    return "In Stock";
  }

  // Add a product
  async function addItem(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !product.trim() ||
      !category ||
      stock.trim() === "" ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      setError("Please enter valid product information.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_name: product.trim(),
          category,
          stock: Number(stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add product.");
      }

      setProduct("");
      setCategory("");
      setStock("");
      setShowForm(false);

      await loadInventory();
      setSuccess("Product added successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add product."
      );
    } finally {
      setSaving(false);
    }
  }

  // Increase or decrease stock
  async function updateStock(id: number, change: number) {
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await fetch("/api/inventory", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          change,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          await loadInventory();
        }

        throw new Error(data.error || "Unable to update stock.");
      }

      await loadInventory();
      setSuccess("Stock updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update stock."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete a product
  async function deleteItem(id: number) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await fetch(`/api/inventory?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete product.");
      }

      await loadInventory();
      setSuccess("Product deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 text-gray-900">

        {/* Page heading */}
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
            onClick={() => setShowForm(!showForm)}
            disabled={saving}
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold cursor-pointer hover:opacity-90 transition disabled:opacity-50"
          >
            {showForm ? "Cancel" : "+ Add Item"}
          </button>
        </div>

        {/* Messages */}
        {success && (
          <div className="rounded-xl bg-green-100 p-4 text-green-700">
            {success}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Add product form */}
        {showForm && (
          <form
            onSubmit={addItem}
            className="rounded-3xl bg-white p-6 shadow-lg"
          >
            <div className="grid gap-4">
              <label className="font-medium text-gray-700">
                Product Name
              </label>

              <input
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="Product Name"
                required
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              />

              <label className="font-medium text-gray-700">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              >
                <option value="">Select Category</option>
                <option>Protein</option>
                <option>Supplement</option>
                <option>Accessories</option>
                <option>Merchandise</option>
              </select>

              <label className="font-medium text-gray-700">
                Stock Quantity
              </label>

              <input
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="Stock Quantity"
                type="number"
                min="0"
                step="1"
                required
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              />

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-green-600 hover:bg-green-700 p-3 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Item"}
              </button>
            </div>
          </form>
        )}

        {/* Inventory statistics */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Total Products</p>

            <h2 className="mt-2 text-4xl font-bold text-gray-900">
              {inventory.length}
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Low Stock</p>

            <h2 className="mt-2 text-4xl font-bold text-yellow-600">
              {
                inventory.filter(
                  (item) => item.stock > 0 && item.stock <= 10
                ).length
              }
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Out of Stock</p>

            <h2 className="mt-2 text-4xl font-bold text-red-600">
              {
                inventory.filter(
                  (item) => item.stock === 0
                ).length
              }
            </h2>
          </div>

        </div>

        {/* Inventory table */}
        <div className="overflow-x-auto rounded-3xl bg-white shadow-lg">

          {loading ? (
            <p className="p-6 text-gray-500">
              Loading inventory...
            </p>
          ) : (
            <table className="w-full text-gray-900">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-4 text-left">Product</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Stock</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Last Updated</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {inventory.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-gray-500"
                    >
                      No inventory products to display.
                    </td>
                  </tr>
                ) : (
                  inventory.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-4 font-medium">
                        {item.product_name}
                      </td>

                      <td className="p-4">
                        {item.category}
                      </td>

                      <td className="p-4">
                        {item.stock}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-sm ${
                            item.stock === 0
                              ? "bg-red-100 text-red-700"
                              : item.stock <= 10
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {getStatus(item.stock)}
                        </span>
                      </td>

                      <td className="p-4 text-gray-500">
                        {item.updated_at
                          ? new Date(item.updated_at).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="p-4">
                        <div className="flex gap-3">

                          <button
                            onClick={() => updateStock(item.id, 1)}
                            disabled={saving}
                            className="rounded-lg bg-green-100 px-3 py-1 text-green-700 font-bold cursor-pointer hover:bg-green-200 disabled:opacity-50"
                          >
                            +
                          </button>

                          <button
                            onClick={() => updateStock(item.id, -1)}
                            disabled={saving || item.stock === 0}
                            className="rounded-lg bg-yellow-100 px-3 py-1 text-yellow-700 font-bold cursor-pointer hover:bg-yellow-200 disabled:opacity-50"
                          >
                            -
                          </button>

                          <button
                            onClick={() => deleteItem(item.id)}
                            disabled={saving}
                            className="rounded-lg bg-red-100 px-3 py-1 text-red-700 font-semibold cursor-pointer hover:bg-red-200 disabled:opacity-50"
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
}