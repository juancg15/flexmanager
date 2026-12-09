/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This API manages store products and gym inventory.
 * It retrieves, creates, updates, and deletes products.
 * It validates product prices and stock quantities.
 * Administrative permissions are required to manage products.
 * Both Store and Inventory share the same database records.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

function validStock(stock: unknown) {
  return (
    typeof stock === "number" &&
    Number.isInteger(stock) &&
    stock >= 0 &&
    stock <= 2147483647
  );
}

function validPrice(price: unknown) {
  return (
    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&
    price <= 99999999.99
  );
}

// Retrieve products
export async function GET() {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// Add product
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json();

  const product_name =
    typeof body.product_name === "string"
      ? body.product_name.trim()
      : "";

  const category =
    typeof body.category === "string"
      ? body.category.trim()
      : "";

  const stock = body.stock;
  const price = body.price ?? 0;

  const emoji =
    typeof body.emoji === "string"
      ? body.emoji.trim() || "📦"
      : "📦";

  if (
    !product_name ||
    !category ||
    !validStock(stock) ||
    !validPrice(price)
  ) {
    return NextResponse.json(
      { error: "Invalid product information." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inventory")
    .insert({
      product_name,
      category,
      stock,
      price,
      emoji,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// Update product or stock
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json();
  const { id, change } = body;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Invalid product ID." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Inventory stock adjustment
  if (change !== undefined) {
    if (change !== 1 && change !== -1) {
      return NextResponse.json(
        { error: "Invalid stock adjustment." },
        { status: 400 }
      );
    }

    const { data: item, error: readError } =
      await supabase
        .from("inventory")
        .select("stock")
        .eq("id", id)
        .single();

    if (readError || !item) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    const newStock = item.stock + change;

    if (!validStock(newStock)) {
      return NextResponse.json(
        { error: "Invalid stock quantity." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("inventory")
      .update({
        stock: newStock,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("stock", item.stock)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Stock changed. Please try again." },
        { status: 409 }
      );
    }

    return NextResponse.json(data);
  }

  // Store product editing
  const product_name =
    typeof body.product_name === "string"
      ? body.product_name.trim()
      : "";

  const category =
    typeof body.category === "string"
      ? body.category.trim()
      : "";

  const { price, stock, original_updated_at } = body;

  const emoji =
    typeof body.emoji === "string"
      ? body.emoji.trim() || "📦"
      : "📦";

  if (
    !product_name ||
    !category ||
    !validPrice(price) ||
    !validStock(stock) ||
    typeof original_updated_at !== "string"
  ) {
    return NextResponse.json(
      { error: "Invalid product information." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("inventory")
    .update({
      product_name,
      category,
      price,
      stock,
      emoji,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("updated_at", original_updated_at)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Product changed or was deleted. Reload and try again." },
      { status: 409 }
    );
  }

  return NextResponse.json(data);
}

// Delete product
export async function DELETE(request: Request) {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Invalid product ID." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inventory")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Product deleted successfully.",
  });
}