
import React from "react";
import logo from "../assets/logo.png";

function Contact() {
  const navLinks = [
    ["Home", "/"],
    ["About", "/about"],
    ["Contact", "/contact"],
  ];

  const categories = [
    {
      title: "TOPWEAR",
      links: [["Polo T-Shirt", "/polo-tshirt"], ["Lenin-Shirts", "/lenin-shirts"]],
    },
    { title: "BOTTOMWEAR", links: [["Jeans", "/jeans"]] },
    {
      title: "FOOTWEAR",
      links: [["Footwear", "/footwear"], ["Sneakers", "/sneakers"]],
    },
  ];

  const details = [
    ["Email:", "support@Fashion club.com"],
    ["WhatsApp / Phone:", "+91 XXXXX XXXXXX"],
    ["Hours:", "Monday to Saturday | 10:00 AM – 6:00 PM (IST)"],
    ["Note:", "We usually respond within 24 hours."],
  ];

  const help = [
    ["Track Order:", "[Click Here to Track Your Order]"],
    ["Returns & Exchanges:", "[The Return policy available for 7 days]"],
  ];

  const address = [
    "Plot No.03, Main Road,",
    "Maharanipeta, Visakhapatnam,",
    "Andhra Pradesh - 530002, India.",
  ];

  const social = [
    ["Instagram:", "@Fashion club"],
    ["Facebook:", "Fashion club"],
  ];

  const heading = (text) => (
    <h3>
      <i><span style={{ color: "#73090A" }}>{text}</span></i>
    </h3>
  );

  const infoList = (items) => (
    <div style={{ fontSize: "16px" }}>
      {items.map(([label, value]) => (
        <React.Fragment key={label}>
          • <b><span style={{ color: "#73090A" }}>{label}</span></b> {value}
          <br /><br />
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="body1">
      <div className="header">
        <img src={logo} className="logo" alt="Fashion Club Logo" />
        <div className="title">
          <h1>FASHION CLUB</h1>
          <p>Only for mens wear</p>
        </div>
      </div>

      <ul className="nav nav-tabs">
        {navLinks.slice(0, 1).map(([name, url]) => (
          <li className="nav-item" key={name}>
            <a className="nav-link" style={{ color: "#73090A" }} href={url}>
              <b>{name}</b>
            </a>
          </li>
        ))}

        <li className="nav-item dropdown">
          <button
            className="nav-link dropdown-toggle"
            style={{ color: "#73090A" }}
            data-bs-toggle="dropdown"
          >
            <b>Men</b>
          </button>
          <div className="dropdown-menu p-4">
            <div className="row">
              {categories.map((category) => (
                <div className="col" key={category.title}>
                  <h6><b>{category.title}</b></h6>
                  {category.links.map(([name, url]) => (
                    <a className="dropdown-item" href={url} key={name}>
                      {name}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </li>

        <a href="/login" className="login-icon" title="Login">
          <i className="bi bi-person-circle"></i>
        </a>

        {navLinks.slice(1).map(([name, url]) => (
          <li className="nav-item" key={name}>
            <a
              className={`nav-link ${name === "Contact" ? "active" : ""}`}
              style={{ color: "#73090A" }}
              href={url}
            >
              <b>{name}</b>
            </a>
          </li>
        ))}
      </ul>

      <br />

      <h5 className="text-center">
        <b>
          <span style={{ color: "#73090A", fontFamily: "Garamond" }}>
            CONTACT
          </span>
        </b>
      </h5>

      <div className="contact-card">
        <div style={{ color: "white" }}>
          {heading("Get In Touch :")}
          <p>
            <span style={{ fontSize: "16px" }}>
              We would love to hear from you! Whether you have a question about....
              <br />
              sizing, shipping, or returns, our team is here to help.
            </span>
          </p>

          {heading("Customer Support :")}
          {infoList(details)}

          {heading("Quick Help :")}
          {infoList(help)}

          {heading("Our Warehouse / Return Address :")}
          <div style={{ fontSize: "16px" }}>
            <b>Fashion club</b>
            <br />
            {address.map((line) => (
              <React.Fragment key={line}>
                {line}<br />
              </React.Fragment>
            ))}
            <br />
          </div>

          <h3>
            <span style={{ color: "#73090A" }}>Connect With Us :</span>
          </h3>
          <p>
            <span style={{ fontSize: "16px" }}>
              Follow us for daily style inspiration and drop updates
            </span>
          </p>

          {infoList(social)}
        </div>
      </div>
    </div>
  );
}

export default Contact;
