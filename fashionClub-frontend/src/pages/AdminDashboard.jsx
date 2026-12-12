
import React from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import "../MyStyle.css";

function AdminDashboard() {

  const navigate = useNavigate();

  if (sessionStorage.getItem("adminLoggedIn") !== "true") {
    return <Navigate to="/admin-login" replace />;
  }

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    navigate("/admin-login");
  };

  const options = [
    ["Products", "Manage all products", "/admin-products", "View Products"],

    ["Add Product", "Add new products to Fashion Club", "/admin-add-product", "Add New Product"],

    ["Orders", "View customer orders", "/admin-orders", "View Orders"],

    ["Admin Management", "Create and manage admin accounts", "/add-admin", "Add New Admin"]
  ];

  return (
    <div className="admin-dashboard">

      <header className="admin-header">
        <h2>Fashion Club - Admin</h2>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <div className="admin-content">

        <h2>Welcome Admin!</h2>

        <p>Manage your Fashion Club website here.</p>

        <div className="admin-options">

          {options.map(([title, description, path, linkText]) => (

            <div className="admin-card" key={title}>

              <h3>{title}</h3>

              <p>{description}</p>

              <Link to={path}>{linkText}</Link>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;
