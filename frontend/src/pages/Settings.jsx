
import { Link, useNavigate } from "react-router-dom";
import { Settings as SettingsIcon, ArrowLeft, LogOut, User } from "lucide-react";
import "../App.css";

function Settings() {
  const navigate = useNavigate();

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="activity-page">
      <header className="topbar">
        <div>
          <span className="breadcrumb">Workspace / Settings</span>
          <h1>Settings</h1>
        </div>

        <Link to="/dashboard" className="nav-link">
          <ArrowLeft size={18} /> Dashboard
        </Link>
      </header>

      <section className="services-section">
        <h2>
          <User size={22} /> Profile Information
        </h2>

        <div className="activity-item">
          <div>
            <strong>Name</strong>
            <p>{user.name || "User"}</p>
          </div>
        </div>

        <div className="activity-item">
          <div>
            <strong>Email Address</strong>
            <p>{user.email || "Not available"}</p>
          </div>
        </div>

        <div className="activity-item">
          <div>
            <strong>Role</strong>
            <p>{user.role || "User"}</p>
          </div>
        </div>

        <button
          type="button"
          className="add-button"
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </button>
      </section>
    </div>
  );
}

export default Settings;
