import React, { useEffect, useState } from "react";
import { useStoreUser } from "./useStoreUser";
import { useStoreRole } from "../roles/useStoreRole";
import { useAuthStore } from "../auth/useStoreAuth";
import { AlertTriangle, Loader2, Pencil, Plus, Users as UsersIcon, Trash2, Lock, Eye, EyeOff } from "lucide-react";
import Modal from "../../components/Modal";

const User = () => {
  const { users, loading, error, getUsers, createUser, updateUser, deleteUser } = useStoreUser();
  const { roles, getRoles } = useStoreRole();
  const { isLoggedIn, user: currentUser } = useAuthStore();

  const [form, setForm] = useState({
    email: "",
    password: "",
    roleId: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isAdmin = currentUser?.role?.name === "Admin";

  useEffect(() => {
    if (isLoggedIn && isAdmin) {
      getUsers();
      getRoles();
    }
  }, [isLoggedIn, isAdmin]);

  const openAddModal = () => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menambah user");
      return;
    }
    setForm({ email: "", password: "", roleId: "" });
    setEditingId(null);
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk melakukan aksi ini");
      return;
    }

    try {
      const userData = {
        email: form.email,
        roleId: parseInt(form.roleId),
      };

      // Only include password if it's filled (for create or update with new password)
      if (form.password) {
        userData.password = form.password;
      }

      if (editingId) {
        await updateUser(editingId, userData);
      } else {
        // Password is required for create
        if (!form.password) {
          alert("Password harus diisi untuk user baru");
          return;
        }
        await createUser(userData);
      }

      setForm({ email: "", password: "", roleId: "" });
      setEditingId(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error:", error);
      alert(error.response?.data?.message || "Terjadi kesalahan");
    }
  };

  const handleEdit = (user) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk mengedit user");
      return;
    }
    setForm({
      email: user.email || "",
      password: "", // Don't show existing password
      roleId: user.roleId?.toString() || user.role?.id?.toString() || "",
    });
    setEditingId(user.id);
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleDelete = async (userId) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menghapus user");
      return;
    }

    // Prevent deleting own account
    if (userId === currentUser?.id) {
      alert("Anda tidak bisa menghapus akun Anda sendiri");
      return;
    }

    if (window.confirm("Apakah Anda yakin ingin menghapus user ini?")) {
      try {
        await deleteUser(userId);
      } catch (error) {
        console.error("Error:", error);
        alert(error.response?.data?.message || "Gagal menghapus user");
      }
    }
  };

  // Get role name from roleId
  const getRoleName = (roleId) => {
    const role = roles.find((r) => r.id === roleId);
    return role?.name || "Unknown";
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

  // If not admin, show access denied message
  if (!isAdmin) {
    return (
      <div className="p-6 max-w-6xl mx-auto space-y-6 mt-10">
        <div className="flex items-center gap-3 mb-4">
          <UsersIcon className="w-8 h-8 text-red-600" />
          <h1 className="text-3xl font-bold text-red-700 tracking-tight">Akses Ditolak</h1>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Lock className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-800 mb-2">Anda Tidak Memiliki Akses</h2>
          <p className="text-red-600">
            Halaman ini hanya dapat diakses oleh Admin. Anda login sebagai <strong>{currentUser?.role?.name}</strong>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 mt-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <UsersIcon className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-green-700 tracking-tight">Daftar Users</h1>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
          <Plus size={18} />
          Tambah User
        </button>
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit User" : "Tambah User"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="contoh@email.com"
              value={form.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password {editingId && "(kosongkan jika tidak ingin mengubah)"}</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder={editingId ? "••••••••" : "Masukkan password"}
                value={form.password}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required={!editingId}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select name="roleId" value={form.roleId} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" required>
              <option value="">Pilih Role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors" disabled={loading}>
            {loading ? "Memproses..." : editingId ? "Update User" : "Tambah User"}
          </button>
        </form>
      </Modal>

      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-green-600">
          <Loader2 className="animate-spin" />
          <span>Memuat data users...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-100 px-4 py-2 rounded mb-4">
          <AlertTriangle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl shadow border border-gray-200">
        <table className="w-full text-sm text-center">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="py-3">No</th>
              <th className="py-3">Email</th>
              <th className="py-3">Role</th>
              <th className="py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users && users.length > 0 ? (
              users.map((user, idx) => (
                <tr key={user.id} className="odd:bg-white even:bg-gray-50 border-b hover:bg-green-50 transition-colors">
                  <td className="py-3">{idx + 1}</td>
                  <td className="py-3 font-medium">
                    {user.email}
                    {user.id === currentUser?.id && <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">You</span>}
                  </td>
                  <td className="py-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        getRoleName(user.roleId) === "Admin" ? "bg-purple-100 text-purple-700" : getRoleName(user.roleId) === "Seller" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {getRoleName(user.roleId)}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEdit(user)} className="p-2 bg-yellow-400 text-white rounded-full hover:bg-yellow-500 transition-colors" title="Edit User">
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className={`p-2 rounded-full transition-colors ${user.id === currentUser?.id ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-red-500 text-white hover:bg-red-600"}`}
                        title={user.id === currentUser?.id ? "Tidak bisa hapus diri sendiri" : "Hapus User"}
                        disabled={user.id === currentUser?.id}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="py-8 text-gray-400 italic">
                  {loading ? "Memuat data..." : "Belum ada data user"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Card */}
      {users && users.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <UsersIcon className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Total Users</h3>
            </div>
            <p className="text-2xl font-bold text-blue-600">{users.length}</p>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-purple-900">Admin</h3>
            </div>
            <p className="text-2xl font-bold text-purple-600">{users.filter((u) => getRoleName(u.roleId) === "Admin").length}</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <UsersIcon className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Other Roles</h3>
            </div>
            <p className="text-2xl font-bold text-green-600">{users.filter((u) => getRoleName(u.roleId) !== "Admin").length}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default User;
