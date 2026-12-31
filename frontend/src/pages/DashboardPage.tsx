import { Icon } from "../components/Icon";
import { Link } from "react-router";
import { Vault } from "../components/Vault";
import { useAuth } from "../context/useAuth";
import "./DashboardPage.css";
export function DashboardPage() {
  const { user } = useAuth();
  return (
    <>
      <section className={user ? "split home member" : "split home"}>
        <div className="stack">
          <h1>
            {user ? (
              <>
                Your financial
                <br />
                empire awaits.
              </>
            ) : (
              <>
                Nothing under management.
                <br />
                Plenty under development.
              </>
            )}
          </h1>
          <p>
            {user
              ? "Currently consisting of one calculator, but these things take time."
              : "Financial tools for people who would rather leave the spreadsheet closed."}
          </p>
        </div>
        <Vault />
      </section>
      <section className="tool">
        <div>
          <h2>Life cover calculator</h2>
          <p>You're priceless. The calculator disagrees.</p>
          <p>Estimate how much cover your family might need.</p>
        </div>
        <div className="tool-actions">
          <Link className="button" to="/life-cover">
            Start an estimate <Icon name="forward" />
          </Link>
          {user && (
            <Link className="mobile" to="/quotes">
              Saved quotes
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
export function LifeCover() {
  const { user } = useAuth();
  return (
    <section className="split">
      <div className="stack">
        <h1>
          You’re priceless.
          <br />
          The calculator disagrees.
        </h1>
        <p>
          Estimate how much life cover your household might need and see an
          illustrative monthly premium.
        </p>
        <p>
          Have your income, expenses, debts and savings to hand. Use fictional
          figures. Your estimate will be saved automatically.
        </p>
        <div className="actions">
          <Link className="button" to="/quotes/new">
            Start an estimate <Icon name="forward" />
          </Link>
          {user ? (
            <Link to="/quotes">Saved quotes</Link>
          ) : (
            <small>Sign in or create an account to start.</small>
          )}
        </div>
        <Notice />
      </div>
      <Vault />
    </section>
  );
}
export function Notice() {
  return (
    <small>
      Illustrative estimate only. This is not financial advice or a binding
      insurance quote.
    </small>
  );
}
