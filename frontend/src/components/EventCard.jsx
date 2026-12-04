import { Link } from "react-router-dom";
import { Calendar, MapPin } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatEventDateRange } from "../utils/dateUtils";

export default function EventCard({ event }) {
  const pct = event.capacity > 0
    ? Math.min(100, Math.round((event.confirmedBookingsCount / event.capacity) * 100))
    : 0;

  const seatLabel =
    event.remainingSeats === 0
      ? "Full"
      : pct >= 80
      ? "Filling Fast"
      : "Open";

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
            {event.category}
          </span>
          <StatusBadge status={seatLabel} />
        </div>

        <h3 className="text-lg font-bold text-slate-900">{event.title}</h3>
        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{event.description}</p>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
            <span>{formatEventDateRange(event.startDateTimeUtc, event.endDateTimeUtc)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
            <span>{event.venue}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
            <span>
              {event.confirmedBookingsCount} / {event.capacity} registered
            </span>
            <span>{event.remainingSeats} seats left</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                event.remainingSeats === 0 ? "bg-rose-500" : "bg-indigo-600"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-500">By {event.organiserName}</span>
          <Link
            to={`/events/${event.id}`}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              event.remainingSeats === 0
                ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {event.remainingSeats === 0 ? "View Details" : "Register Now"}
          </Link>
        </div>
      </div>
    </article>
  );
}
