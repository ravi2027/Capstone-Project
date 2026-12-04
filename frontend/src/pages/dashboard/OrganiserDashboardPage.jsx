import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, Download, X } from "lucide-react";
import { eventsApi, reportsApi } from "../../api/endpoints";
import { getApiErrorMessage } from "../../api/axiosClient";
import { formatShortDateTime } from "../../utils/dateUtils";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmModal from "../../components/ConfirmModal";

export default function OrganiserDashboardPage() {
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelTarget, setCancelTarget] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const [rosterEvent, setRosterEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [managed, report] = await Promise.all([
        eventsApi.getManaged(),
        reportsApi.getSummary(),
      ]);
      setEvents(managed);
      setSummary(report);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load organiser dashboard."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handlePublish = async (eventId) => {
    setError("");
    try {
      await eventsApi.publish(eventId);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to publish event."));
    }
  };

  const handleConfirmCancelEvent = async () => {
    if (!cancelTarget) return;
    setActionBusy(true);
    setError("");
    try {
      await eventsApi.cancel(cancelTarget.id);
      setCancelTarget(null);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to cancel event."));
    } finally {
      setActionBusy(false);
    }
  };

  const handleOpenRoster = async (ev) => {
    setRosterEvent(ev);
    setRosterLoading(true);
    setParticipants([]);
    try {
      const data = await eventsApi.getParticipants(ev.id);
      setParticipants(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load participants."));
      setRosterEvent(null);
    } finally {
      setRosterLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!rosterEvent || participants.length === 0) return;
    const headers = ["FullName", "Email", "TicketCode", "Status", "BookedAtUtc"];
    const rows = participants.map((p) => [
      `"${p.fullName.replace(/"/g, '""')}"`,
      `"${p.email}"`,
      p.ticketCode,
      p.status,
      p.bookedAtUtc,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `festora-event-${rosterEvent.id}-participants.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Loading Organiser Studio..." />;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Organiser Studio</h1>
          <p className="text-sm text-slate-600">
            Create, publish, and track seat capacity across your campus events.
          </p>
        </div>

        <Link
          to="/organiser/events/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-medium text-slate-500">Total Events</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{summary.totalEvents}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-medium text-slate-500">Published</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {summary.publishedEvents}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-medium text-slate-500">Confirmed Registrations</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">
              {summary.totalConfirmedBookings}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-medium text-slate-500">Seat Occupancy</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {summary.overallOccupancyPercentage}%
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-900">Managed Events</h2>
        </div>

        {events.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No events created yet. Click &ldquo;Create Event&rdquo; to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Start</th>
                  <th className="px-6 py-3">Seats</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{ev.title}</p>
                      <p className="text-xs text-slate-500">
                        {ev.category} · {ev.venue}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      {formatShortDateTime(ev.startDateTimeUtc)}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-700">
                      {ev.confirmedBookingsCount} / {ev.capacity}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={ev.status} />
                    </td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenRoster(ev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Users className="h-3.5 w-3.5" />
                        Roster
                      </button>

                      {ev.status !== "Cancelled" && (
                        <Link
                          to={`/organiser/events/${ev.id}/edit`}
                          className="inline-block px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </Link>
                      )}

                      {ev.status === "Draft" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(ev.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                        >
                          Publish
                        </button>
                      )}

                      {ev.status !== "Cancelled" && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(ev)}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Participant Roster Modal */}
      {rosterEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  Participant Roster — {rosterEvent.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {participants.filter((p) => p.status === "Confirmed").length} confirmed
                  registrations
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={participants.length === 0}
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setRosterEvent(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6">
              {rosterLoading ? (
                <LoadingSpinner label="Loading participant roster..." />
              ) : participants.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  No participants have registered for this event yet.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Ticket</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {participants.map((p) => (
                      <tr key={p.bookingId}>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">{p.fullName}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{p.email}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs">{p.ticketCode}</td>
                        <td className="py-2.5">
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Event?"
        message={`Mark "${cancelTarget?.title}" as Cancelled? Participants will no longer be able to book it.`}
        confirmLabel="Cancel Event"
        loading={actionBusy}
        onConfirm={handleConfirmCancelEvent}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
