/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays gym products from the database.
 * Administrators can add, edit, and delete products.
 * Product information is managed through the inventory REST API.
 * Store and Inventory share the same product and stock records.
 * Success and error messages provide feedback to the user.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type Product = {
  id: number;
  product_name: string;
  price: number;
  stock: number;
  category: string;
  emoji: string;
  updated_at: string;
};

export default function StorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [emoji, setEmoji] = useState("📦");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve products
  async function loadProducts() {
    try {
      const response = await fetch("/api/inventory", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load products.");
      }

      setProducts(data);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load products."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function resetForm() {
    setName("");
    setPrice("");
    setStock("");
    setCategory("");
    setEmoji("📦");
    setEditingProduct(null);
    setShowForm(false);
  }

  function openAddForm() {
    resetForm();
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Populate form with existing product information
  function editProduct(product: Product) {
    setEditingProduct(product);
    setName(product.product_name);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategory(product.category);
    setEmoji(product.emoji || "📦");
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Add or update product
  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !name.trim() ||
      !category ||
      price.trim() === "" ||
      stock.trim() === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      setError("Please enter valid product information.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/inventory", {
        method: editingProduct ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingProduct?.id,
          original_updated_at: editingProduct?.updated_at,
          product_name: name.trim(),
          price: Number(price),
          stock: Number(stock),
          category,
          emoji: emoji.trim() || "📦",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          resetForm();
          await loadProducts();
        }

        throw new Error(data.error || "Unable to save product.");
      }

      const message = editingProduct
        ? "Product updated successfully."
        : "Product added successfully.";

      resetForm();

      const refreshed = await loadProducts();

      setSuccess(
        refreshed
          ? message
          : "Product saved. Refresh to reload the products."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete product
  async function deleteProduct(id: number) {
    if (
      !window.confirm(
        "Delete this product from both Store and Inventory?"
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await fetch(
        `/api/inventory?id=${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete product.");
      }

      resetForm();

      const refreshed = await loadProducts();

      setSuccess(
        refreshed
          ? "Product deleted successfully."
          : "Product deleted. Refresh to reload the products."
      );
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
              Store
            </h1>

            <p className="mt-2 text-gray-500">
              Supplements and gym products
            </p>
          </div>

          <button
            onClick={showForm ? resetForm : openAddForm}
            disabled={saving}
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50"
          >
            {showForm ? "Cancel" : "+ Add Product"}
          </button>
        </div>

        {/* Feedback messages */}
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

        {/* Add and edit form */}
        {showForm && (
          <form
            onSubmit={saveProduct}
            className="rounded-3xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-6 text-xl font-bold text-gray-900">
              {editingProduct ? "Edit Product" : "Add Product"}
            </h2>

            <div className="grid gap-4">

              <label className="font-medium text-gray-700">
                Product Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Product Name"
                required
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              />

              <label className="font-medium text-gray-700">
                Price ($)
              </label>

              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="59.99"
                type="number"
                min="0"
                step="0.01"
                required
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              />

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
                <option value="Protein">Protein</option>
                <option value="Supplement">Supplement</option>
                <option value="Accessories">Accessories</option>
                <option value="Merchandise">Merchandise</option>
              </select>

              <label className="font-medium text-gray-700">
                Product Emoji
              </label>

              <input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                placeholder="📦"
                disabled={saving}
                className="rounded-xl border border-gray-300 bg-white p-3 text-gray-900"
              />

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-green-600 hover:bg-green-700 p-3 font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingProduct
                  ? "Save Changes"
                  : "Save Product"}
              </button>
            </div>
          </form>
        )}

        {/* Product cards */}
        {loading ? (
          <p className="text-gray-500">
            Loading products...
          </p>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center text-gray-500 shadow-lg">
            No products available.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-3xl bg-white p-6 shadow-lg"
              >
                <div className="text-5xl">
                  {product.emoji && product.emoji !== "📦"
  ? product.emoji
  : product.category === "Protein"
  ? "🥤"
  : product.category === "Supplement"
  ? "⚡"
  : product.category === "Accessories"
  ? "🧤"
  : product.category === "Merchandise"
  ? "👕"
  : "📦"}
                </div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  {product.product_name}
                </h2>

                <p className="mt-1 text-gray-500">
                  {product.category}
                </p>

                <p className="mt-4 text-2xl font-bold text-violet-700">
                  ${Number(product.price).toFixed(2)}
                </p>

                <p className="mt-2 text-gray-600">
                  Stock: {product.stock}
                </p>

                <span
                  className={`mt-3 inline-block rounded-full px-3 py-1 text-sm ${
                    product.stock === 0
                      ? "bg-red-100 text-red-700"
                      : product.stock <= 10
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {product.stock === 0
                    ? "Out of Stock"
                    : product.stock <= 10
                    ? "Low Stock"
                    : "In Stock"}
                </span>

                <div className="mt-6 flex gap-4">
                  <button
                    onClick={() => editProduct(product)}
                    disabled={saving}
                    className="font-semibold text-blue-600 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteProduct(product.id)}
                    disabled={saving}
                    className="font-semibold text-red-600 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
} 