
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";
import "../MyStyle.css";

const API = "http://localhost:8080";

const images = import.meta.glob("../assets/*", {
  eager: true, query: "?url", import: "default"
});

const getImage = (name) => {
  if (!name) return "";
  const img = Object.entries(images).find(([path]) =>
    decodeURIComponent(path.split("/").pop()).trim().toLowerCase() === name.trim().toLowerCase()
  );
  return img ? img[1] : "";
};

const normalizeCategory = (value) =>
  (value || "").toLowerCase().replace(/[\s_-]/g, "").replace(/s$/, "");

const products = [
  { name: "Men Quantum Step High Top Sneakers", price: "₹1399.00", images: ["Sneakers[S-IceBlue-1].avif", "Sneakers[S-IceBlue-1.1].avif"] },
  { name: "Men Itachi Uchiha High Top Sneakers", price: "₹1299.00", images: ["Sneakers[S-Merun-2].avif", "Sneakers[S-Merun-2.1].avif"] },
  { name: "Men BumbleBee High Top Sneakers", price: "₹1199.00", images: ["Sneakers[S-Yellow-3].avif", "Sneakers[S-Yellow-3.1].avif"] },
  { name: "Men Yoda High Top Sneakers", price: "₹1199.00", images: ["Sneakers[S-Brown-4].avif", "Sneakers[S-Brown-4.1].avif"] },
  { name: "Men Walnut Low Top Sneakers", price: "₹1999.00", images: ["Sneakers[S-Brown-5].avif", "Sneakers[S-Brown-5.1].avif"] },
  { name: "Men Wakanda Forever Low Top Sneakers", price: "₹1999.00", images: ["Sneakers[S-Purple-6].avif", "Sneakers[S-Purple-6.1].avif"] },
  { name: "Men Camo High Top Sneakers", price: "₹1299.00", images: ["Sneakers[S-Green-7].avif", "Sneakers[S-Green-7.1].avif"] },
  { name: "Men Autumun Low Top Sneakers", price: "₹1099.00", images: ["Sneakers[S-Creme-8].avif", "Sneakers[S-Creme-8.1].avif"] },
  { name: "Men High Top Sneakers", price: "₹1999.00", images: ["https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1735363892_5538389.jpg?w=480&dpr=2", "https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1735363892_6205765.jpg?w=480&dpr=2"] },
  { name: "Men Low Top Sneakers Blue", price: "₹1499.00", images: ["https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1779257428_4013668.jpg?w=480&dpr=2", "https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1779257428_6311065.jpg?w=480&dpr=2"] },
  { name: "Men Lumn Low Top Sneakers", price: "₹1099.00", images: ["https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1766134309_2692389.jpg?w=480&dpr=2", "https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1766134309_8691350.jpg?w=480&dpr=2"] },
  { name: "Men Emerald Low Top Sneakers", price: "₹1099.00", images: ["https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1767936957_8630420.jpg?w=480&dpr=2", "https://prod-img.thesouledstore.com/public/theSoul/uploads/catalog/product/1767936957_3133916.jpg?w=480&dpr=2"] }
];

