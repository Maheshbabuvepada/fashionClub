
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext";

const API = "http://localhost:8080";

const images = import.meta.glob("../assets/*", {
  eager: true, query: "?url", import: "default"
});

function getImage(name) {
  if (!name) return "";
  return Object.entries(images).find(([path]) =>
    path.split("/").pop().toLowerCase() === name.trim().toLowerCase()
  )?.[1] || "";
}

const normalizeCategory = value =>
  (value || "").toLowerCase().replace(/[\s_-]/g, "").replace(/s$/, "");

const products = [
  { image: "Highlander[T-Blue-1].webp", description: "Highlander Navy Striped Relaxed-Fit Cotton polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-Blue-2].webp", description: "Highlander Emrald Green Relaxed-Fit Cotton-Blend polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-Blue-3].webp", description: "Highlander Emrald Navy-Blue Blocked-Relaxed-Fit polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-Brownwhite-4].webp", description: "Highlander Brown Relaxed-Fit Cotton-Blend polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-Blue-5].webp", description: "Highlander Navy Textured Relaxed-Fit polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-White-6].webp", description: "Highlander White Textured Relaxed-Fit polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-SeaGreen-7].webp", description: "Highlander Sage Textured Relaxed-Fit polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-White-8].webp", description: "Highlander Off-White Self-Striped Slim-Fit Cotton-Blend polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-DarkGreen-9].webp", description: "Highlander Green Solid Relaxed-Fit Cotton polo T-shirt.", price: "699.00" },
  { image: "Highlander[T-Blue-10].webp", description: "Highlander Navy Solid Relaxed-Fit Cotton polo T-shirt.", price: "699.00" },
  { image: "Highlander[T-Purple-11].webp", description: "Highlander Lilac Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-IceBlue-12].webp", description: "Highlander Light Blue Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "450.00" },
  { image: "Highlander[T-Beige-13].webp", description: "Highlander White Textured Relaxed-Fit Polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-Brown-14].webp", description: "Highlander Dark Brown Relaxed-Fit Quarter-Zip Cotton-Blend Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Blue-15].webp", description: "Highlander Navy Knit-Textured Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-LightGreen-16].webp", description: "Highlander Self-Textured Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "499.00" },
  { image: "Highlander[T-White-17].webp", description: "Highlander Off-White Knit-Textured Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Black-18].webp", description: "Highlander Black Text-Detail Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-BlueWhite-19].webp", description: "Highlander Off-White Striped Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-CremeLightGreen-20].webp", description: "Highlander Teal-Striped Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Creme-21].webp", description: "Highlander Green Checkered Relaxed-Fit Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Black-22].webp", description: "Highlander Black Text-Design OverSized-Fit Cotton Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Creme-23].webp", description: "Highlander Taupe Color-Blocked Relaxed-Fit Cotton Polo T-shirt.", price: "599.00" },
  { image: "Highlander[T-Black-24].webp", description: "Highlander Black Striped Relaxed-Fit Cotton-Blend Polo T-shirt.", price: "599.00" }
];

function ProductImageSlider({ product }) {
  const [additionalImages, setAdditionalImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const productId = product.backendProduct?.productId;
  const isDynamic = product.isDynamic;

  useEffect(() => {
    let isMounted = true;
    setCurrentIndex(0);
    setAdditionalImages([]);
    setImageError(false);

    if (!isDynamic || !productId)
      return () => { isMounted = false; };

    async function loadImages() {
      try {
        const response = await fetch(`${API}/products/${productId}/images`);
        if (!response.ok) throw new Error("Unable to load additional images");
        const data = await response.json();

        if (isMounted)
          setAdditionalImages(Array.isArray(data)
            ? data.map(item => item.imageName).filter(Boolean) : []);
      } catch (error) {
        console.error("Additional image loading error:", error);
      }
    }

    loadImages();
    return () => { isMounted = false; };
  }, [productId, isDynamic]);

  const allImages = [product.image, ...additionalImages].filter(Boolean);
  const currentImage = allImages[currentIndex];
  const imageUrl = getImage(currentImage) ||
    (isDynamic ? `${API}/images/${encodeURIComponent(currentImage || "")}` : "");

  function changeImage(direction) {
    setImageError(false);
    setCurrentIndex(i => (i + direction + allImages.length) % allImages.length);
  }

  const arrowStyle = {
    position: "absolute", top: "50%", transform: "translateY(-50%)",
    border: "none", borderRadius: "50%", background: "#4D252B",
    color: "white", padding: "8px 12px", cursor: "pointer"
  };

  return (
    <div style={{
      position: "relative", width: "100%", height: "280px",
      display: "flex", alignItems: "center", justifyContent: "center",
      overflow: "hidden"
    }}>
      {currentImage && imageUrl && !imageError ? (
        <img src={imageUrl} alt={product.description}
          onError={() => setImageError(true)}
          style={{ width: "100%", height: "280px", objectFit: "contain", padding: "10px" }}
        />
      ) : (
        <div style={{ color: "#777", textAlign: "center" }}>Image not available</div>
      )}

      {allImages.length > 1 && <>
        <button type="button" aria-label="Previous image"
          onClick={() => changeImage(-1)}
          style={{ ...arrowStyle, left: "8px" }}>❮</button>

        <button type="button" aria-label="Next image"
          onClick={() => changeImage(1)}
          style={{ ...arrowStyle, right: "8px" }}>❯</button>

        <span style={{
          position: "absolute", bottom: "5px", background: "#4D252B",
          color: "white", padding: "3px 10px", borderRadius: "10px",
          fontSize: "12px"
        }}>
          {currentIndex + 1} / {allImages.length}
        </span>
      </>}
    </div>
  );
}

function PoloTshirt() {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const [selectedSizes, setSelectedSizes] = useState({});
  const [backendProducts, setBackendProducts] = useState([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${API}/products`);
        if (!response.ok) throw new Error("Products loading failed");
        setBackendProducts(await response.json());
      } catch (error) {
        console.error("Product loading error:", error);
      }
    }
    loadProducts();
  }, []);

  const existingImageNames = products.map(p => p.image.trim().toLowerCase());

  const existingProducts = products.map(product => ({
    ...product,
    isDynamic: false,
    backendProduct: backendProducts.find(p =>
      (p.image || "").trim().toLowerCase() === product.image.trim().toLowerCase()
    )
  }));

  const newProducts = backendProducts
    .filter(p => normalizeCategory(p.category) === normalizeCategory("Polo T-Shirt") &&
      (p.image || "").trim() !== "" &&
      !existingImageNames.includes(p.image.trim().toLowerCase()))
    .map(product => ({
      image: product.productName === "The Bunny.avif" ? "The Bunny.avif" : product.image,
      description: product.productName,
      price: product.price,
      isDynamic: true,
      backendProduct: product
    }));

  const displayProducts = [...existingProducts, ...newProducts];

  async function handleAddToCart(product, index, buyNow = false) {
    const selectedSize = selectedSizes[index];
    if (!selectedSize) return alert("Please select a size");

    const backendProduct = product.backendProduct ||
      backendProducts.find(p =>
        (p.image || "").trim().toLowerCase() === product.image.trim().toLowerCase()
      );

    if (!backendProduct || backendProduct.productId == null)
      return alert("This product is not added in Admin Products yet. Please add it from Admin first.");

    const cartProduct = {
      productId: backendProduct.productId,
      productName: backendProduct.productName,
      name: backendProduct.productName,
      description: product.description,
      brand: backendProduct.brand,
      category: backendProduct.category,
      price: Number(backendProduct.price),
      image: backendProduct.image,
      size: selectedSize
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

  return (
    <div>
      <div className="header">
        <img src={getImage("logo.png")} className="logo" alt="Fashion Club Logo" />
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

        {[["About", "/about"], ["Contact", "/contact"], [`Cart (${cartItems.length})`, "/cart"]].map(([name, path]) => (
          <li className="nav-item" key={path}>
            <Link className="nav-link" to={path} style={{ color: "#73090A" }}><b>{name}</b></Link>
          </li>
        ))}

        <Link to="/login" className="login-icon" title="Login">
          <i className="bi bi-person-circle"></i>
        </Link>
      </ul>

      <br />
      <h5 className="text-center">
        <b><span style={{ color: "#73090A", fontFamily: "Garamond" }}>POLO T-SHIRTS</span></b>
      </h5>
      <br />

      <div className="container-fluid">
        <div className="row row-cols-1 row-cols-md-4 g-4">
          {displayProducts.map((product, index) => (
            <div className="col" key={product.backendProduct?.productId || product.image}>
              <div className="card h-100">
                <ProductImageSlider product={product} />

                <div className="card-body text-center">
                  <h5 className="card-title">
                    {product.isDynamic ? product.backendProduct.brand : "Highlander"}
                  </h5>

                  <p className="card-text">{product.description}</p>
                  <p>Brand: {product.isDynamic ? product.backendProduct.brand : "Highlander"}</p>
                  <p>Category: Polo T-Shirt</p>

                  <label><b>Select Size:</b></label>
                  <select className="form-select mt-2"
                    value={selectedSizes[index] || ""}
                    onChange={e => setSelectedSizes(prev => ({ ...prev, [index]: e.target.value }))}>
                    <option value="">Choose Size</option>
                    {["S", "M", "L", "XL"].map(size =>
                      <option key={size} value={size}>{size}</option>
                    )}
                  </select>

                  <p className="mt-2">Stock: Available</p>
                  <h6 className="Price">₹{product.price}</h6>

                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-danger flex-fill"
                      onClick={() => handleAddToCart(product, index)}>Add to Cart</button>
                    <button className="btn btn-success flex-fill"
                      onClick={() => handleAddToCart(product, index, true)}>Buy Now</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PoloTshirt;
