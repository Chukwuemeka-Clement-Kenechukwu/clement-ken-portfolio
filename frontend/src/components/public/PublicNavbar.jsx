import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import "./PublicNavbar.css";

const navigationLinks = [
  { label: "Home", path: "/", end: true },
  { label: "Projects", path: "/projects" },
  { label: "About", path: "/about" },
  { label: "Journal", path: "/journal" },
  { label: "Articles", path: "/articles" },
  { label: "Contact", path: "/contact" },
];

const PublicNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const previousPathname = useRef(location.pathname);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    if (previousPathname.current !== location.pathname) {
      previousPathname.current = location.pathname;
      setMenuOpen(false);
    }
  }, [location.pathname]);

  // Prevent background scrolling while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="public-navbar">
      <nav className="public-navbar__container">
        <Link to="/" className="public-navbar__brand">
          Clement Ken<span>.</span>
        </Link>

        <div className={`public-navbar__links ${menuOpen ? "is-open" : ""}`}>
          {navigationLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `public-navbar__link ${isActive ? "is-active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <button
          type="button"
          className={`public-navbar__toggle ${menuOpen ? "is-open" : ""}`}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>
    </header>
  );
};

export default PublicNavbar;
