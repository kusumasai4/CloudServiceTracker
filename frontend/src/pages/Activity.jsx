
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowLeft } from "lucide-react";
import API from "../api/axios";
import "../App.css";

function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const servicesResponse = await API.get("/services");
        const services = servicesResponse.data.services || [];

        const historyResponses = await Promise.all(
          services.map((service) =>
            API.get(`/services/${service._id}/history`)
          )
        );

        const allActivities = historyResponses.flatMap(
          (response, index) =>
            (response.data.history || []).map((item) => ({
              ...item,
              serviceName: services[index].name,
            }))
        );

        allActivities.sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        setActivities(allActivities);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load activity history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="activity-page">
      <header className="topbar">
        <div>
          <span className="breadcrumb">Workspace / Activity</span>
          <h1>Activity History</h1>
        </div>
        <Link to="/dashboard" className="nav-link">
          <ArrowLeft size={18} /> Dashboard
        </Link>
      </header>

      <section className="services-section">
        <h2>
          <Activity size={22} /> Recent Activities
        </h2>

        {loading && <p>Loading activities...</p>}

        {error && <p className="dashboard-error">{error}</p>}

        {!loading && !error && activities.length === 0 && (
          <p>No activity found. Update a service status to see its history.</p>
        )}

        {!loading && activities.map((item) => (
          <div className="activity-item" key={item._id}>
            <div>
              <strong>{item.serviceName}</strong>
              <p>
                Status changed from {item.oldStatus} to {item.newStatus}
              </p>
              <small>
                {new Date(item.createdAt).toLocaleString()}
              </small>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default ActivityPage;
