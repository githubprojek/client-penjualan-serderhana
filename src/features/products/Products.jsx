import React from "react";
import { useEffect, useState } from "react";
import { useStoreProduct } from "../products/useStoreProduct.js";
import { useAuthStore } from "../auth/useStoreAuth";
import { Settings, Plus, Loader2, AlertTriangle, Pencil, Trash2, ShoppingCart, Package, DollarSign, Lock } from "lucide-react";
import Modal from "../../components/Modal";

const Products = () => {
  const { products, loading, error, getProducts, createProduct, updateProduct, deleteProduct, sellProduct } = useStoreProduct();
  const { isLoggedIn, user } = useAuthStore();

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sell Modal State
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sellQuantity, setSellQuantity] = useState("");

  // Check if current user is Admin
  const isAdmin = user?.role?.name === "Admin";
  const isSeller = user?.role?.name === "Seller";
  const isPelanggan = user?.role?.name === "Pelanggan";

  useEffect(() => {
    if (isLoggedIn) {
      getProducts();
    }
  }, [isLoggedIn]);

  const openAddModal = () => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menambah produk");
      return;
    }
    setForm({ name: "", price: "", stock: "" });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin && !isSeller) {
      alert("Anda tidak memiliki akses untuk melakukan aksi ini");
      return;
    }
    try {
      const productData = {
        name: form.name,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
      };

      if (editingId) {
        await updateProduct(editingId, productData);
      } else {
        await createProduct(productData);
      }

      setForm({ name: "", price: "", stock: "" });
      setEditingId(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleEdit = (product) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk mengedit produk");
      return;
    }
    setForm({
      name: product.name || "",
      price: product.price?.toString() || "",
      stock: product.stock?.toString() || "",
    });
    setEditingId(product.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (productId) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menghapus produk");
      return;
    }
    if (window.confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
      try {
        await deleteProduct(productId);
      } catch (error) {
        console.error("Error:", error);
      }
    }
  };

  // Sell Product Functions
  const openSellModal = (product) => {
    setSelectedProduct(product);
    setSellQuantity("");
    setIsSellModalOpen(true);
  };

  const handleSellSubmit = async (e) => {
    e.preventDefault();
    try {
      const quantity = parseInt(sellQuantity);

      if (quantity > selectedProduct.stock) {
        alert(`Stok tidak mencukupi! Stok tersedia: ${selectedProduct.stock}`);
        return;
      }

      await sellProduct(selectedProduct.id, quantity);

      setSellQuantity("");
      setSelectedProduct(null);
      setIsSellModalOpen(false);
      alert(`Berhasil menjual ${quantity} unit ${selectedProduct.name}`);
    } catch (error) {
      alert(error.response?.data?.message || "Gagal menjual produk");
    }
  };

  // Format currency to IDR
  const formatCurrency = (amount) => {
    const numAmount = Number(amount);
    if (isNaN(numAmount)) return "Rp 0";

    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "-";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "-";

      return date.toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      return "-";
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 mt-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Package className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-green-700 tracking-tight">Daftar Produk</h1>
          {!isAdmin && (
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full flex items-center gap-1">
              <Lock size={14} />
              Limited Access
            </span>
          )}
        </div>

        {isAdmin && (
          <button onClick={openAddModal} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
            <Plus size={18} />
            Tambah Produk
          </button>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Produk" : "Tambah Produk"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
            <input
              type="text"
              name="name"
              placeholder="Contoh: Detergen, Mie Instan"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
            <input
              type="number"
              name="price"
              placeholder="Contoh: 5000"
              value={form.price}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              min="0"
              step="100"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
            <input
              type="number"
              name="stock"
              placeholder="Contoh: 10"
              value={form.stock}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              min="0"
              required
            />
          </div>

          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors" disabled={loading}>
            {loading ? "Memproses..." : editingId ? "Update Produk" : "Tambah Produk"}
          </button>
        </form>
      </Modal>

      {/* Sell Modal */}
      <Modal isOpen={isSellModalOpen} onClose={() => setIsSellModalOpen(false)} title="Jual Produk">
        {selectedProduct && (
          <form onSubmit={handleSellSubmit} className="space-y-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Produk</p>
              <p className="font-semibold text-lg">{selectedProduct.name}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Harga</p>
              <p className="font-semibold text-lg text-green-600">{formatCurrency(selectedProduct.price)}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Stok Tersedia</p>
              <p className="font-semibold text-lg">{selectedProduct.stock} unit</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Terjual</label>
              <input
                type="number"
                value={sellQuantity}
                onChange={(e) => setSellQuantity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                min="1"
                max={selectedProduct.stock}
                placeholder="Masukkan jumlah"
                required
              />
            </div>

            {sellQuantity && (
              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                <p className="text-sm text-gray-600">Total Harga</p>
                <p className="font-bold text-xl text-green-700">{formatCurrency(selectedProduct.price * parseInt(sellQuantity))}</p>
              </div>
            )}

            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2" disabled={loading}>
              <DollarSign size={18} />
              {loading ? "Memproses..." : "Jual Produk"}
            </button>
          </form>
        )}
      </Modal>

      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-green-600">
          <Loader2 className="animate-spin" />
          <span>Memuat data produk...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-100 px-4 py-2 rounded mb-4">
          <AlertTriangle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Info Message for Non-Admin */}
      {!isAdmin && !loading && (
        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
          <Lock className="w-5 h-5" />
          <span className="text-sm">
            Anda login sebagai <strong>{user?.role?.name || user?.roleName || "User"}</strong>.
            {isAdmin ? " Anda memiliki akses penuh." : isSeller ? " Anda hanya dapat melihat dan menjual produk." : isPelanggan ? " Anda hanya bisa melihat, silahkan beri tahu admin atau seller untuk membeli barang." : ""}
          </span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl shadow border border-gray-200">
        <table className="w-full text-sm text-center">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="py-3">No</th>
              <th className="py-3">Nama Produk</th>
              <th className="py-3">Harga</th>
              <th className="py-3">Stok</th>
              <th className="py-3">Tanggal Dibuat</th>
              <th className="py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products && products.length > 0 ? (
              products.map((product, idx) => (
                <tr key={product.id} className="odd:bg-white even:bg-gray-50 border-b hover:bg-green-50 transition-colors">
                  <td className="py-3">{idx + 1}</td>
                  <td className="py-3 font-medium">{product.name || "-"}</td>
                  <td className="py-3 text-green-700 font-semibold">{formatCurrency(product.price)}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock === 0 || product.stock === null ? "bg-red-100 text-red-700" : product.stock < 5 ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.stock ?? 0} unit
                    </span>
                  </td>
                  <td className="py-3 text-gray-600">{formatDate(product.createdAt)}</td>
                  <td className="py-3">
                    <div className="flex justify-center gap-2">
                      {/* Render button jika Admin atau Seller */}
                      {(isSeller || isAdmin) && (
                        <button
                          onClick={() => openSellModal(product)}
                          className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                          title="Jual Produk"
                          disabled={product.stock === 0 || product.stock === null}
                        >
                          <ShoppingCart size={16} />
                        </button>
                      )}

                      {/* Edit & Delete buttons - only for Admin */}
                      {isAdmin && (
                        <>
                          <button onClick={() => handleEdit(product)} className="p-2 bg-yellow-400 text-white rounded-full hover:bg-yellow-500 transition-colors" title="Edit Produk">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => handleDelete(product.id)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors" title="Hapus Produk">
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-8 text-gray-400 italic">
                  {loading ? "Memuat data..." : "Belum ada data produk"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Card */}
      {products && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Total Produk</h3>
            </div>
            <p className="text-2xl font-bold text-blue-600">{products.length}</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Total Stok</h3>
            </div>
            <p className="text-2xl font-bold text-green-600">{products.reduce((sum, p) => sum + (p.stock || 0), 0)} unit</p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Stok Rendah</h3>
            </div>
            <p className="text-2xl font-bold text-purple-600">{products.filter((p) => (p.stock || 0) < 5 && (p.stock || 0) > 0).length}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
