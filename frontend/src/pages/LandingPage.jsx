import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  Ticket,
  BarChart3,
  Search,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { eventsApi } from "../api/endpoints";
import { getApiErrorMessage } from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import EventCard from "../components/EventCard";
import LoadingSpinner from "../components/LoadingSpinner";

const CATEGORIES = ["All", "Technical", "Cultural", "Workshop", "Seminar", "Sports"];

const FEATURES = [
  {
    icon: Ticket,
    title: "Zero Duplicate Registrations",
    description:
      "Database-enforced unique active bookings ensure every participant holds at most one valid seat per event.",
  },
  {
    icon: Users,
    title: "Real-Time Seat & Capacity Control",
    description:
      "Transactional seat checks prevent overbooking even when multiple students register simultaneously.",
  },
  {
    icon: ShieldCheck,
    title: "Secure JWT & 3-Role Access",
    description:
      "Dedicated permissions for Super Admins, Event Organisers, and Participants—replacing ad-hoc Teams threads.",
  },
  {
    icon: BarChart3,
    title: "Instant Attendance & Reports",
    description:
      "Track live seat occupancy, booking history, cancellations, and export participant rosters without Excel.",
  },
];

const ROLES = [
  {
    role: "Participant",
    badge: "Students & Attendees",
    points: [
      "Browse published campus events & live seat counts",
      "One-click registration with unique ticket code",
      "View booking history & cancel seats before start",
    ],
  },
  {
    role: "Event Organiser",
    badge: "Coordinators & Clubs",
    points: [
      "Create, edit, publish, or cancel assigned events",
      "Enforce venue capacity & export participant rosters",
      "Monitor event-level registration and fill-rate KPIs",
    ],
  },
  {
    role: "Super Admin",
    badge: "XYZ Events Pvt Ltd",
    points: [
      "Manage user accounts & assign Event Organiser roles",
      "Full oversight across all campus events and bookings",
      "System-wide occupancy & participation analytics",
    ],
  },
];

export default function LandingPage() {
  const { isAuthenticated, isOrganiser } = useAuth();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const data = await eventsApi.getPublished({
          search: search.trim() || undefined,
          category: category !== "All" ? category : undefined,
          upcomingOnly: true,
        });
        if (active) setEvents(data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, "Failed to load upcoming events."));
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category]);

  const totalConfirmed = events.reduce((sum, ev) => sum + ev.confirmedBookingsCount, 0);

  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Campus Event Management · Powered by XYZ Events Pvt Ltd
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Campus Events,{" "}
              <span className="text-indigo-300">Effortlessly Managed.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Replace manual Excel sheets, scattered emails, and Teams threads.
              Festora delivers real-time capacity control, duplicate-free
              registrations, JWT role security, and live organiser reports.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#events"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold shadow-lg transition"
              >
                Browse Events
                <ArrowRight className="h-4 w-4" />
              </a>

              {!isAuthenticated ? (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition"
                >
                  Create Participant Account
                </Link>
              ) : isOrganiser ? (
                <Link
                  to="/organiser"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition"
                >
                  Go to Organiser Studio
                </Link>
              ) : (
                <Link
                  to="/my-bookings"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition"
                >
                  View My Bookings
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-indigo-200">
                  Live Campus Snapshot
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Capacity Guard Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-900/50 p-4 border border-white/10">
                  <p className="text-xs text-slate-400">Published Events</p>
                  <p className="text-2xl font-bold mt-1">{events.length}</p>
                </div>
                <div className="rounded-xl bg-slate-900/50 p-4 border border-white/10">
                  <p className="text-xs text-slate-400">Active Bookings</p>
                  <p className="text-2xl font-bold mt-1">{totalConfirmed}</p>
                </div>
                <div className="rounded-xl bg-slate-900/50 p-4 border border-white/10">
                  <p className="text-xs text-slate-400">Duplicate Errors</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">0</p>
                </div>
                <div className="rounded-xl bg-slate-900/50 p-4 border border-white/10">
                  <p className="text-xs text-slate-400">Role Access</p>
                  <p className="text-2xl font-bold mt-1">3 Tiers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section id="events" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Upcoming Campus Events
            </h2>
            <p className="text-slate-600 mt-1">
              Discover published events and reserve your seat before capacity fills.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events or venues..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                category === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading campus events..." />
        ) : error ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-rose-700 text-sm">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-14 rounded-2xl bg-white border border-slate-200">
            <p className="text-slate-600 font-medium">
              No published upcoming events match your search or category filter.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-6">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section id="features" className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Built to Solve XYZ Events&apos; Core Challenges
            </h2>
            <p className="text-slate-600 mt-2">
              Every workflow is engineered for accuracy, role accountability, and
              effortless event tracking.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
                >
                  <div className="h-11 w-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-bold text-slate-900">{feat.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Role-Based Experience for Every User
          </h2>
          <p className="text-slate-600 mt-2">
            Protected by JWT Bearer authentication and strict ASP.NET Core role policies.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {ROLES.map((item) => (
            <div
              key={item.role}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                {item.badge}
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-3">{item.role}</h3>
              <ul className="mt-4 space-y-2.5">
                {item.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
