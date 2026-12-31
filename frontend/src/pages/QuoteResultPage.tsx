import { Icon } from "../components/Icon";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router";
import { QuoteSummary } from "../components/QuoteSummary";
import { getQuote } from "../services/quotes";
import type { Quote } from "../types/quote";
import { amount, premium, savedDate } from "./formatters";
import { failure } from "../services/messages";
import { Notice } from "./DashboardPage";
import "./Quotes.css";
export function QuoteResultsPage() {
  const { id } = useParams<{ id: string }>();

  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function loadQuote() {
      try {
        const response = await getQuote(id!);

        if (!cancelled) {
          setQuote(response.quote);
        }
      } catch (error) {
        if (!cancelled) setError(failure(error));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadQuote();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const fresh = useLocation().state?.calculated === true;
  if (loading) return <p role="status">Retrieving the actuarial verdict…</p>;
  if (error || !quote)
    return (
      <section className="stack">
        <h1>Off the books.</h1>
        <p role="alert">{error || "We couldn’t find this quote."}</p>
        <Link to="/quotes">View saved quotes</Link>
      </section>
    );
  return (
    <>
      <div className="page-title">
        <div>
          <h1>{fresh ? "The numbers are in." : "Saved quote"}</h1>
          <p>
            {fresh ? "Calculated and saved on " : ""}
            {savedDate(quote.createdAt)}
            {fresh ? ". No board approval required." : " · Read-only"}
          </p>
        </div>
        {!fresh && (
          <Link className="desktop" to="/quotes">
            <Icon name="back" /> Saved quotes
          </Link>
        )}
      </div>
      <dl className="estimate">
        <div>
          <dt>Estimated life cover</dt>
          <dd className="figure">{amount(quote.recommendedCoverAmount)}</dd>
        </div>
        <div>
          <dt>Estimated monthly premium</dt>
          <dd className="figure">{premium(quote.estimatedMonthlyPremium)}</dd>
        </div>
        <div>
          <dt>Risk band</dt>
          <dd className="figure risk">{quote.riskBand}</dd>
        </div>
      </dl>
      {fresh ? (
        <section className="stack">
          <h2>How the estimate works</h2>
          <p>{quote.recommendationSummary}</p>
        </section>
      ) : (
        <QuoteSummary data={quote} />
      )}
      {fresh && <Notice />}
      <div className="actions result-actions">
        {!fresh && <Notice />}
        {fresh ? (
          <Link to="/quotes">View saved quotes</Link>
        ) : (
          <Link className="mobile" to="/quotes">
            View saved quotes
          </Link>
        )}
        <Link className="button" to="/quotes/new">
          New estimate <Icon name="forward" />
        </Link>
      </div>
    </>
  );
}
