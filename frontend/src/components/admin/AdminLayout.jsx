import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  BookOpen,
  Code2,
  Images,
  Settings,
  LogOut,
  Tags,
} from "lucide-react";

import { useAuth } from "../../context/useAuth.js";
import "./admin-layout.css";

const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__brand-mark">P.</span>

          <div>
            <h2>Portfolio</h2>
            <span>STUDIO</span>
          </div>
        </div>

        <div className="admin-sidebar__navigation">
          <span className="admin-sidebar__label">WORKSPACE</span>

          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </NavLink>

          <span className="admin-sidebar__label">CONTENT</span>

          <NavLink
            to="/admin/projects"
            className={({ isActive }) =>
              `admin-sidebar__link ${isActive ? "admin-sidebar__link--active" : ""}`
            }
          >
            <BriefcaseBusiness size={19} />
            <span>Projects</span>
          </NavLink>

          <NavLink
            to="/admin/journal"
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <BookOpen size={19} />
            <span>Journal</span>
          </NavLink>
          <NavLink
            to="/admin/articles"
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <Code2 size={19} />
            <span>Technical Articles</span>
          </NavLink>

          <NavLink
            to="/admin/categories"
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <Tags size={19} />
            <span>Categories</span>
          </NavLink>

          <span className="admin-sidebar__label">LIBRARY</span>

          <NavLink
            to="/admin/media"
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <Images size={19} />
            <span>Media Library</span>
          </NavLink>
        </div>

        <div className="admin-sidebar__footer">
          <NavLink
            to="/admin/settings"
            className={({ isActive }) =>
              `admin-sidebar__link ${
                isActive ? "admin-sidebar__link--active" : ""
              }`
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <div className="admin-sidebar__account">
            <div className="admin-sidebar__avatar">
              {admin?.email?.charAt(0).toUpperCase()}
            </div>

            <div className="admin-sidebar__account-info">
              <span>Administrator</span>
              <small>{admin?.email}</small>
            </div>
          </div>

          <button className="admin-sidebar__logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="admin-workspace">
        <header className="admin-workspace__header">
          <div>
            <span>PORTFOLIO STUDIO</span>
            <h1>Overview</h1>
          </div>

          <div className="admin-workspace__status">
            <span className="admin-workspace__status-dot"></span>
            Workspace active
          </div>
        </header>

        <section className="admin-workspace__content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AdminLayout;
