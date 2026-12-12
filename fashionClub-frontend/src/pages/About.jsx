
import React from "react";
import logo from "../assets/logo.png";

function About() {
  const categories = [
    { title: "TOPWEAR", links: [["Polo T-Shirt", "/polo-tshirt"], ["Lenin-Shirts", "/lenin-shirts"]] },
    { title: "BOTTOMWEAR", links: [["Jeans", "/jeans"]] },
    { title: "FOOTWEAR", links: [["Footwear", "/footwear"], ["Sneakers", "/sneakers"]] }
  ];

  const sections = [
    {
      title: "Your Everyday Wardrobe, Covered",
      intro: "We design essential pieces for teenagers and working professionals who want to look sharp and feel comfortable:",
      items: [
        ["Smart & Formal:", "Tailored formal shirts and crisp formal trousers for your career milestones."],
        ["Smart Casual:", "Premium polo shirts, casual shirts, and sleek casual trousers for a polished everyday look."],
        ["Daily Essentials:", "Ultra-soft t-shirts, cozy sweatshirts, and durable jeans built for comfort and style."]
      ]
    },
    {
      title: "The Fashion Club Promise",
      items: [
        ["Versatile Fits:", "Clothes designed to transition seamlessly from professional settings to casual hangouts."],
        ["Reliable Quality:", "We use durable, breathable fabrics that hold their shape and comfort over time."],
        ["Affordable Style:", "Premium wardrobe staples delivered directly to you without the luxury price tag."]
      ]
    }
  ];

  const itemStyle = { color: "white", fontSize: "18px" };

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
        <li className="nav-item">
          <a className="nav-link" href="/" style={{ color: "#73090A" }}><b>Home</b></a>
        </li>

        <li className="nav-item dropdown">
          <button className="nav-link dropdown-toggle" style={{ color: "#73090A" }} data-bs-toggle="dropdown" type="button">
            <b>Men</b>
          </button>
          <div className="dropdown-menu p-4">
            <div className="row">
              {categories.map((category) => (
                <div className="col" key={category.title}>
                  <h6><b>{category.title}</b></h6>
                  {category.links.map(([name, url]) => (
                    <a className="dropdown-item" href={url} key={url}>{name}</a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </li>

        <li className="nav-item">
          <a href="/login" className="login-icon" title="Login">
            <i className="bi bi-person-circle"></i>
          </a>
        </li>
        <li className="nav-item">
          <a className="nav-link active" href="/about" style={{ color: "#73090A" }}><b>About</b></a>
        </li>
        <li className="nav-item">
          <a className="nav-link" href="/contact" style={{ color: "#73090A" }}><b>Contact</b></a>
        </li>
      </ul>

      <br />
      <h5 className="text-center">
        <b><span style={{ color: "#73090A", fontFamily: "Garamond" }}>ABOUT</span></b>
      </h5>

      <h1 className="marquee">
        <i><marquee><span style={{ color: "#73090A" }}>Welcome to Fashion Club</span></marquee></i>
      </h1>

      <div className="about-card">
        <h3><span style={{ color: "#73090A" }}>Our Story</span></h3>
        <br />
        <p style={itemStyle}>
          At Fashion Club, we believe your wardrobe should adapt to your lifestyle.
          We started with a clear mission:
          <br />
          to create high-quality, versatile clothing that takes you effortlessly
          from a busy workday or a university lecture to a relaxed weekend with friends.
          No compromises, just great style.
        </p>

        {sections.map((section) => (
          <React.Fragment key={section.title}>
            <h3><span style={{ color: "#73090A" }}>{section.title}</span></h3>
            {section.intro && <p style={itemStyle}><i>{section.intro}</i></p>}
            <div style={itemStyle}>
              {section.items.map(([title, description]) => (
                <p key={title}>
                  • <b style={{ color: "#73090A" }}>{title}</b> {description}
                </p>
              ))}
            </div>
          </React.Fragment>
        ))}

        <p style={itemStyle}>[ Upgrade Your Wardrobe Now ]</p>
      </div>
    </div>
  );
}

export default About;
