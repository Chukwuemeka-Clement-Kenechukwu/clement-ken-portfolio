import { Outlet } from "react-router-dom";
import PublicNavbar from "./PublicNavbar.jsx";

const PublicLayout = () => {
  return (
    <div className="public-layout">
      <PublicNavbar />

      <Outlet />
    </div>
  );
};

export default PublicLayout;