function Sneakers() {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const [selectedSizes, setSelectedSizes] = useState({});
  const [backendProducts, setBackendProducts] = useState([]);

  useEffect(() => {
    fetch(`${API}/products`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then(setBackendProducts)
      .catch(error => console.error("Products loading error:", error));
  }, []);

  const adminProducts = backendProducts.filter(p =>
    normalizeCategory(p.category) === normalizeCategory("Sneakers") &&
    p.image?.trim() &&
    !products.some(item => item.images.some(img =>
      !img.startsWith("http") &&
      img.trim().toLowerCase() === p.image.trim().toLowerCase()
    ))
  );

  const handleAddToCart = async (product, index, type, buyNow = false) => {
    const size = selectedSizes[`${type}-${index}`];

    if (!size) return alert("Please select a shoe size");

    const isStatic = type === "static";
    const image = isStatic ? product.images[0] : "";

    const backendProduct = isStatic
      ? backendProducts.find(p =>
          !image.startsWith("http") &&
          (p.image || "").trim().toLowerCase() === image.trim().toLowerCase()
        )
      : product;

    if (!backendProduct || backendProduct.productId == null)
      return alert(isStatic
        ? "This product is not added in Admin Products yet. Please add it from Admin first."
        : "Product ID is missing"
      );

    const cartProduct = {
      productId: backendProduct.productId,
      productName: backendProduct.productName || product.name,
      name: backendProduct.productName || product.name,
      description: isStatic ? product.name : product.productName,
      brand: backendProduct.brand || "Fashion Club",
      category: backendProduct.category || "Sneakers",
      price: Number(backendProduct.price),
      image: backendProduct.image,
      size,
      stock: backendProduct.stock
    };

    if (await addToCart(cartProduct))
      buyNow ? navigate("/cart") : alert("Sneakers added to cart successfully!");
  };

  const sizeSelect = (type, index) => (
    <select className="form-select mt-1"
      value={selectedSizes[`${type}-${index}`] || ""}
      onChange={e => setSelectedSizes(prev => ({
        ...prev, [`${type}-${index}`]: e.target.value
      }))}>
      <option value="">Choose Size</option>
      {["7", "8", "9", "10"].map(size => <option key={size}>{size}</option>)}
    </select>
  );

  const buttons = (product, index, type) => (
    <div className="d-flex gap-2 mt-3">
      <button className="btn btn-danger flex-fill"
        onClick={() => handleAddToCart(product, index, type)}>
        Add to Cart
      </button>
      <button className="btn btn-success flex-fill"
        onClick={() => handleAddToCart(product, index, type, true)}>
        Buy Now
      </button>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#fff", minHeight: "100vh" }}>
      <div className="header">
        <img src={getImage("logo.png")} className="logo" alt="Fashion Club Logo" />
        <div className="title">
          <h1>FASHION CLUB</h1>
          <p>Only for mens wear</p>
        </div>
        <Link to="/login" className="login-icon" title="Login">
          <i className="bi bi-person-circle"></i>
        </Link>
      </div>

      <ul className="nav nav-tabs">
        <li className="nav-item">
          <Link className="nav-link" style={{ color: "#73090A" }} to="/"><b>Home</b></Link>
        </li>
        <li className="nav-item dropdown">
          <button className="nav-link dropdown-toggle"
            style={{ color: "#73090A" }} data-bs-toggle="dropdown">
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
        <li className="nav-item">
          <Link className="nav-link" style={{ color: "#73090A" }} to="/about"><b>About</b></Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" style={{ color: "#73090A" }} to="/contact"><b>Contact</b></Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" style={{ color: "#73090A" }} to="/cart">
            <b><i className="bi bi-cart3"></i> Cart ({cartItems.length})</b>
          </Link>
        </li>
      </ul>

      <br />
      <h5 className="text-center">
        <b><span style={{ color: "#73090A", fontFamily: "Garamond" }}>SNEAKERS</span></b>
      </h5>
      <br />

      <div className="container-fluid">
        <div className="row row-cols-1 row-cols-md-4 g-4">

          {products.map((product, index) => {
            const carouselId = `sneakerSlides${index + 1}`;

            return (
              <div className="col" key={`static-${index}`}>
                <div className="card h-100">
                  <div className="card-body">
                    <div id={carouselId} className="carousel slide">
                      <div className="carousel-indicators">
                        {product.images.map((img, i) => (
                          <button key={i} type="button"
                            data-bs-target={`#${carouselId}`}
                            data-bs-slide-to={i}
                            className={i === 0 ? "active" : ""}
                            aria-current={i === 0 ? "true" : undefined}
                            aria-label={`Slide ${i + 1}`} />
                        ))}
                      </div>

                      <div className="carousel-inner text-center">
                        {product.images.map((img, i) => (
                          <div key={i} className={`carousel-item ${i === 0 ? "active" : ""}`}>
                            <img src={img.startsWith("http") ? img : getImage(img)}
                              className="card-img-top" alt={product.name} />
                          </div>
                        ))}
                      </div>

                      <button className="carousel-control-prev" type="button"
                        data-bs-target={`#${carouselId}`} data-bs-slide="prev">
                        <span className="carousel-control-prev-icon"></span>
                        <span className="visually-hidden">Previous</span>
                      </button>
                      <button className="carousel-control-next" type="button"
                        data-bs-target={`#${carouselId}`} data-bs-slide="next">
                        <span className="carousel-control-next-icon"></span>
                        <span className="visually-hidden">Next</span>
                      </button>
                    </div>

                    <h5 className="card-title text-center mt-3">Sneakers</h5>
                    <p className="card-text">{product.name}</p>
                    <h6 className="Price">{product.price}</h6>
                    <label className="mt-2"><b>Select Shoe Size:</b></label>
                    {sizeSelect("static", index)}
                    {buttons(product, index, "static")}
                  </div>
                </div>
              </div>
            );
          })}

          {adminProducts.map((product, index) => (
            <div className="col" key={`admin-${product.productId}`}>
              <div className="card h-100">
                <div className="card-body">
                  <img src={`${API}/images/${encodeURIComponent(product.image)}`}
                    className="card-img-top" alt={product.productName}
                    style={{ width: "100%", height: "400px", objectFit: "contain", padding: "5px" }} />

                  <h5 className="card-title text-center mt-3">
                    {product.brand || "Sneakers"}
                  </h5>
                  <p className="card-text">{product.productName}</p>
                  <p><b>Brand:</b> {product.brand}<br />
                    <b>Category:</b> {product.category}</p>
                  <h6 className="Price">₹{Number(product.price).toFixed(2)}</h6>
                  <label className="mt-2"><b>Select Shoe Size:</b></label>
                  {sizeSelect("admin", index)}
                  {buttons(product, index, "admin")}
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
      <br />
    </div>
  );
}

export default Sneakers;
