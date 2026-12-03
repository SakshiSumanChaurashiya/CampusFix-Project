
import { useEffect, useState } from "react";
import "./Home.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/complaints`;
function Home() {
  const [complaints, setComplaints] = useState([]);
  const [activePage, setActivePage] = useState("home");
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Electrical");
  const [description, setDescription] = useState("");

  // GET: Fetch all complaints from MongoDB
  async function fetchComplaints() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch complaints");
      }

      const data = await response.json();
      setComplaints(data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    }
  }

  // Fetch complaints when the page loads
  useEffect(() => {
    fetchComplaints();
  }, []);

  // POST: Submit a new complaint
  async function handleSubmit(event) {
    event.preventDefault();

    const newComplaint = {
      title,
      location,
      category,
      description,
    };

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newComplaint),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message);
      }

      // Add the MongoDB saved complaint to React state
      setComplaints((previous) => [
        data.complaint,
        ...previous,
      ]);

      // Clear form
      setTitle("");
      setLocation("");
      setCategory("Electrical");
      setDescription("");

      setActivePage("track");

      alert("Complaint saved successfully!");
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Failed to save complaint: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  // PATCH: Mark complaint as resolved
  async function handleResolve(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "Resolved",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update complaint");
      }

      await fetchComplaints();

      alert("Complaint marked as resolved!");
    } catch (error) {
      console.error("Error updating complaint:", error);
      alert(error.message);
    }
  }

  // DELETE: Permanently delete a complaint
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete complaint");
      }

      setComplaints((previous) =>
        previous.filter((complaint) => complaint._id !== id)
      );

      alert("Complaint deleted successfully!");
    } catch (error) {
      console.error("Error deleting complaint:", error);
      alert(error.message);
    }
  }

  // Complaint statistics
  const totalReports = complaints.length;

  const openReports = complaints.filter(
    (complaint) => complaint.status === "Pending"
  ).length;

  const inProgressReports = complaints.filter(
    (complaint) => complaint.status === "In Progress"
  ).length;

  const resolvedReports = complaints.filter(
    (complaint) => complaint.status === "Resolved"
  ).length;

  // Sidebar navigation button
  function renderNavigationButton(page, icon, label) {
    return (
      <button
        type="button"
        className={`sidebar-link ${
          activePage === page ? "active" : ""
        }`}
        onClick={() => setActivePage(page)}
      >
        <span className="nav-icon" aria-hidden="true">
          {icon}
        </span>
        {label}
      </button>
    );
  }

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <button
          type="button"
          className="sidebar-logo"
          onClick={() => setActivePage("home")}
          aria-label="Go to CampusFix home"
        >
          <span className="logo-mark">✦</span>
          <span>
            Campus<span>Fix</span>
          </span>
        </button>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {renderNavigationButton("home", "⌂", "Home")}
          {renderNavigationButton("report", "＋", "Report an Issue")}
          {renderNavigationButton("track", "☷", "Track an Issue")}
        </nav>

        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <h3>Help your campus</h3>
          <p>Your report can make a real difference.</p>

          <button
            type="button"
            onClick={() => setActivePage("report")}
          >
            Create a report →
          </button>
        </div>

        <div className="sidebar-footer">
          <span className="online-dot" />
          CampusFix Dashboard
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <p className="topbar-eyebrow">CAMPUS MANAGEMENT</p>

            <h1>
              {activePage === "home" && "Campus Dashboard"}
              {activePage === "report" && "Report an Issue"}
              {activePage === "track" && "Track an Issue"}
            </h1>
          </div>

          <button
            type="button"
            className="topbar-button"
            onClick={() => setActivePage("report")}
          >
            + New Report
          </button>
        </header>

        {/* HOME PAGE */}
        {activePage === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <p className="eyebrow">✦ YOUR CAMPUS, YOUR VOICE</p>

                <h2>
                  Let's make our
                  <br />
                  <span>campus better.</span>
                </h2>

                <p className="hero-description">
                  Spot a problem? Report it in seconds. Track progress
                  transparently and help create a safer, cleaner campus
                  for everyone.
                </p>

                <div className="hero-buttons">
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => setActivePage("report")}
                  >
                    Report an Issue ↗
                  </button>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setActivePage("track")}
                  >
                    Track Reported Issues →
                  </button>
                </div>

                <p className="hero-note">
                  Small reports. Meaningful change.
                </p>
              </div>

              <div className="hero-visual" aria-hidden="true">
                <div className="circle circle-one" />
                <div className="circle circle-two" />

                <div className="status received">
                  ✦ Issue received
                </div>

                <div className="care-card">
                  <div className="card-icon">⌂</div>
                  <span className="card-star">✦</span>
                  <h3>Campus care</h3>
                  <p>Small steps. Better campus.</p>
                </div>

                <div className="status progress">
                  ● Making progress
                </div>
              </div>
            </section>

            {/* STATISTICS */}
            <section
              className="statistics"
              aria-label="Complaint statistics"
            >
              <div className="stat">
                <p>TOTAL REPORTS</p>
                <h2>{totalReports}</h2>
                <span>Issues raised by students</span>
              </div>

              <div className="stat">
                <p>OPEN</p>
                <h2>{openReports}</h2>
                <span>Waiting for attention</span>
              </div>

              <div className="stat">
                <p>IN PROGRESS</p>
                <h2>{inProgressReports}</h2>
                <span>Being worked on</span>
              </div>

              <div className="stat">
                <p>RESOLVED</p>
                <h2>{resolvedReports}</h2>
                <span>Campus improvements</span>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="home-lower">
              <div>
                <p className="eyebrow">GET STARTED</p>
                <h2>What would you like to do?</h2>
                <p>
                  Choose an action to help improve your campus.
                </p>
              </div>

              <div className="quick-actions">
                <button
                  type="button"
                  className="quick-action"
                  onClick={() => setActivePage("report")}
                >
                  <span className="quick-action-icon green">＋</span>

                  <span>
                    <strong>Report a problem</strong>
                    <small>Tell us what needs attention</small>
                  </span>

                  <span className="quick-arrow">→</span>
                </button>

                <button
                  type="button"
                  className="quick-action"
                  onClick={() => setActivePage("track")}
                >
                  <span className="quick-action-icon blue">☷</span>

                  <span>
                    <strong>Track an issue</strong>
                    <small>View reported campus issues</small>
                  </span>

                  <span className="quick-arrow">→</span>
                </button>
              </div>
            </section>
          </>
        )}

        {/* REPORT ISSUE PAGE */}
        {activePage === "report" && (
          <section className="content-panel report-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">HELP IMPROVE YOUR CAMPUS</p>
                <h2>Report an Issue</h2>
                <p>
                  Let us know about a problem that needs attention.
                </p>
              </div>

              <span className="section-number">01</span>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">

                <div className="form-field">
                  <label htmlFor="complaint-title">
                    Complaint Title
                  </label>

                  <input
                    id="complaint-title"
                    type="text"
                    placeholder="Fan not working"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="complaint-location">
                    Location
                  </label>

                  <input
                    id="complaint-location"
                    type="text"
                    placeholder="Room 101"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    required
                  />
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="complaint-category">
                    Category
                  </label>

                  <select
                    id="complaint-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option>Electrical</option>
                    <option>Wi-Fi</option>
                    <option>Plumbing</option>
                    <option>Cleanliness</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="complaint-description">
                    Description
                  </label>

                  <textarea
                    id="complaint-description"
                    placeholder="Describe the problem..."
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    required
                  />
                </div>

              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setActivePage("home")}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  className="submit-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Submit Complaint"}
                  <span> →</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* TRACK ISSUE PAGE */}
        {activePage === "track" && (
          <section className="content-panel issues-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">CAMPUS UPDATES</p>
                <h2>Track an Issue</h2>
                <p>
                  View the complaints reported on your campus.
                </p>
              </div>

              <button
                type="button"
                className="topbar-button"
                onClick={() => setActivePage("report")}
              >
                + New Report
              </button>
            </div>

            {complaints.length === 0 ? (
              <div className="empty-state">
                <span>☷</span>
                <h3>No complaints yet</h3>
                <p>
                  When an issue is reported, it will appear here.
                </p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setActivePage("report")}
                >
                  Report an Issue
                </button>
              </div>
            ) : (
              <div className="complaints-list">
                {complaints.map((complaint) => (
                  <article
                    className="complaint-card"
                    key={complaint._id}
                  >
                    <div className="complaint-card-heading">
                      <div>
                        <span className="complaint-category">
                          {complaint.category}
                        </span>

                        <h3>{complaint.title}</h3>
                      </div>

                      <span
                        className={`status-badge ${complaint.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {complaint.status}
                      </span>
                    </div>

                    {complaint.description && (
                      <p>{complaint.description}</p>
                    )}

                    <div className="complaint-meta">
                      <span>
                        <strong>Location:</strong>{" "}
                        {complaint.location}
                      </span>
                    </div>

                    <div className="complaint-actions">
                      {complaint.status !== "Resolved" && (
                        <button
                          type="button"
                          className="resolve-button"
                          onClick={() =>
                            handleResolve(complaint._id)
                          }
                        >
                          Mark Resolved
                        </button>
                      )}

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          handleDelete(complaint._id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FOOTER */}
        <footer className="footer">
          <p>
            ✦ CampusFix — A better campus starts with you.
          </p>
        </footer>

      </main>
    </div>
  );
}

export default Home;
