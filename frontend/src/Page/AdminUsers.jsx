import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Notification from "../Components/Notification";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  const showNotify = (message, type = "success") => {
    setNotification({ message, type });
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
        }
        throw new Error(data.error || data.message || "Failed to load user management data");
      }

      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      if (user.role !== 1) {
        navigate("/");
        return;
      }
    } catch (_) {
      navigate("/login");
      return;
    }

    fetchUsers();
  }, [navigate]);

  const handleToggleRole = async (userId, currentRole) => {
    const token = localStorage.getItem("token");
    const newRole = currentRole === 1 ? 0 : 1;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();

      if (res.ok) {
        showNotify(data.message || "User role updated successfully! 🎉");
        
        // Update local state
        setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
        
        // Update current user stored in localStorage if they promoted themselves (not demoting themselves since self-demotion is blocked)
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const loggedInUser = JSON.parse(storedUser);
          if (loggedInUser.id === userId) {
            loggedInUser.role = newRole;
            localStorage.setItem("user", JSON.stringify(loggedInUser));
            // Trigger event to notify Navbar
            window.dispatchEvent(new Event("userProfileUpdated"));
          }
        }
      } else {
        showNotify(data.error || "Failed to update role", "error");
      }
    } catch (err) {
      console.error(err);
      showNotify("Error communicating with server", "error");
    }
  };

  const totalUsers = users.length;
  const totalAdmins = users.filter((u) => u.role === 1).length;
  const totalTickets = users.reduce((sum, u) => sum + (u.ticketCount || 0), 0);

  return (
    <div className="bg-black min-h-screen text-white pt-24 px-6 md:px-12 pb-12">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <h2 className="text-3xl font-bold text-red-500">Admin Dashboard</h2>
        <Link to="/" className="text-gray-400 hover:text-white">Exit Admin</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8">
        <Link
          to="/admin/bookings"
          className="px-6 py-2.5 rounded-xl font-bold transition bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800"
        >
          🎟️ Bookings Ledger
        </Link>
        <Link
          to="/admin/users"
          className="px-6 py-2.5 rounded-xl font-bold transition bg-red-600 text-white shadow-lg shadow-red-600/30"
        >
          👤 User Management
        </Link>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-500 text-red-100 p-4 rounded mb-6">
          {error}
        </div>
      )}

      {!error && loading ? (
        <p className="text-gray-400">Loading user management directory...</p>
      ) : !error && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1">Total Users</p>
                <h3 className="text-3xl font-black text-white">{totalUsers}</h3>
              </div>
              <div className="text-4xl bg-blue-500/10 p-3 rounded-xl border border-blue-500/20 text-blue-400">👥</div>
            </div>
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1">Administrators</p>
                <h3 className="text-3xl font-black text-red-400">{totalAdmins}</h3>
              </div>
              <div className="text-4xl bg-red-500/10 p-3 rounded-xl border border-red-500/20 text-red-400">🛡️</div>
            </div>
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-1">Total Tickets Sold</p>
                <h3 className="text-3xl font-black text-green-400">{totalTickets}</h3>
              </div>
              <div className="text-4xl bg-green-500/10 p-3 rounded-xl border border-green-500/20 text-green-400">🎟️</div>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-800 shadow-2xl">
            <table className="w-full text-left text-sm text-gray-400 bg-gray-900/40 backdrop-blur">
              <thead className="text-xs text-gray-300 uppercase bg-gray-950 border-b border-gray-800">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4 text-center">Tickets Purchased</th>
                  <th className="px-6 py-4">Last Login Details</th>
                  <th className="px-6 py-4">Registered Date</th>
                  <th className="px-6 py-4">Role Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* User profile with image support */}
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                      {u.profileImage ? (
                        <img
                          src={u.profileImage}
                          alt={u.name}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white uppercase text-base border border-indigo-500/30">
                          {u.name.charAt(0)}
                        </div>
                      )}
                      <span className="font-bold">{u.name}</span>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4 font-mono text-gray-300 text-xs">
                      {u.email}
                    </td>

                    {/* Ticket count */}
                    <td className="px-6 py-4 text-center font-bold">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        u.ticketCount > 0 ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-gray-800 text-gray-500"
                      }`}>
                        {u.ticketCount || 0}
                      </span>
                    </td>

                    {/* Last login */}
                    <td className="px-6 py-4 text-xs">
                      {u.lastLogin ? (
                        <div className="space-y-0.5">
                          <p className="text-gray-300 font-semibold">
                            {new Date(u.lastLogin).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                          <p className="text-gray-500 font-mono">
                            {new Date(u.lastLogin).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-600 italic">Never logged in</span>
                      )}
                    </td>

                    {/* Registered Date */}
                    <td className="px-6 py-4 text-xs font-medium text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Role badge */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold tracking-wide uppercase ${
                        u.role === 1
                          ? "bg-red-500/10 text-red-400 border border-red-500/25"
                          : "bg-gray-800 text-gray-400"
                      }`}>
                        {u.role === 1 ? "Admin" : "User"}
                      </span>
                    </td>

                    {/* Promote / Demote */}
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleRole(u.id, u.role)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                          u.role === 1
                            ? "bg-gray-900 border-gray-800 text-gray-400 hover:text-red-400 hover:border-red-500/30"
                            : "bg-indigo-600/15 border-indigo-500/20 text-indigo-400 hover:bg-indigo-600 hover:text-white"
                        }`}
                      >
                        {u.role === 1 ? "🛡️ Demote to User" : "⚡ Promote to Admin"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminUsers;
