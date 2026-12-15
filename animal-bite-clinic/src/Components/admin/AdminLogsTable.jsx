import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../../services/api";
import Button from "../ui/Button";
import EmptyRow from "../ui/EmptyRow";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Table from "../ui/Table";

const PAGE_SIZE = 50;

const ACTIONS = [
  ["LOGIN", "Login"],
  ["LOGIN_FAILED", "Login failed"],
  ["LOGOUT", "Logout"],
  ["CREATE", "Create"],
  ["UPDATE", "Update"],
  ["DELETE", "Delete"],
];

const RECORDS = [
  ["patient", "Patient"],
  ["exposure", "Exposure"],
  ["appointment", "Appointment"],
  ["bill", "Bill"],
  ["user", "User"],
];

const ACTION_STYLE = {
  LOGIN: "bg-emerald-50 text-emerald-700",
  LOGIN_FAILED: "bg-red-50 text-red-700",
  LOGOUT: "bg-slate-100 text-slate-600",
  CREATE: "bg-blue-50 text-blue-700",
  UPDATE: "bg-amber-50 text-amber-700",
  DELETE: "bg-red-50 text-red-700",
};

const nameOf = (list, key) => list.find(([k]) => k === key)?.[1] ?? key;

const formatTime = (iso) =>
  new Date(iso).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  });

const buildParams = (filters, q) =>
  Object.fromEntries(
    Object.entries({ ...filters, q, limit: PAGE_SIZE }).filter(
      ([, v]) => v !== "",
    ),
  );

export default function AdminLogTable() {
  const [filters, setFilters] = useState({
    action: "",
    entity_type: "",
    from: "",
    to: "",
  });
  const [search, setSearch] = useState("");
  const [q, setQ] = useState(""); // the search text, after a short pause in typing
  const [logs, setLogs] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const setFilter = (name, value) =>
    setFilters((old) => ({ ...old, [name]: value }));

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    api
      .getLogs(buildParams(filters, q))
      .then((data) => {
        if (ignore) return;
        setLogs(data.logs);
        setHasMore(data.hasMore);
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [filters, q, refresh]);

  const loadMore = async () => {
    setLoading(true);
    try {
      const data = await api.getLogs({
        ...buildParams(filters, q),
        before: logs[logs.length - 1].log_id,
      });
      setLogs((old) => [...old, ...data.logs]);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const hasFilters = search !== "" || Object.values(filters).some(Boolean);

  const clearFilters = () => {
    setFilters({ action: "", entity_type: "", from: "", to: "" });
    setSearch("");
    setQ("");
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold">Activity log</h3>
          <p className="mt-1 text-xs text-slate-500">
            {logs.length} entries shown{hasMore ? " · more available" : ""}.
            Newest first.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setRefresh((n) => n + 1)}>
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2 xl:grid-cols-5">
        <Field label="Action">
          <Select
            value={filters.action}
            onChange={(e) => setFilter("action", e.target.value)}
          >
            <option value="">All actions</option>
            {ACTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Record">
          <Select
            value={filters.entity_type}
            onChange={(e) => setFilter("entity_type", e.target.value)}
          >
            <option value="">All records</option>
            {RECORDS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Search user or details">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. admin"
          />
        </Field>
        <Field label="From date">
          <Input
            type="date"
            value={filters.from}
            onChange={(e) => setFilter("from", e.target.value)}
          />
        </Field>
        <Field label="To date">
          <Input
            type="date"
            value={filters.to}
            onChange={(e) => setFilter("to", e.target.value)}
          />
        </Field>
      </div>
      {hasFilters && (
        <div className="border-b border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      <Table columns={["Date & time", "User", "Action", "Record", "Details"]}>
        {logs.length === 0 ? (
          <EmptyRow
            columns={5}
            message={loading ? "Loading..." : error || "No log entries match."}
          />
        ) : (
          logs.map((log) => (
            <tr key={log.log_id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-5 py-4">
                {formatTime(log.created_at)}
              </td>
              <td className="px-5 py-4">{log.username || "—"}</td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${ACTION_STYLE[log.action]}`}
                >
                  {nameOf(ACTIONS, log.action)}
                </span>
              </td>
              <td className="whitespace-nowrap px-5 py-4">
                {log.entity_type
                  ? `${nameOf(RECORDS, log.entity_type)}${log.entity_id ? ` #${log.entity_id}` : ""}`
                  : "—"}
              </td>
              <td className="px-5 py-4">{log.description || "—"}</td>
            </tr>
          ))
        )}
      </Table>

      {error && logs.length > 0 && (
        <p className="border-t border-slate-100 px-5 py-3 text-sm text-red-600">
          {error}
        </p>
      )}
      {hasMore && (
        <div className="border-t border-slate-100 p-4 text-center">
          <Button variant="secondary" onClick={loadMore} disabled={loading}>
            {loading ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}
    </section>
  );
}
