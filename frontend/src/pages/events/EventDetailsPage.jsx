import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Calendar, MapPin, Users, ArrowLeft, TicketCheck } from "lucide-react";
import { bookingsApi, eventsApi } from "../../api/endpoints";
import { getApiErrorMessage } from "../../api/axiosClient";
import { useAuth } from "../../context/AuthContext";
import { formatEventDateRange } from "../../utils/dateUtils";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmModal from "../../components/ConfirmModal";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const ev = await eventsApi.getById(id);
      setEvent(ev);

      if (isAuthenticated) {
        const myBookings = await bookingsApi.getMyBookings();
        const found = myBookings.find(
          (b) => b.eventId === Number(id) && b.status === "Confirmed"
        );
        setActiveBooking(found || null);
      } else {
        setActiveBooking(null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load event details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated]);

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    setActionLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const booking = await bookingsApi.create(Number(id));
      setActiveBooking(booking);
      setSuccessMsg(`Registration confirmed! Ticket Code: ${booking.ticketCode}`);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not complete registration."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!activeBooking) return;
    setActionLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      await bookingsApi.cancel(activeBooking.id);
      setShowCancelModal(false);
      setActiveBooking(null);
      setSuccessMsg("Your booking has been cancelled and the seat was released.");
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not cancel booking."));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading event details..." />;

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-rose-700">
          {error || "Event not found."}
        </div>
        <Link to="/" className="inline-flex items-center gap-2 mt-4 text-sm text-indigo-600 font-semibold">
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>
      </div>
    );
  }

  const pct = event.capacity > 0
    ? Math.min(100, Math.round((event.confirmedBookingsCount / event.capacity) * 100))
    : 0;
  const hasStarted = new Date(event.startDateTimeUtc) <= new Date();

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-md">
            {event.category}
          </span>
          <StatusBadge status={event.status} />
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {event.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Organised by {event.organiserName}</p>
        </div>

        <p className="text-slate-700 leading-relaxed whitespace-pre-line">
          {event.description}
        </p>

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Calendar className="h-4 w-4 text-indigo-600" />
              Schedule
            </div>
            <p className="text-sm font-medium text-slate-900 mt-1.5">
              {formatEventDateRange(event.startDateTimeUtc, event.endDateTimeUtc)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <MapPin className="h-4 w-4 text-indigo-600" />
              Venue
            </div>
            <p className="text-sm font-medium text-slate-900 mt-1.5">{event.venue}</p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Users className="h-4 w-4 text-indigo-600" />
              Seat Availability
            </div>
            <p className="text-sm font-medium text-slate-900 mt-1.5">
              {event.remainingSeats} / {event.capacity} seats left
            </p>
          </div>
        </div>

        <div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                event.remainingSeats === 0 ? "bg-rose-500" : "bg-indigo-600"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
            {successMsg}
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          {activeBooking ? (
            <>
              <div className="flex items-center gap-2.5 text-emerald-700">
                <TicketCheck className="h-5 w-5" />
                <div>
                  <p className="text-sm font-bold">You are registered</p>
                  <p className="text-xs font-mono">Ticket: {activeBooking.ticketCode}</p>
                </div>
              </div>
              {!hasStarted && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="px-5 py-2.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-sm font-semibold transition"
                >
                  Cancel Registration
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={
                actionLoading ||
                event.status !== "Published" ||
                event.remainingSeats === 0 ||
                hasStarted
              }
              onClick={handleBook}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition disabled:bg-slate-200 disabled:text-slate-500"
            >
              {actionLoading
                ? "Reserving seat..."
                : event.status !== "Published"
                ? `Event ${event.status}`
                : hasStarted
                ? "Registration Closed"
                : event.remainingSeats === 0
                ? "Event Full"
                : isAuthenticated
                ? "Register Now"
                : "Sign In to Register"}
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancel Event Registration?"
        message="Your seat will be released immediately for other participants."
        confirmLabel="Yes, Cancel Booking"
        loading={actionLoading}
        onConfirm={handleCancelBooking}
        onCancel={() => setShowCancelModal(false)}
      />
    </div>
  );
}
