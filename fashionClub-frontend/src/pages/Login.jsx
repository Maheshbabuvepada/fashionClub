
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Login() {
  const categories = [
    { title: "TOPWEAR", links: [["Polo T-Shirt", "/polo-tshirt"], ["Lenin-Shirts", "/lenin-shirts"]] },
    { title: "BOTTOMWEAR", links: [["Jeans", "/jeans"]] },
    { title: "FOOTWEAR", links: [["Footwear", "/footwear"], ["Sneakers", "/sneakers"]] }
  ];

  return (
    <div className="body" style={{
      minHeight: "100vh", backgroundSize: "cover",
      backgroundPosition: "center", backgroundRepeat: "no-repeat"
    }}>
      <div className="header">
        <img src={logo} className="logo" alt="Fashion Club Logo" />
        <div className="title">
          <h1>FASHION CLUB</h1>
          <p>Only for mens wear</p>
        </div>
      </div>

      <ul className="nav nav-tabs">
        <li className="nav-item">
          <Link className="nav-link" to="/" style={{ color: "#73090A" }}><b>Home</b></Link>
        </li>

        <li className="nav-item dropdown">
          <button className="nav-link dropdown-toggle" style={{ color: "#73090A" }}
            data-bs-toggle="dropdown"><b>Men</b></button>

          <div className="dropdown-menu p-4">
            <div className="row">
              {categories.map(category => (
                <div className="col" key={category.title}>
                  <h6><b>{category.title}</b></h6>
                  {category.links.map(([name, path]) =>
                    <Link className="dropdown-item" to={path} key={path}>{name}</Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </li>

        {[["Login", "/login"], ["About", "/about"], ["Contact", "/contact"]].map(([name, path]) => (
          <li className="nav-item" key={path}>
            <Link className={`nav-link ${name === "Login" ? "active" : ""}`}
              to={path} style={{ color: "#73090A" }}><b>{name}</b></Link>
          </li>
        ))}
      </ul>

      <br />
      <h5 className="text-center">
        <b><span style={{ color: "#73090A", fontFamily: "Garamond" }}>LOGIN</span></b>
      </h5>

      <h6 className="text-center">
        <b><span style={{ fontFamily: "Garamond" }}>Select Your Role</span></b>
      </h6>
      <br /><br />

      <div className="container">
        <div className="row justify-content-center g-4">
          <div className="col-md-4">
            <div className="card text-center shadow p-4">
              <div className="card-body">
                <h3 className="card-title">👤 Customer Login</h3>
                <p className="card-text">
                  Login as a customer to shop
                  <br />and manage your orders.
                </p>
                <Link to="/customer-login" className="btn btn-primary">Continue</Link>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-center shadow p-4">
              <div className="card-body">
                <h3 className="card-title">🧑🏻‍💼 Admin Login</h3>
                <p className="card-text">
                  Login as admin to manage products,
                  <br />orders and employees.
                </p>
                <Link to="/admin-login" className="btn btn-success">Continue</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <br /><br />
      <p className="text-center">
        Don't have an account? <Link to="/registration">Register</Link>
      </p>
    </div>
  );
}

export default Login;
