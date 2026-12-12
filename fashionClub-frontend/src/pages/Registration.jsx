
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../MyStyle.css";

function Registration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fn: "", ln: "", num: "", mail: "", pwd: "", cpwd: "",
    dob: "", gender: "", ad: "", ct: "", st: "", pc: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  async function validateForm(e) {
    e.preventDefault();

    const newErrors = {};
    const f = formData;

    if (!f.fn.trim()) newErrors.fn = "Please enter firstname";
    if (!f.ln.trim()) newErrors.ln = "Please enter lastname";
    if (!/^\d{10}$/.test(f.num)) newErrors.num = "Enter valid 10 digit phone number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.mail)) newErrors.mail = "Enter valid email";
    if (f.pwd.length < 6) newErrors.pwd = "Password must contain at least 6 characters";
    if (!f.cpwd) newErrors.cpwd = "Please confirm password";
    else if (f.pwd !== f.cpwd) newErrors.cpwd = "Passwords do not match";
    if (!f.dob) newErrors.dob = "Please select date of birth";
    if (!f.gender) newErrors.gender = "Please select gender";
    if (!f.ad.trim()) newErrors.ad = "Please enter address";
    if (!f.ct.trim()) newErrors.ct = "Please enter city";
    if (!f.st.trim()) newErrors.st = "Please enter state";
    if (!/^\d{6}$/.test(f.pc)) newErrors.pc = "Enter valid 6 digit pincode";

    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    const customer = {
      firstName: f.fn.trim(),
      lastName: f.ln.trim(),
      phoneNumber: Number(f.num),
      emailId: f.mail.trim().toLowerCase(),
      password: f.pwd,
      dateOfBirth: f.dob,
      gender: f.gender,
      address: f.ad.trim(),
      city: f.ct.trim(),
      state: f.st.trim(),
      pincode: f.pc
    };

    try {
      setLoading(true);

      const response = await fetch("http://localhost:8080/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer)
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Registration failed");

      alert("Registration successful!");
      navigate("/login");
    } catch (error) {
      alert(error.message || "Unable to register. Check backend connection.");
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    ["fn", "Firstname", "text"],
    ["ln", "Lastname", "text"],
    ["num", "Phone Number", "tel", 10],
    ["mail", "Email ID", "email"],
    ["pwd", "Password", "password"],
    ["cpwd", "Confirm Password", "password"],
    ["dob", "Date of Birth", "date"],
    ["ad", "Address", "text"],
    ["ct", "City", "text"],
    ["st", "State", "text"],
    ["pc", "Pincode", "text", 6]
  ];

  return (
    <div className="body">
      <div className="header">
        <img src="/logo.png" className="logo" alt="Fashion Club Logo" />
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
          <button className="nav-link dropdown-toggle" style={{ color: "#73090A" }} data-bs-toggle="dropdown">
            <b>Men</b>
          </button>
          <div className="dropdown-menu p-4">
            <div className="row">
              <div className="col">
                <h6><b>TOPWEAR</b></h6>
                <Link className="dropdown-item" to="/polo-tshirt">Polo T-Shirt</Link>
                <Link className="dropdown-item" to="/lenin-shirts">Lenin-Shirts</Link>
              </div>
              <div className="col">
                <h6><b>BOTTOMWEAR</b></h6>
                <Link className="dropdown-item" to="/jeans">Jeans</Link>
              </div>
              <div className="col">
                <h6><b>FOOTWEAR</b></h6>
                <Link className="dropdown-item" to="/footwear">Footwear</Link>
                <Link className="dropdown-item" to="/sneakers">Sneakers</Link>
              </div>
            </div>
          </div>
        </li>

        {[
          ["Registration", "/registration"],
          ["Login", "/login"],
          ["About", "/about"],
          ["Contact", "/contact"]
        ].map(([name, path]) => (
          <li className="nav-item" key={path}>
            <Link className={`nav-link ${name === "Registration" ? "active" : ""}`}
              to={path} style={{ color: "#73090A" }}>
              <b>{name}</b>
            </Link>
          </li>
        ))}
      </ul>

      <br /><br />

      <form className="registration-form" onSubmit={validateForm}>
        <fieldset>
          <legend className="text-center">Registration Form</legend>

          {fields.slice(0, 7).map(([name, label, type, max]) => (
            <div key={name}>
              <label>{label} :</label>
              <input type={type} name={name} maxLength={max}
                value={formData[name]} onChange={handleChange} />
              <span className="error">{errors[name]}</span>
              <br />
            </div>
          ))}

          <label>Gender :</label><br />
          {["Male", "Others"].map(gender => (
            <span key={gender}>
              <input type="radio" id={gender.toLowerCase()} name="gender"
                value={gender} checked={formData.gender === gender}
                onChange={handleChange} />
              <label htmlFor={gender.toLowerCase()}>{gender}</label>
            </span>
          ))}
          <span className="error">{errors.gender}</span><br />

          {fields.slice(7).map(([name, label, type, max]) => (
            <div key={name}>
              <label>{label} :</label>
              <input type={type} name={name} maxLength={max}
                value={formData[name]} onChange={handleChange} />
              <span className="error">{errors[name]}</span>
              <br />
            </div>
          ))}

          <br />
          <button type="submit" className="btn btn-danger" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </fieldset>
      </form>

      <br /><br />
    </div>
  );
}

export default Registration;
