
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { GET_products } from "@/app/api/products/route";
import { PATCH_products } from "@/app/api/products/route";
import { POST_products } from "@/app/api/products/route";
import { DELETE_products } from "@/app/api/products/route";
import { json } from "stream/consumers";

type Product = {
  _id: string;
  name?: string;
  product_name?: string;
  title?: string;
  brand?: string;
  category?: string;
  product_type?: string;
  price?: number;
  product_description?: string;
  image_url?: string;
};

type ProductForm = {
  product_name: string;
  product_type: string;
  price: string;
  product_description: string;
  image_url: string;
};

const initialForm: ProductForm = {
  product_name: "",
  product_type: "",
  price: "",
  product_description: "",
  image_url: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function DashboardPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  const [formMessage, setFormMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Authentication headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      router.replace("/");
      return null;
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Handle unauthorized requests
  const handleUnauthorized = () => {
    localStorage.removeItem("authToken");
    router.replace("/");
  };

  // Extract products from different API response formats
  const extractProducts = (data: unknown): Product[] | null => {
    if (Array.isArray(data)) {
      return data as Product[];
    }

    if (!data || typeof data !== "object") {
      return null;
    }

    const responseData = data as Record<string, unknown>;

    const possibleKeys = [
      "products",
      "data",
      "result",
      "results",
      "items",
    ];

    for (const key of possibleKeys) {
      if (responseData[key] !== undefined) {
        const result = extractProducts(responseData[key]);

        if (result !== null) {
          return result;
        }
      }
    }

    return null;
  };

  // Get all products
  const getProducts = useCallback(async (): Promise<Product[] | null> => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("authToken");

      if (!token) {
        router.replace("/");
        return null;
      }

      const response = await GET_products();

      console.log("Products API Response:", JSON.stringify(response));
      const data = response?.data;

      const productList = extractProducts(data);

      console.log("Extracted Product List:", productList);

      if (productList === null) {
        setProducts([]);
        setError("Unable to read products from API response.");
        return null;
      }

      setProducts(productList);

      return productList;
    } catch (error) {
      console.error("Get Products Error:", error);

      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401
      ) {
        handleUnauthorized();
        return null;
      }

      setError("Unable to load products");
      return null;
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Check login and load products
  // Check login and load products
  useEffect(() => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      router.replace("/");
      return;
    }

    getProducts();
  }, [getProducts]);

  // Search and filter products
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return (
      product._id?.toLowerCase().includes(search) ||
      product.name?.toLowerCase().includes(search) ||
      product.product_name?.toLowerCase().includes(search) ||
      product.title?.toLowerCase().includes(search) ||
      product.brand?.toLowerCase().includes(search) ||
      product.category?.toLowerCase().includes(search) ||
      product.product_type?.toLowerCase().includes(search) ||
      String(product.price ?? "").includes(search)
    );
  });

  // Total categories
  const totalCategories = [
    ...new Set(
      products
        .map((product) => product.category || product.product_type)
        .filter(Boolean)
    ),
  ].length;

  // Handle form changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormMessage("");
    setMessageType("");
  };

  // Add product
  const handleAddProduct = () => {
    setEditingProductId(null);
    setForm(initialForm);
    setFormMessage("");
    setMessageType("");
    setShowCreateForm(true);
  };

  // Edit product
  const handleEditProduct = (product: Product) => {
    setEditingProductId(product._id);

    setForm({
      product_name:
        product.product_name || product.name || product.title || "",
      product_type: product.product_type || product.category || "",
      price:
        product.price !== undefined && product.price !== null
          ? String(product.price)
          : "",
      product_description: product.product_description || "",
      image_url: product.image_url || "",
    });

    setFormMessage("");
    setMessageType("");
    setShowCreateForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Create product
  const handleCreateProduct = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormMessage("");
      setMessageType("");

      const headers = getAuthHeaders();

      if (!headers) return;

      const payload = {
        ...form,
        price: Number(form.price),
      };

      const response = await POST_products(payload, headers);

      console.log("Produt Created:", JSON.stringify(response));
      const data = response?.data;
      // Refresh products after creation
      const updatedProducts = await getProducts();

      setForm(initialForm);

      if (updatedProducts !== null) {
        setFormMessage("Product created successfully!");
        setMessageType("success");
      } else {
        setFormMessage(
          "Product created, but the product list could not be refreshed. Please refresh the page."
        );
        setMessageType("error");
      }
    } catch (error) {
      console.error("Create Product Error:", error);

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          handleUnauthorized();
          return;
        }

        setFormMessage(
          error.response?.data?.details?.error ||
          error.response?.data?.message ||
          "Unable to create product"
        );
      } else {
        setFormMessage("Something went wrong");
      }

      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Update product
  const handleUpdateProduct = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!editingProductId) return;

    try {
      setSaving(true);
      setFormMessage("");
      setMessageType("");

      const headers = getAuthHeaders();

      if (!headers) return;

      const payload = {
        ...form,
        price: Number(form.price),
      };

      const response = await PATCH_products(editingProductId, payload, headers);

      console.log("product Updated:", JSON.stringify(response));
      const data = response?.data;

      const updatedProducts = await getProducts();

      setEditingProductId(null);
      setForm(initialForm);

      if (updatedProducts !== null) {
        setFormMessage("Product updated successfully!");
        setMessageType("success");
      } else {
        setFormMessage(
          "Product updated, but the product list could not be refreshed."
        );
        setMessageType("error");
      }
    } catch (error) {
      console.error("Update Product Error:", error);

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          handleUnauthorized();
          return;
        }

        setFormMessage(
          error.response?.data?.details?.error ||
          error.response?.data?.message ||
          "Unable to update product"
        );
      } else {
        setFormMessage("Something went wrong");
      }

      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (id: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const headers = getAuthHeaders();

      if (!headers) return;

      setDeletingProductId(id);
      const response = await DELETE_products(id, headers);
      console.log(response.data);
      setProducts((previousProducts) =>
        previousProducts.filter((product) => product._id !== id)
      );

      setSelectedProduct((previous) =>
        previous?._id === id ? null : previous
      );

      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Delete Product Error:", error);

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          handleUnauthorized();
          return;
        }

        alert(
          error.response?.data?.details?.error ||
          error.response?.data?.message ||
          "Unable to delete product"
        );
      } else {
        alert("Something went wrong while deleting the product.");
      }
    } finally {
      setDeletingProductId(null);
    }
  };

  // Cancel form
  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingProductId(null);
    setForm(initialForm);
    setFormMessage("");
    setMessageType("");
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    router.replace("/");
  };

  // Open product details
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  // Close product details
  const handleCloseDetails = () => {
    setSelectedProduct(null);
  };

  // Product detail field
  const DetailItem = ({
    label,
    value,
  }: {
    label: string;
    value?: string | number;
  }) => (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-slate-800">
        {value !== undefined && value !== null && value !== ""
          ? String(value)
          : "Not available"}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Product Management
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-red-500 px-5 py-2 text-white hover:bg-red-600"
        >
          Logout
        </button>
      </header>

      <main className="p-8">
        {/* Dashboard Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Welcome to Product Dashboard
            </h2>

            <p className="mt-2 text-slate-500">
              Manage and monitor all your products from one place.
            </p>
          </div>

          <button
            onClick={handleAddProduct}
            className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            + Add Product
          </button>
        </div>

        {/* Create / Update Form */}
        {showCreateForm && (
          <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              {editingProductId ? "Update Product" : "Create New Product"}
            </h2>

            <form
              onSubmit={
                editingProductId ? handleUpdateProduct : handleCreateProduct
              }
              className="grid gap-5 md:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="product_name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Product Name
                </label>

                <input
                  id="product_name"
                  type="text"
                  name="product_name"
                  value={form.product_name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="product_type"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Product Type
                </label>

                <input
                  id="product_type"
                  type="text"
                  name="product_type"
                  value={form.product_type}
                  onChange={handleChange}
                  placeholder="Enter product type"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Price
                </label>

                <input
                  id="price"
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="image_url"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Image URL
                </label>

                <input
                  id="image_url"
                  type="url"
                  name="image_url"
                  value={form.image_url}
                  onChange={handleChange}
                  placeholder="Enter image URL"
                  required
                  className={inputClass}
                />

                {form.image_url && (
                  <div className="mt-3">
                    <p className="mb-2 text-sm text-slate-500">
                      Image Preview
                    </p>

                    <img
                      src={form.image_url}
                      alt="Product preview"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      onLoad={(e) => {
                        e.currentTarget.style.display = "block";
                      }}
                      className="h-32 w-32 rounded-lg border border-gray-200 object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="product_description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Product Description
                </label>

                <textarea
                  id="product_description"
                  name="product_description"
                  value={form.product_description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows={4}
                  required
                  className={inputClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProductId
                      ? "Update Product"
                      : "Save Product"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-slate-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                {formMessage && (
                  <p
                    role="status"
                    className={`text-sm font-semibold ${messageType === "success"
                      ? "text-green-600"
                      : "text-red-600"
                      }`}
                  >
                    {formMessage}
                  </p>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Products</p>

            <h3 className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "Loading..." : error ? "Error" : products.length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Categories</p>

            <h3 className="mt-3 text-3xl font-bold text-slate-900">
              {loading ? "Loading..." : error ? "Error" : totalCategories}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">API Status</p>

            <h3
              className={`mt-3 text-xl font-bold ${loading
                ? "text-amber-600"
                : error
                  ? "text-rose-600"
                  : "text-emerald-600"
                }`}
            >
              {loading
                ? "Connecting..."
                : error
                  ? "Connection Failed"
                  : "Connected"}
            </h3>
          </div>
        </div>

        {/* Product Inventory */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Product Inventory
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage all product records
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
              {filteredProducts.length} of {products.length} Products
            </span>
          </div>

          {/* Search Box */}
          <div className="border-b border-gray-100 p-6">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
                🔍
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by product name, brand, category, type or price..."
                className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-12 pr-12 text-gray-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-gray-400 hover:text-gray-700"
                >
                  ×
                </button>
              )}
            </div>

            {searchTerm && (
              <p className="mt-2 text-sm text-slate-500">
                Showing {filteredProducts.length} matching products for "{searchTerm}"
              </p>
            )}
          </div>

          {loading ? (
            <p className="p-6 text-slate-500">Loading products...</p>
          ) : error ? (
            <p className="p-6 text-rose-600">{error}</p>
          ) : products.length === 0 ? (
            <p className="p-6 text-slate-500">No products found.</p>
          ) : filteredProducts.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-lg font-semibold text-slate-700">
                No matching products found
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Try searching with another product name or category.
              </p>

              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4 font-semibold">Product ID</th>
                    <th className="px-6 py-4 font-semibold">Product Name</th>
                    <th className="px-6 py-4 font-semibold">Image</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product, index) => (
                    <tr
                      key={product._id || index}
                      onClick={() => handleViewProduct(product)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleViewProduct(product);
                        }
                      }}
                      title="Click to view product details"
                      className="cursor-pointer transition-colors hover:bg-indigo-50/70 focus:bg-indigo-50"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="rounded-md bg-gray-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
                          {product._id || "N/A"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-semibold text-slate-800 transition-colors hover:text-indigo-600">
                          {product.name ||
                            product.product_name ||
                            product.title ||
                            "Unnamed Product"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        {product.image_url ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(product.image_url!);
                            }}
                            title="Click to view image"
                            className="group relative block"
                          >
                            <img
                              src={product.image_url}
                              alt={
                                product.product_name ||
                                product.name ||
                                "Product"
                              }
                              loading="lazy"
                              className="h-14 w-14 rounded-lg border border-gray-200 object-cover transition duration-200 group-hover:scale-110 group-hover:shadow-lg"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />

                            <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/0 text-xs text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                              View
                            </span>
                          </button>
                        ) : (
                          <span className="text-sm text-slate-400">
                            No Image
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="text-sm font-semibold text-slate-700">
                          {product.price !== undefined &&
                            product.price !== null
                            ? `₹${product.price}`
                            : "N/A"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          {product.category ||
                            product.product_type ||
                            "Uncategorized"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditProduct(product);
                            }}
                            className="rounded-md bg-blue-600 px-3 py-1 text-white transition hover:bg-blue-700"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProduct(product._id);
                            }}
                            disabled={deletingProductId === product._id}
                            className="rounded-md bg-red-600 px-3 py-1 text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingProductId === product._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Product Details Popup */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={handleCloseDetails}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Product Information
                </p>

                <h2
                  id="product-details-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  Product Details
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close product details"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-600 hover:bg-gray-200"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-100 bg-gray-50 p-4">
                  {selectedProduct.image_url ? (
                    <img
                      src={selectedProduct.image_url}
                      alt={
                        selectedProduct.product_name ||
                        selectedProduct.name ||
                        selectedProduct.title ||
                        "Product"
                      }
                      className="max-h-64 w-full rounded-lg object-contain"
                    />
                  ) : (
                    <p className="text-sm text-gray-400">
                      No product image available
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-center">
                  <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    Product
                  </span>

                  <h3 className="mt-4 text-2xl font-bold text-slate-900">
                    {selectedProduct.name ||
                      selectedProduct.product_name ||
                      selectedProduct.title ||
                      "Unnamed Product"}
                  </h3>

                  <p className="mt-4 text-3xl font-bold text-indigo-600">
                    {selectedProduct.price !== undefined &&
                      selectedProduct.price !== null
                      ? `₹${selectedProduct.price}`
                      : "Price not available"}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    Product ID: {selectedProduct._id}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="mb-4 text-lg font-bold text-slate-900">
                  Product Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="Product ID"
                    value={selectedProduct._id}
                  />

                  <DetailItem
                    label="Product Name"
                    value={
                      selectedProduct.product_name ||
                      selectedProduct.name ||
                      selectedProduct.title
                    }
                  />

                  <DetailItem
                    label="Brand"
                    value={selectedProduct.brand}
                  />

                  <DetailItem
                    label="Category"
                    value={selectedProduct.category}
                  />

                  <DetailItem
                    label="Product Type"
                    value={selectedProduct.product_type}
                  />

                  <DetailItem
                    label="Price"
                    value={
                      selectedProduct.price !== undefined &&
                        selectedProduct.price !== null
                        ? `₹${selectedProduct.price}`
                        : undefined
                    }
                  />
                </div>
              </div>

              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-slate-900">
                  Product Description
                </h3>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedProduct.product_description ||
                      "No description available."}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const product = selectedProduct;
                    setSelectedProduct(null);
                    handleEditProduct(product);
                  }}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
                >
                  Edit Product
                </button>

                <button
                  type="button"
                  onClick={handleCloseDetails}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-slate-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Image Popup */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative flex max-h-[90vh] max-w-[90vw] items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
              className="absolute -right-3 -top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl font-bold text-black shadow-lg hover:bg-gray-200"
            >
              ×
            </button>

            <img
              src={selectedImage}
              alt="Full product preview"
              className="max-h-[85vh] max-w-[90vw] rounded-xl bg-white object-contain p-2 shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
