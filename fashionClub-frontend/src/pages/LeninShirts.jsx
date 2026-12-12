
import React, { useState, useEffect } from "react";
import { useCart } from "./CartContext";
import { Link, useNavigate } from "react-router-dom";

const API = "http://localhost:8080";

const images = import.meta.glob("../assets/*", {
  eager: true, query: "?url", import: "default"
});

const getImage = name => {
  if (!name) return "";
  const file = Object.keys(images).find(path =>
    decodeURIComponent(path.split("/").pop()).trim().toLowerCase() === name.trim().toLowerCase()
  );
  return file ? images[file] : "";
};

const normalizeCategory = value =>
  (value || "").toLowerCase().replace(/[\s_-]/g, "").replace(/s$/, "");

const products = [
  { name: "Allen solly", description: "Cotton lenin shirts[chakras].", price: "₹1099.00", images: ["Allen solly[S-Creme-1].avif", "Allen solly[S-Creme-1.1].avif", "Allen solly[S-Creme-1.2].avif", "Allen solly[S-Creme-1.3].avif", "Allen solly[S-Creme-1.4].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Phases Of Moon].", price: "₹1099.00", images: ["Allen solly[S-Blue-2].avif", "Allen solly[S-Blue-2.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Kalyug].", price: "₹1099.00", images: ["Allen solly[S-Yellow-3].avif", "Allen solly[S-Yellow-3.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Dog-walker].", price: "₹1099.00", images: ["Allen solly[S-Creme-4].avif", "Allen solly[S-Creme-4.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Pearl White].", price: "₹999.00", images: ["Allen solly[S-White-5].avif", "Allen solly[S-White-5.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Russet Brown].", price: "₹999.00", images: ["Allen solly[S-Brown-6].avif", "Allen solly[S-Brown-6.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Ocean Blue].", price: "₹999.00", images: ["Allen solly[S-LiteGreen-7].avif", "Allen solly[S-LiteGreen-7.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Soft Pink].", price: "₹999.00", images: ["Allen solly[S-SoftPink-8].avif", "Allen solly[S-SoftPink-8.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Bold Black].", price: "₹999.00", images: ["Allen solly[S-Black-9].avif", "Allen solly[S-Black-9.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Golden Haze].", price: "₹999.00", images: ["Allen solly[S-Yellow-10].avif", "Allen solly[S-Yellow-10.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Merun].", price: "₹999.00", images: ["Allen solly[S-Merun-11].avif", "Allen solly[S-Merun-11.1].avif"] },
  { name: "Allen solly", description: "Cotton lenin shirts[Berry Purple].", price: "₹999.00", images: ["Allen solly[S-Purple-12].avif", "Allen solly[S-Purple-12.1].avif"] }
];

function LeninShirts() {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const [selectedSizes, setSelectedSizes] = useState({});
  const [backendProducts, setBackendProducts] = useState([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${API}/products`);
        if (!response.ok) throw new Error("Unable to load products");
        const data = await response.json();
        setBackendProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Product loading error:", error);
      }
    }
    loadProducts();
  }, []);

  const adminProducts = backendProducts.filter(product => {
    const category = normalizeCategory(product.category);
    const isLeninShirt = ["leninshirts", "lenin"].includes(category);
    const hasImage = product.image && product.image.trim() !== "";
    const alreadyExists = products.some(p =>
      p.images.some(image => image.trim().toLowerCase() === (product.image || "").trim().toLowerCase())
    );
    return isLeninShirt && hasImage && !alreadyExists;
  });

  async function handleAddToCart(product, index, type, buyNow = false) {
    const selectedSize = selectedSizes[`${type}-${index}`];
    if (!selectedSize) return alert("Please select a size");

    const isStatic = type === "static";
    const backendProduct = isStatic
      ? backendProducts.find(p => (p.image || "").trim().toLowerCase() === product.images[0].trim().toLowerCase())
      : product;

    if (!backendProduct || backendProduct.productId == null)
      return alert(isStatic ? "This product is not added in Admin Products yet." : "Product ID is missing");

    const cartProduct = {
      productId: backendProduct.productId,
      productName: backendProduct.productName || product.name,
      name: backendProduct.productName || product.name,
      description: isStatic ? product.description : product.productName,
      brand: backendProduct.brand || (isStatic ? product.name : undefined),
      category: backendProduct.category || (isStatic ? "Lenin-Shirts" : undefined),
      price: Number(backendProduct.price),
      image: backendProduct.image,
      size: selectedSize,
      stock: backendProduct.stock
    };

    const success = await addToCart(cartProduct);
    if (!success) return;
    if (buyNow) navigate("/cart");
    else alert("Product added to cart successfully!");
  }

  const categories = [
    { title: "TOPWEAR", links: [["Polo T-Shirt", "/polo-tshirt"], ["Lenin-Shirts", "/lenin-shirts"]] },
    { title: "BOTTOMWEAR", links: [["Jeans", "/jeans"]] },
    { title: "FOOTWEAR", links: [["Footwear", "/footwear"], ["Sneakers", "/sneakers"]] }
  ];

  function SizeSelect({ id }) {
    return (
      <select className="form-select mt-1" value={selectedSizes[id] || ""}
        onChange={e => setSelectedSizes(prev => ({ ...prev, [id]: e.target.value }))}>
        <option value="">Choose Size</option>
        {["S", "M", "L", "XL"].map(size => <option key={size} value={size}>{size}</option>)}
      </select>
    );
  }

  function CartButtons({ product, index, type }) {
    return (
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-danger flex-fill"
          onClick={() => handleAddToCart(product, index, type)}>Add to Cart</button>
        <button className="btn btn-success flex-fill"
          onClick={() => handleAddToCart(product, index, type, true)}>Buy Now</button>
      </div>
    );
  }

  return (
    <>
      <div className="header">
        <img src={getImage("logo.png")} className="logo" alt="Logo" />
        <div className="title">
          <h1>FASHION CLUB</h1>
          <p>Only for mens wear</p>
        </div>
      </div>

      <ul className="nav nav-tabs">
        <li className="nav-item">
          <Link className="nav-link" style={{ color: "#73090A" }} to="/"><b>Home</b></Link>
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

        {[["About", "/about"], ["Contact", "/contact"], [`Cart (${cartItems.length})`, "/cart"]].map(([name, path]) => (
          <li className="nav-item" key={path}>
            <Link className="nav-link" style={{ color: "#73090A" }} to={path}><b>{name}</b></Link>
          </li>
        ))}

        <Link to="/login" className="login-icon" title="Login">
          <i className="bi bi-person-circle"></i>
        </Link>
      </ul>

      <br />
      <h5 className="text-center">
        <b><span style={{ color: "#73090A", fontFamily: "Garamond" }}>LENIN-SHIRTS</span></b>
      </h5>
      <br />

      <div className="container-fluid">
        <div className="row row-cols-1 row-cols-md-4 g-4">

          {products.map((product, index) => (
            <div className="col" key={`static-${index}`}>
              <div className="card h-100">
                <div className="card-body">
                  <div id={`shirtSlide${index}`} className="carousel slide" data-bs-ride="false">
                    <div className="carousel-indicators">
                      {product.images.map((image, i) => (
                        <button key={i} type="button" data-bs-target={`#shirtSlide${index}`}
                          data-bs-slide-to={i} className={i === 0 ? "active" : ""}
                          aria-current={i === 0 ? "true" : undefined} aria-label={`Slide ${i + 1}`} />
                      ))}
                    </div>

                    <div className="carousel-inner text-center">
                      {product.images.map((image, i) => (
                        <div className={`carousel-item ${i === 0 ? "active" : ""}`} key={i}>
                          <img src={getImage(image)} className="card-img-top" alt={product.description} />
                        </div>
                      ))}
                    </div>

                    <button className="carousel-control-prev" type="button"
                      data-bs-target={`#shirtSlide${index}`} data-bs-slide="prev">
                      <span className="carousel-control-prev-icon"></span>
                      <span className="visually-hidden">Previous</span>
                    </button>
                    <button className="carousel-control-next" type="button"
                      data-bs-target={`#shirtSlide${index}`} data-bs-slide="next">
                      <span className="carousel-control-next-icon"></span>
                      <span className="visually-hidden">Next</span>
                    </button>
                  </div>

                  <h5 className="card-title text-center mt-3">{product.name}</h5>
                  <p className="card-text">{product.description}</p>
                  <h6 className="Price">{product.price}</h6>
                  <label className="mt-2"><b>Select Size:</b></label>
                  <SizeSelect id={`static-${index}`} />
                  <CartButtons product={product} index={index} type="static" />
                </div>
              </div>
            </div>
          ))}

          {adminProducts.map((product, index) => (
            <div className="col" key={`admin-${product.productId}`}>
              <div className="card h-100">
                <div className="card-body">
                  <div className="text-center">
                    <img src={`${API}/images/${encodeURIComponent(product.image)}`}
                      className="card-img-top" alt={product.productName}
                      onError={e => {
                        console.error("Image not found:", product.image);
                        e.currentTarget.style.display = "none";
                      }} />
                  </div>

                  <h5 className="card-title text-center mt-3">{product.brand}</h5>
                  <p className="card-text">{product.productName}</p>
                  <h6 className="Price">₹{Number(product.price).toFixed(2)}</h6>
                  <label className="mt-2"><b>Select Size:</b></label>
                  <SizeSelect id={`admin-${index}`} />
                  <CartButtons product={product} index={index} type="admin" />
                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </>
  );
}

export default LeninShirts;
