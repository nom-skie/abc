import { useState } from "react";
import { Stethoscope } from "lucide-react";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onLogin(form.username, form.password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-gradient-to-br from-blue-900 via-blue-600 to-blue-300 lg:grid-cols-5 lg:bg-gradient-to-r">
      {/* Hero / headline */}
      <div className="flex items-center justify-center px-6 py-10 sm:px-10 sm:py-14 lg:col-span-3 lg:p-12">
        <h1 className="text-center text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-left lg:text-6xl">
          Precision records for safer, faster bite treatment.
        </h1>
      </div>

      {/* Form panel */}
      <div className="z-10 flex flex-1 items-start justify-center rounded-t-3xl bg-slate-50 p-4 pb-10 sm:p-8 lg:col-span-2 lg:items-center lg:rounded-l-3xl lg:rounded-tr-none">
        <form
          onSubmit={submit}
          className="mt-4 w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7 lg:mt-0"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <Stethoscope size={24} />
            </div>
            <div>
              <p className="font-bold text-slate-900">BiteCare</p>
              <p className="text-xs text-slate-500">Sign in to continue</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Field label="Username">
              <Input
                required
                autoFocus
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </Field>
            <Field label="Password">
              <Input
                required
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
          </div>

          <Button type="submit" disabled={loading} className="mt-6 w-full">
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}