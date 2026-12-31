import { Navigate, Route, Routes, Link } from "react-router";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { DashboardPage, LifeCover } from "./pages/DashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { NewQuotePage } from "./pages/NewQuotePage";
import { QuoteResultsPage } from "./pages/QuoteResultPage";
import { QuoteHistoryPage } from "./pages/QuoteHistoryPage";
import { useAuth } from "./context/useAuth";
export default function App() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <main role="status" className="shell">
        Checking your credentials with the front desk…
      </main>
    );
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/"
          element={
            user ? <Navigate to="/dashboard" replace /> : <DashboardPage />
          }
        />
        <Route path="/life-cover" element={<LifeCover />} />
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route
          path="/register"
          element={<AuthPage key="register" registering />}
        />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/quotes" element={<QuoteHistoryPage />} />
          <Route path="/quotes/new" element={<NewQuotePage />} />
          <Route path="/quotes/:id" element={<QuoteResultsPage />} />
        </Route>
        <Route
          path="*"
          element={
            <section className="stack">
              <h1>Page written off.</h1>
              <p>
                We couldn’t find this page. Check the address or return to the
                front desk.
              </p>
              <Link to="/">Return home</Link>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
