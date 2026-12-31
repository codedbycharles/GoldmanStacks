import { useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/useAuth";
import { Icon } from "../Icon";
import "./AppLayout.css";
function Header() {
  const { user, logout } = useAuth();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const auth = ["/login", "/register"].includes(pathname);
  const home = user ? "/dashboard" : "/";
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <Link className="wordmark" to={home}>
        <img alt="" src="/favicon.svg" />
        <span>GoldmanStacks</span>
      </Link>
      <button
        className="mobile"
        ref={trigger}
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
        <Icon name={open ? "close" : "menu"} />
      </button>
      <nav
        id="menu"
        className={open ? "open" : ""}
        aria-label="Main"
        onClick={() => setOpen(false)}
      >
        <Link className="mobile" to={home}>
          Home
        </Link>
        <div className={auth ? "mobile" : ""}>
          <NavLink
            to="/life-cover"
            className={({ isActive }) =>
              isActive || pathname === "/quotes/new" ? "active" : ""
            }
          >
            Life cover calculator
          </NavLink>
          {user && (
            <NavLink
              to="/quotes"
              className={({ isActive }) =>
                isActive && pathname !== "/quotes/new" ? "active" : ""
              }
            >
              Saved quotes
            </NavLink>
          )}
        </div>
        <div>
          {user ? (
            <button
              className="button outline"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
            >
              Sign out
            </button>
          ) : (
            <>
              {auth && (
                <span className="desktop">
                  {pathname === "/login"
                    ? "New here?"
                    : "Already have an account?"}
                </span>
              )}
              <Link
                className={pathname === "/login" ? "mobile" : ""}
                state={auth ? state : null}
                to="/login"
              >
                Sign in
              </Link>
              <Link
                className={
                  pathname === "/register"
                    ? "mobile"
                    : auth
                      ? ""
                      : "button outline"
                }
                state={auth ? state : null}
                to="/register"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
export function AppLayout() {
  const location = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.key]);
  return (
    <div className="shell">
      <Header key={"header-" + location.key} />
      <main key={location.key}>
        <Outlet />
      </main>
      <footer>
        <div>No assets under management. Just Docker containers.</div>
        <strong className="desktop">GoldmanStacks</strong>
        <small>
          Independent demo for education and memes. Use fictional data only.
          GoldmanStacks is not a financial institution or affiliated with
          Goldman Sachs.
        </small>
      </footer>
    </div>
  );
}
