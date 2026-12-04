import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { eventsApi } from "../../api/endpoints";
import { getApiErrorMessage } from "../../api/axiosClient";
import { toLocalDateTimeInputValue } from "../../utils/dateUtils";
import LoadingSpinner from "../../components/LoadingSpinner";

const CATEGORIES = ["Technical", "Cultural", "Workshop", "Seminar", "Sports"];

export default function EventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    venue: "",
    startLocal: "",
    endLocal: "",
    capacity: 50,
    publishImmediately: true,
  });

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;

    (async () => {
      try {
        const ev = await eventsApi.getById(id);
        setForm({
          title: ev.title,
          description: ev.description,
          category: ev.category,
          venue: ev.venue,
          startLocal: toLocalDateTimeInputValue(ev.startDateTimeUtc),
          endLocal: toLocalDateTimeInputValue(ev.endDateTimeUtc),
          capacity: ev.capacity,
          publishImmediately: ev.status === "Published",
        });
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load event."));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEditing]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const startUtc = new Date(form.startLocal);
    const endUtc = new Date(form.endLocal);
    if (Number.isNaN(startUtc.getTime()) || Number.isNaN(endUtc.getTime())) {
      setError("Please provide valid start and end date/times.");
      return;
    }
    if (endUtc <= startUtc) {
      setError("End date/time must be after start date/time.");
      return;
    }

    setSaving(true);
    try {
      const basePayload = {
        title: form.title,
        description: form.description,
        category: form.category,
        venue: form.venue,
        startDateTimeUtc: startUtc.toISOString(),
        endDateTimeUtc: endUtc.toISOString(),
        capacity: Number(form.capacity),
      };

      if (isEditing) {
        await eventsApi.update(id, basePayload);
      } else {
        await eventsApi.create({
          ...basePayload,
          publishImmediately: form.publishImmediately,
        });
      }
      navigate("/organiser");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to save event."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading event editor..." />;

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10">
      <Link
        to="/organiser"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Organiser Studio
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">
          {isEditing ? "Edit Event" : "Create New Event"}
        </h1>

        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => handleChange("category", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Seat Capacity
              </label>
              <input
                type="number"
                min={1}
                max={50000}
                required
                value={form.capacity}
                onChange={(e) => handleChange("capacity", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Venue
            </label>
            <input
              type="text"
              required
              maxLength={150}
              value={form.venue}
              onChange={(e) => handleChange("venue", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Start Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.startLocal}
                onChange={(e) => handleChange("startLocal", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                End Date &amp; Time
              </label>
              <input
                type="datetime-local"
                required
                value={form.endLocal}
                onChange={(e) => handleChange("endLocal", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {!isEditing && (
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.publishImmediately}
                onChange={(e) => handleChange("publishImmediately", e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Publish event immediately so participants can register
            </label>
          )}

          <div className="pt-2 flex justify-end gap-3">
            <Link
              to="/organiser"
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
