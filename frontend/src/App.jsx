
import { useState, useEffect } from "react";

import {
  Activity,
  Cloud,
  LayoutDashboard,
  Server,
  CheckCircle,
  AlertTriangle,
  Settings,
  Search,
  Plus,
  Bell,
  X,
  Trash2,
} from "lucide-react";

import API from "./api/axios";
import "./App.css";

function App() {
  const [services, setServices] = useState([]);

  const [stats, setStats] = useState({
    totalServices: 0,
    healthyServices: 0,
    downServices: 0,
    maintenanceServices: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [updatingService, setUpdatingService] = useState(null);
  const [deletingService, setDeletingService] = useState(null);

  const [editingService, setEditingService] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    environment: "Development",
    description: "",
  });

  // RESET FORM
  const resetForm = () => {
    setFormData({
      name: "",
      url: "",
      environment: "Development",
      description: "",
    });

    setEditingService(null);
    setFormError("");
  };

  // HANDLE API ERRORS
  const getErrorMessage = (err, defaultMessage) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return "Session expired. Please login again.";
    }

    if (err.response?.data?.message) {
      return err.response.data.message;
    }

    if (err.request) {
      return "Server is not responding. Please check your backend.";
    }

    return defaultMessage;
  };

  // GET DASHBOARD DATA
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [servicesResponse, statsResponse] = await Promise.all([
        API.get("/services"),
        API.get("/dashboard/stats"),
      ]);

      setServices(servicesResponse.data.services || []);

      setStats(
        statsResponse.data.stats || {
          totalServices: 0,
          healthyServices: 0,
          downServices: 0,
          maintenanceServices: 0,
        }
      );

    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to load dashboard data. Please try again."
        )
      );

    } finally {
      setLoading(false);
    }
  };

  // LOAD DASHBOARD
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  // OPEN ADD SERVICE FORM
  const handleAddClick = () => {
    resetForm();
    setShowForm(true);
  };

  // ADD SERVICE
  const handleAddService = async (event) => {
    event.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      await API.post("/services", formData);

      setShowForm(false);
      resetForm();

      await fetchDashboardData();

    } catch (err) {
      console.error("Add service error:", err);

      setFormError(
        getErrorMessage(
          err,
          "Unable to add service. Please try again."
        )
      );

    } finally {
      setSaving(false);
    }
  };

  // OPEN EDIT SERVICE FORM
  const handleEditClick = (service) => {
    setEditingService(service);

    setFormData({
      name: service.name,
      url: service.url,
      environment: service.environment,
      description: service.description || "",
    });

    setFormError("");
    setShowForm(true);
  };

  // UPDATE SERVICE DETAILS
  const handleUpdateService = async (event) => {
    event.preventDefault();

    if (!editingService) return;

    setSaving(true);
    setFormError("");

    try {
      await API.put(
        `/services/${editingService._id}`,
        formData
      );

      setShowForm(false);
      resetForm();

      await fetchDashboardData();

    } catch (err) {
      console.error("Update service error:", err);

      setFormError(
        getErrorMessage(
          err,
          "Unable to update service. Please try again."
        )
      );

    } finally {
      setSaving(false);
    }
  };

  // DELETE SERVICE
  const handleDeleteService = async (serviceId, serviceName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${serviceName}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingService(serviceId);
      setError("");

      await API.delete(`/services/${serviceId}`);

      await fetchDashboardData();

    } catch (err) {
      console.error("Delete service error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to delete service. Please try again."
        )
      );

    } finally {
      setDeletingService(null);
    }
  };

  // UPDATE SERVICE STATUS
  const handleStatusChange = async (serviceId, newStatus) => {
    try {
      setUpdatingService(serviceId);
      setError("");

      await API.patch(`/services/${serviceId}/status`, {
        status: newStatus,
      });

      await fetchDashboardData();

    } catch (err) {
      console.error("Status update error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to update service status."
        )
      );

    } finally {
      setUpdatingService(null);
    }
  };

  // SEARCH SERVICES
  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  // GET USER NAME
  let userName = "User";

  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    userName = user.name || "User";
  } catch {
    userName = "User";
  }

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <Cloud size={30} />
          <h2>CloudTrack</h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <a href="/dashboard" className="nav-link active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="/dashboard#services" className="nav-link">
            <Server size={19} />
            Services
          </a>

          <a href="/activity" className="nav-link">
            <Activity size={19} />
            Activity
          </a>

          <a href="/settings" className="nav-link">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{userName}</strong>
            <small>CloudTrack User</small>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="topbar">

          <div>
            <span className="breadcrumb">
              Workspace / Overview
            </span>

            <h1>Dashboard</h1>
          </div>

          <div className="topbar-actions">

            <button className="icon-button" type="button">
              <Bell size={20} />
            </button>

            <div className="online-label">
              <span></span>
              System Online
            </div>

          </div>

        </header>

        {/* WELCOME */}
        <section className="welcome-section">

          <div>
            <h2>Welcome back 👋</h2>

            <p>
              Here's what's happening with your cloud services today.
            </p>
          </div>

          <button
            className="add-button"
            type="button"
            onClick={handleAddClick}
          >
            <Plus size={18} />
            Add Service
          </button>

        </section>

        {/* DASHBOARD ERROR */}
        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* ADD / EDIT SERVICE MODAL */}
        {showForm && (

          <div className="modal-overlay">

            <div className="service-modal">

              <div className="modal-header">

                <h2>
                  {editingService
                    ? "Edit Service"
                    : "Add New Service"}
                </h2>

                <button
                  type="button"
                  className="close-button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  disabled={saving}
                >
                  <X size={22} />
                </button>

              </div>

              <p className="modal-description">
                {editingService
                  ? "Update your cloud service details."
                  : "Enter the details of your cloud service."}
              </p>

              {formError && (
                <div className="auth-error">
                  {formError}
                </div>
              )}

              <form
                onSubmit={
                  editingService
                    ? handleUpdateService
                    : handleAddService
                }
              >

                <label>Service Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Example: Authentication API"
                  value={formData.name}
                  onChange={handleChange}
                  minLength="3"
                  required
                />

                <label>Service URL</label>

                <input
                  type="url"
                  name="url"
                  placeholder="https://example.com"
                  value={formData.url}
                  onChange={handleChange}
                  required
                />

                <label>Environment</label>

                <select
                  name="environment"
                  value={formData.environment}
                  onChange={handleChange}
                >
                  <option value="Development">Development</option>
                  <option value="Testing">Testing</option>
                  <option value="Production">Production</option>
                </select>

                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Enter service description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />

                <div className="modal-actions">

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingService
                        ? "Update Service"
                        : "Save Service"}
                  </button>

                </div>

              </form>

            </div>

          </div>

        )}

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">
              <Server size={22} />
            </div>

            <p>Total Services</p>
            <h2>{loading ? "..." : stats.totalServices}</h2>
            <small>Registered services</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={22} />
            </div>

            <p>Healthy Services</p>
            <h2>{loading ? "..." : stats.healthyServices}</h2>
            <small>Operating normally</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <AlertTriangle size={22} />
            </div>

            <p>Down Services</p>
            <h2>{loading ? "..." : stats.downServices}</h2>
            <small>Require attention</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Settings size={22} />
            </div>

            <p>Maintenance</p>
            <h2>{loading ? "..." : stats.maintenanceServices}</h2>
            <small>Under maintenance</small>
          </div>

        </section>

        {/* SERVICES TABLE */}
        <section className="services-section" id="services">

          <div className="section-heading">

            <div>
              <h2>Cloud Services</h2>

              <p>
                Monitor and manage your registered services.
              </p>
            </div>

            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>SERVICE NAME</th>
                  <th>ENVIRONMENT</th>
                  <th>ENDPOINT</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td colSpan="5" className="empty-state">
                      Loading services...
                    </td>
                  </tr>

                ) : filteredServices.length > 0 ? (

                  filteredServices.map((service) => (

                    <tr key={service._id}>

                      <td>
                        <div className="service-name">

                          <div className="service-icon">
                            <Cloud size={19} />
                          </div>

                          <strong>{service.name}</strong>

                        </div>
                      </td>

                      <td>{service.environment}</td>

                      <td className="endpoint">
                        {service.url}
                      </td>

                      <td>
                        <select
                          className="status-select"
                          value={service.status}
                          disabled={updatingService === service._id}
                          onChange={(event) =>
                            handleStatusChange(
                              service._id,
                              event.target.value
                            )
                          }
                        >
                          <option value="Healthy">Healthy</option>
                          <option value="Down">Down</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </td>

                      <td className="action-buttons">

                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => handleEditClick(service)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          disabled={deletingService === service._id}
                          onClick={() =>
                            handleDeleteService(
                              service._id,
                              service.name
                            )
                          }
                        >
                          <Trash2 size={15} />
                          {deletingService === service._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="5" className="empty-state">
                      {search
                        ? "No matching services found."
                        : "No services found. Click Add Service to register one."}
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </section>

        <footer>
          CloudTrack © 2026 | Cloud Service Status Tracker
        </footer>

      </main>

    </div>
  );
}

export default App;
