import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket } from "lucide-react";
import { bookingsApi } from "../../api/endpoints";
import { getApiErrorMessage } from "../../api/axiosClient";
import { formatEventDateRange, formatShortDateTime } from "../../utils/dateUtils";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmModal from "../../components/ConfirmModal";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await bookingsApi.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load your bookings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setError("");
    try {
      await bookingsApi.cancel(cancelTarget.id);
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not cancel booking."));
    } finally {
      setCancelling(false);
    }
  };

  const filtered = bookings.filter((b) => filter === "All" || b.status === filter);

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-600">
            Track your active tickets, past registrations, and cancellations.
          </p>
        </div>

        <div className="flex gap-2">
          {["All", "Confirmed", "Cancelled"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                filter === tab
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading booking history..." />
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Ticket className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-slate-600 font-medium">No bookings found in this view.</p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const canCancel =
              b.status === "Confirmed" && new Date(b.startDateTimeUtc) > new Date();
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge status={b.status} />
                    <span className="text-xs font-mono bg-slate-100 px-2.5 py-1 rounded text-slate-700">
                      {b.ticketCode}
                    </span>
                    <span className="text-xs text-indigo-600 font-semibold">{b.category}</span>
                  </div>

                  <Link
                    to={`/events/${b.eventId}`}
                    className="block text-lg font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {b.eventTitle}
                  </Link>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatEventDateRange(b.startDateTimeUtc, b.endDateTimeUtc)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {b.venue}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Booked on {formatShortDateTime(b.bookedAtUtc)}
                    {b.cancelledAtUtc
                      ? ` · Cancelled on ${formatShortDateTime(b.cancelledAtUtc)}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/events/${b.eventId}`}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Event Info
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="px-3.5 py-2 rounded-lg border border-rose-300 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Booking?"
        message={`Cancel your seat for "${cancelTarget?.eventTitle}" (${cancelTarget?.ticketCode})?`}
        confirmLabel="Yes, Cancel"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
