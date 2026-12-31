import { Icon } from "../components/Icon";
import { Vault } from "../components/Vault";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getQuotes } from "../services/quotes";
import type { Quote } from "../types/quote";
import { amount, premium, savedDate } from "./formatters";
import { failure } from "../services/messages";
import { Notice } from "./DashboardPage";
import "./Quotes.css";
export function QuoteHistoryPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadQuotes() {
      try {
        const response = await getQuotes();

        if (!cancelled) {
          setQuotes(response.quotes);
        }
      } catch (error) {
        if (!cancelled) setError(failure(error));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadQuotes();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p role="status">Opening the books…</p>;
  if (error)
    return (
      <section className="stack">
        <h1>Couldn’t open the books.</h1>
        <p role="alert">{error}</p>
        <Link to="/quotes">Try again</Link>
      </section>
    );
  if (!quotes.length)
    return (
      <section className="split">
        <div className="stack">
          <h1>Nothing on the books yet.</h1>
          <p>
            Your saved quotes will appear here once you calculate your first
            life cover estimate.
          </p>
          <Link className="button" to="/quotes/new">
            Start an estimate <Icon name="forward" />
          </Link>
        </div>
        <Vault />
      </section>
    );
  return (
    <>
      <div className="page-title">
        <div>
          <h1>On the books.</h1>
          <p>Saved quotes are fixed snapshots, listed newest first.</p>
        </div>
        <Link className="button" to="/quotes/new">
          New estimate <Icon name="forward" />
        </Link>
      </div>
      <table className="history">
        <thead>
          <tr>
            {[
              "Date saved",
              "Estimated cover",
              "Monthly premium",
              "Risk band",
              "Details",
            ].map((label) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {quotes.map((q) => (
            <tr key={q.id}>
              <td>{savedDate(q.createdAt)}</td>
              <td className="figure">
                <span className="mobile">Estimated cover</span>
                {amount(q.recommendedCoverAmount)}
              </td>
              <td>
                <span className="mobile">Monthly premium</span>
                {premium(q.estimatedMonthlyPremium)}
              </td>
              <td className="risk">
                <span className="mobile">Risk band</span>
                {q.riskBand}
              </td>
              <td>
                <Link
                  to={"/quotes/" + q.id}
                  aria-label={`View quote for ${amount(q.recommendedCoverAmount)} saved ${savedDate(q.createdAt)}`}
                >
                  View quote <Icon name="forward" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Notice />
    </>
  );
}
