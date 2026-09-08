import { navigate } from "../../lib/router.js";
import { HomeIcon, AtomIcon, LeafIcon, ChartIcon, FlagIcon, UserIcon } from "../icons.jsx";

const NAV_ITEMS = [
  { path: "home", label: "Home", Icon: HomeIcon },
  { path: "habits", label: "Habits", Icon: AtomIcon },
  { path: "lifestyle", label: "Lifestyle", Icon: LeafIcon },
  { path: "insights", label: "Insights", Icon: ChartIcon },
  { path: "challenges", label: "Challenges", Icon: FlagIcon },
  { path: "profile", label: "Profile", Icon: UserIcon },
];

function BrandMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="brand-mark" aria-hidden="true">
      <circle cx="12" cy="12" r="2" fill="var(--accent)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="var(--accent)" strokeWidth="1.6" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="var(--accent)" strokeWidth="1.6" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" stroke="var(--accent)" strokeWidth="1.6" transform="rotate(120 12 12)" />
    </svg>
  );
}

export default function NavShell({ route, children, headerRight }) {
  const current = route.path.split("/")[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <span className="brand-word">ATOMIC</span>
        </div>
        <ul className="nav-list">
          {NAV_ITEMS.map(({ path, label, Icon }) => (
            <li key={path}>
              <a
                href={`#/${path}`}
                className={`nav-item ${current === path ? "active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(path);
                }}
              >
                <Icon width={18} height={18} />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </aside>

      <div className="main-column">
        <div style={{ width: "100%", maxWidth: 640 }}>
          <div className="mobile-topbar">
            <div className="brand">
              <BrandMark size={18} />
              <span className="brand-word" style={{ fontSize: "0.95rem" }}>
                ATOMIC
              </span>
            </div>
            {headerRight}
          </div>
          <main className="page">{children}</main>
        </div>
      </div>

      <nav className="bottom-nav">
        {NAV_ITEMS.map(({ path, label, Icon }) => (
          <a
            key={path}
            href={`#/${path}`}
            className={`bottom-nav-item ${current === path ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(path);
            }}
          >
            <Icon width={20} height={20} />
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
