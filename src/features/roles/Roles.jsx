import React, { useEffect, useState } from "react";
import { useStoreRole } from "./useStoreRole";
import { useAuthStore } from "../auth/useStoreAuth";
import { AlertTriangle, Loader2, Pencil, Plus, Settings, Trash2, Lock, UsersIcon } from "lucide-react";
import Modal from "../../components/Modal";

const Roles = () => {
  const { roles, isLoading, error, getRoles, addRole, updateRole, deleteRole } = useStoreRole();
  const { isLoggedIn, user: currentUser } = useAuthStore();

  const [form, setForm] = useState({ name: "" });
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Check if current user is Admin
  const isAdmin = currentUser?.role?.name === "Admin";
  const isSeller = currentUser?.role?.name === "Seller";

  useEffect(() => {
    if (isLoggedIn) {
      getRoles();
    }
  }, [isLoggedIn, getRoles]);

  const openAddModal = () => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menambah role");
      return;
    }
    setForm({ name: "" });
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk melakukan aksi ini");
      return;
    }
    if (editingId) {
      await updateRole(editingId, form);
    } else {
      await addRole(form);
    }
    setForm({ name: "" });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleEdit = (role) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk mengedit role");
      return;
    }
    setForm({ name: role.name });
    setEditingId(role.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (roleId) => {
    if (!isAdmin) {
      alert("Anda tidak memiliki akses untuk menghapus role");
      return;
    }
    if (window.confirm("Apakah Anda yakin ingin menghapus role ini?")) {
      await deleteRole(roleId);
    }
  };

  if (!isAdmin && !isSeller) {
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
          <Settings className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-green-700 tracking-tight">Daftar Roles</h1>
          {!isAdmin && (
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full flex items-center gap-1">
              <Lock size={14} />
              Read Only
            </span>
          )}
        </div>

        {isAdmin && (
          <button onClick={openAddModal} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
            <Plus size={18} />
            Tambah Role
          </button>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Role" : "Tambah Role"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Role</label>
            <input
              type="text"
              name="name"
              placeholder="Contoh: Admin, User, Seller"
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors" disabled={isLoading}>
            {isLoading ? "Memproses..." : editingId ? "Update Role" : "Tambah Role"}
          </button>
        </form>
      </Modal>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center gap-2 text-green-600">
          <Loader2 className="animate-spin" />
          <span>Memuat data roles...</span>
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
      {!isAdmin && !isLoading && (
        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-3 rounded-lg border border-blue-200">
          <Lock className="w-5 h-5" />
          <span className="text-sm">
            Anda login sebagai <strong>{currentUser?.role?.name || user?.roleName || "User"}</strong>. Hanya Admin yang dapat menambah, mengedit, atau menghapus role.
          </span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl shadow border border-gray-200">
        <table className="w-full text-sm text-center">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="py-3">No</th>
              <th className="py-3">Nama Role</th>
              {isAdmin && <th className="py-3">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {roles.length > 0 ? (
              roles.map((item, idx) => (
                <tr key={item.id} className="odd:bg-white even:bg-gray-50 border-b hover:bg-green-50 transition-colors">
                  <td className="py-3">{idx + 1}</td>
                  <td className="py-3">{item.name}</td>
                  {isAdmin && (
                    <td className="py-3">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleEdit(item)} className="p-2 bg-yellow-400 text-white rounded-full hover:bg-yellow-500 transition-colors" title="Edit Role">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors" title="Hapus Role">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={isAdmin ? "3" : "2"} className="py-8 text-gray-400 italic">
                  Belum ada data role
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Roles;
