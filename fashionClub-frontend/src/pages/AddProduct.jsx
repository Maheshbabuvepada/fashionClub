
import React, { useEffect, useState } from "react";

const API = "http://localhost:8080";

const categorySizes = {
  "T-Shirts": ["S", "M", "L", "XL"],
  "Polo T-Shirts": ["S", "M", "L", "XL"],
  "Lenin Shirts": ["S", "M", "L", "XL"],
  Jeans: ["28", "30", "32", "34", "36"],
  Sneakers: ["6", "7", "8", "9"],
  Footwear: ["6", "7", "8", "9"]
};

function AddProduct() {
  const [product, setProduct] = useState({ productName: "", category: "", brand: "", price: "", image: "" });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [sizes, setSizes] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => imagePreviews.forEach((url) => URL.revokeObjectURL(url));
  }, [imagePreviews]);

  function handleChange(e) {
    const { name, value } = e.target;
    setProduct((previous) => ({ ...previous, [name]: value }));
    if (name === "category") setSizes((categorySizes[value] || []).map((size) => ({ size, stock: 0 })));
  }

  function validateImages(files) {
    const allowedExtensions = ["png", "jpg", "jpeg", "webp", "avif", "gif"];
    for (const file of files) {
      const extension = file.name.split(".").pop().toLowerCase();
      if (!allowedExtensions.includes(extension)) { alert("Please select valid image files only"); return false; }
      if (file.type && !file.type.startsWith("image/")) { alert("Please select only image files"); return false; }
      if (file.size > 10 * 1024 * 1024) { alert("Each image should be less than 10MB"); return false; }
    }
    return true;
  }

  function handleImagesChange(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (!validateImages(files)) { e.target.value = ""; return; }
    setImageFiles(files);
    setMainImageIndex(0);
    setImagePreviews(files.map((file) => URL.createObjectURL(file)));
  }

  function handleSizeStockChange(index, value) {
    setSizes((previous) => previous.map((item, i) => i === index ? { ...item, stock: Number(value) } : item));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!imageFiles.length) { alert("Please select product images"); return; }
    if (mainImageIndex < 0 || mainImageIndex >= imageFiles.length) { alert("Please select a Main Image"); return; }
    if (!sizes.length) { alert("Please select a product category"); return; }

    setSaving(true);

    try {
      const orderedFiles = [imageFiles[mainImageIndex], ...imageFiles.filter((file, index) => index !== mainImageIndex)];
      const formData = new FormData();
      formData.append("productName", product.productName);
      orderedFiles.forEach((file) => formData.append("files", file));

      const uploadResponse = await fetch(`${API}/upload-product-images`, { method: "POST", body: formData });
      if (!uploadResponse.ok) throw new Error(await uploadResponse.text() || "Image upload failed");

      const uploadData = await uploadResponse.json();
      if (!uploadData.images || !uploadData.images.length) throw new Error("Image upload response is invalid");

      const mainImageName = uploadData.images[0];
      const additionalImageNames = uploadData.images.slice(1);

      const response = await fetch(`${API}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...product, image: mainImageName, price: Number(product.price), stock: 0 })
      });

      if (!response.ok) throw new Error("Product not added");

      const savedProduct = await response.json();
      const productId = savedProduct.productId;
      if (productId == null) throw new Error("Product ID was not returned");

      if (additionalImageNames.length > 0) {
        const imageResponse = await fetch(`${API}/products/${productId}/images`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(additionalImageNames)
        });
        if (!imageResponse.ok) throw new Error("Product saved, but slider images could not be saved");
      }

      const sizeResponses = await Promise.all(sizes.map((item) => {
        const params = new URLSearchParams({ productId: String(productId), size: item.size, stock: String(item.stock) });
        return fetch(`${API}/product-sizes?${params}`, { method: "POST" });
      }));

      if (sizeResponses.some((res) => !res.ok)) throw new Error("Product saved, but some sizes could not be saved");

      alert("Product and all selected images added successfully!");

      setProduct({ productName: "", category: "", brand: "", price: "", image: "" });
      setImageFiles([]);
      setImagePreviews([]);
      setMainImageIndex(0);
      setSizes([]);
      const imageInput = document.getElementById("productImages");
      if (imageInput) imageInput.value = "";

    } catch (error) {
      alert(error.message || "Unable to add product");
      console.error(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-content admin-add-product">
      <h2>Add New Product</h2>
      <form onSubmit={handleSubmit}>

        <div className="product-information">
          <h3>Product Information</h3>
          <div className="add-form-grid">
            <div className="add-field"><label>Product Name</label><input type="text" name="productName" placeholder="Enter Product Name" value={product.productName} onChange={handleChange} required /></div>
            <div className="add-field"><label>Category</label><select name="category" value={product.category} onChange={handleChange} required><option value="">Select Category</option><option value="Polo T-Shirts">Polo T-Shirts</option><option value="Lenin Shirts">Lenin Shirts</option><option value="Jeans">Jeans</option><option value="Sneakers">Sneakers</option><option value="Footwear">Footwear</option></select></div>
            <div className="add-field"><label>Brand</label><input type="text" name="brand" placeholder="Enter Brand" value={product.brand} onChange={handleChange} required /></div>
            <div className="add-field"><label>Price (₹)</label><input type="number" name="price" placeholder="Enter Price" value={product.price} onChange={handleChange} min="0" step="0.01" required /></div>
          </div>
        </div>

        <h3>Select Product Images</h3>
        <div className="add-upload-box"><p><b>Upload Product Photos</b></p><p>Select multiple photos and choose your Main Image.</p><input type="file" id="productImages" accept="image/*" multiple onChange={handleImagesChange} required /></div>

        {imagePreviews.length > 0 && (
          <div className="add-image-grid">
            {imagePreviews.map((preview, index) => (
              <div key={index} className={`add-image-card ${mainImageIndex === index ? "main" : ""}`}>
                <img src={preview} alt={`Product ${index + 1}`} className="add-image-preview" />
                <p><b>{mainImageIndex === index ? "Main Image" : `Slider Image ${index}`}</b></p>
                <button type="button" className={`add-main-button ${mainImageIndex === index ? "selected" : ""}`} onClick={() => setMainImageIndex(index)} disabled={mainImageIndex === index}>{mainImageIndex === index ? "Main Image Selected" : "Make Main Image"}</button>
              </div>
            ))}
          </div>
        )}

        <h3>Available Sizes & Stock</h3>
        {sizes.length === 0 ? <p>Please select a product category first.</p> : (
          <div className="add-stock-grid">
            {sizes.map((item, index) => (
              <div className="add-stock-item" key={item.size}><label>Size: {item.size}</label><input type="number" min="0" placeholder={`Stock for ${item.size}`} value={item.stock} onChange={(e) => handleSizeStockChange(index, e.target.value)} required /></div>
            ))}
          </div>
        )}

        <button type="submit" disabled={saving}>{saving ? "Uploading & Adding..." : "Add Product"}</button>
      </form>
    </div>
  );
}

export default AddProduct;
