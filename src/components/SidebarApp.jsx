import React, { useEffect } from "react";
import { NavLink, replace, useNavigate } from "react-router-dom";
import { HomeIcon, LogOut, ArchiveIcon, HotelIcon, BedDoubleIcon, BookCheck, Building2Icon, UserCog2Icon } from "lucide-react";
import { useAuthStore } from "../features/auth/useStoreAuth";
const SidebarApp = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuthStore();

  const navItems = [
    {
      section: "Main",
      items: [
        { to: "/roles", label: "Roles", icon: Building2Icon },
        { to: "/user", label: "User", icon: UserCog2Icon },
        { to: "/products", label: "Products", icon: HotelIcon },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="fixed top-0 left-0 h-screen w-60 bg-[#0F172A] border-r border-gray-800 shadow-sm flex flex-col">
      {/* HEADER */}
      <div className="py-6 text-center border-b border-gray-700">
        <h1 className="text-2xl font-extrabold tracking-tight text-white">Dashboard</h1>
        <p className="text-white">
          Halo
          <br />
          {user.email}
          <br />({user.role.name})
        </p>
      </div>

      {/* NAV ITEMS */}
      <nav className="flex-1 px-0 py-6 overflow-y-auto">
        {navItems.map((section) => (
          <div key={section.section} className="mb-6">
            <div className="space-y-1">
              {section.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `flex w-full items-center gap-3 px-4 py-2 rounded transition-colors text-sm ${isActive ? "bg-blue-600 text-white shadow" : "text-gray-300 hover:bg-blue-500 hover:text-white"}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* LOGOUT - Pinned to bottom */}
      <div className="px-4 py-4 border-t border-gray-700 mt-auto">
        <div onClick={handleLogout} className="flex items-center gap-3 p-2 rounded-md cursor-pointer text-sm font-medium text-gray-300 hover:bg-red-600 hover:text-white transition-colors">
          <LogOut size={20} className="opacity-80" />
          <span>Logout</span>
        </div>
      </div>
    </aside>
  );
};

export default SidebarApp;
