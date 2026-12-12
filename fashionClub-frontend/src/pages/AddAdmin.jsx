
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function AddAdmin() {
  const navigate = useNavigate();

  const [creatorUsername, setCreatorUsername] = useState("");
  const [creatorPassword, setCreatorPassword] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      alert("Password must contain at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:8080/admin/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            creatorUsername,
            creatorPassword,
            username,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to create admin");
        return;
      }

      alert("New Admin Created Successfully!");

      setCreatorUsername("");
      setCreatorPassword("");
      setUsername("");
      setPassword("");
      setConfirmPassword("");

      navigate("/admin-dashboard");

    } catch (error) {
      console.error("Add Admin Error:", error);
      alert("Unable to connect to backend");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mt-5" style={{ maxWidth: "500px" }}>
      <div className="card shadow p-4">

        <h2
          className="text-center mb-3"
          style={{ color: "#73090A" }}
        >
          Add New Admin
        </h2>

        <p className="text-center text-muted">
          Fashion Club Admin Management
        </p>

        <form onSubmit={handleSubmit}>

          <h5>Verify Existing Admin</h5>

          <label>Current Admin Username</label>
          <input
            type="text"
            className="form-control mb-3"
            value={creatorUsername}
            onChange={(e) => setCreatorUsername(e.target.value)}
            required
          />

          <label>Current Admin Password</label>
          <input
            type="password"
            className="form-control mb-3"
            value={creatorPassword}
            onChange={(e) => setCreatorPassword(e.target.value)}
            required
          />

          <hr />

          <h5>New Admin Details</h5>

          <label>New Admin Username</label>
          <input
            type="text"
            className="form-control mb-3"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>New Admin Password</label>
          <input
            type="password"
            className="form-control mb-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength="6"
          />

          <label>Confirm Password</label>
          <input
            type="password"
            className="form-control mb-3"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn btn-dark w-100"
            disabled={loading}
          >
            {loading ? "Creating Admin..." : "Create Admin"}
          </button>

        </form>

        <Link
          to="/admin-dashboard"
          className="text-center mt-3"
        >
          Back to Dashboard
        </Link>

      </div>
    </div>
  );
}

export default AddAdmin;
