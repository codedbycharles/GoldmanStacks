import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";
import { Vault } from "../components/Vault";
import { ApiError } from "../services/api";
import { failure } from "../services/messages";
import "./AuthPage.css";
export function AuthPage({ registering = false }: { registering?: boolean }) {
  const { user, login, register } = useAuth();
  const { state } = useLocation();
  const from = state?.from?.pathname;
  const target =
    typeof from === "string" && /^\/(dashboard|quotes)(\/|$)/.test(from)
      ? from
      : "/dashboard";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={target} replace />;
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    if (registering && (password.length < 8 || password.length > 100))
      return setError("Use 8–100 characters. Even we draw the line somewhere.");
    if (registering && password !== data.get("confirm"))
      return setError(
        "These passwords appear to be in disagreement. Enter the same password twice.",
      );
    setBusy(true);
    setError("");
    try {
      await (registering ? register : login)(email, password);
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "Access denied. A blow to the empire. Check your email and password."
          : failure(err),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="split auth">
      <div className="stack">
        <h1>
          {registering ? "Join the institution." : "Welcome to GoldmanStacks."}
        </h1>
        <p>
          {registering
            ? "There is no institution."
            : "Sign in to access your entirely hypothetical financial empire."}
        </p>
        <form
          className="credentials"
          onSubmit={submit}
          onInput={() => setError("")}
        >
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              onInvalid={(e) =>
                e.currentTarget.setCustomValidity(
                  "Even imaginary banks need a valid email address. Enter yours here.",
                )
              }
              onInput={(e) => e.currentTarget.setCustomValidity("")}
            />
          </label>
          <label>
            Password
            {registering && (
              <small>8–100 characters. We have standards, occasionally.</small>
            )}
            <input
              type="password"
              name="password"
              required
              minLength={registering ? 8 : 1}
              autoComplete={registering ? "new-password" : "current-password"}
            />
          </label>
          {registering && (
            <label>
              Confirm password
              <input
                type="password"
                name="confirm"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            {busy
              ? "Checking the paperwork…"
              : registering
                ? "Create account"
                : "Sign in"}
          </button>
          <p className="mobile auth-switch">
            {registering ? "Already registered?" : "New here?"}
            <Link state={state} to={registering ? "/login" : "/register"}>
              {registering ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </form>
      </div>
      <Vault />
    </section>
  );
}
