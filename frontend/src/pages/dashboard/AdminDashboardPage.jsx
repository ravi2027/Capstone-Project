import { useEffect, useState } from "react";
import { reportsApi, usersApi } from "../../api/endpoints";
import { getApiErrorMessage } from "../../api/axiosClient";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";

const ROLES = ["Participant", "EventOrganiser", "SuperAdmin"];

export default function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyUserId, setBusyUserId] = useState(null);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const [reportData, userList] = await Promise.all([
        reportsApi.getSummary(),
        usersApi.getAll(),
      ]);
      setSummary(reportData);
      setUsers(userList);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load admin dashboard."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setBusyUserId(userId);
    setError("");
    try {
      await usersApi.updateRole(userId, newRole);
      await loadAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update user role."));
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleStatus = async (u) => {
    setBusyUserId(u.id);
    setError("");
    try {
      await usersApi.updateStatus(u.id, !u.isActive);
      await loadAdminData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update user status."));
    } finally {
      setBusyUserId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Admin & Reports..." />;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Super Admin Dashboard &amp; Reports
        </h1>
        <p className="text-sm text-slate-600">
          System-wide event occupancy analytics and role-based user access control.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {summary && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Active Users</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {summary.totalActiveUsers ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Published / Total Events</p>
              <p className="text-2xl font-bold text-indigo-600 mt-1">
                {summary.publishedEvents} / {summary.totalEvents}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Confirmed / Cancelled</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {summary.totalConfirmedBookings}{" "}
                <span className="text-sm text-slate-400 font-normal">
                  / {summary.totalCancelledBookings}
                </span>
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <p className="text-xs font-medium text-slate-500">Overall Seat Fill Rate</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {summary.overallOccupancyPercentage}%
              </p>
            </div>
          </div>

          {/* Occupancy Breakdown Report */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="font-bold text-slate-900">Event Capacity &amp; Occupancy Report</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3">Event</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Confirmed</th>
                    <th className="px-6 py-3">Cancelled</th>
                    <th className="px-6 py-3">Capacity</th>
                    <th className="px-6 py-3">Occupancy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.eventsBreakdown.map((item) => (
                    <tr key={item.eventId}>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-3.5 font-medium">{item.confirmedBookings}</td>
                      <td className="px-6 py-3.5 text-slate-500">{item.cancelledBookings}</td>
                      <td className="px-6 py-3.5">{item.capacity}</td>
                      <td className="px-6 py-3.5 font-semibold text-indigo-600">
                        {item.occupancyPercentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* User Role Management */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-900">User &amp; Role Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Account Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <select
                        disabled={isSelf || busyUserId === u.id}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white disabled:opacity-50"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={u.isActive ? "Active" : "Inactive"} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isSelf || busyUserId === u.id}
                        onClick={() => handleToggleStatus(u)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
