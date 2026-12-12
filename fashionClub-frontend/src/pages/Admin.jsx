
import React, { useState } from "react";

const API = "http://localhost:8080";

const initialProduct = {
  productName: "",
  category: "",
  brand: "",
  size: "",
  price: "",
  stock: 0,
};

function Admin() {
  const [product, setProduct] = useState(initialProduct);
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setProduct({ ...product, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (!image) {
        setMessage("Please select an image");
        return;
      }

      const formData = new FormData();
      formData.append("file", image);

      const uploadResponse = await fetch(`${API}/upload-image`, {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) throw new Error("Image upload failed");

      const uploadData = await uploadResponse.json();

      const productResponse = await fetch(`${API}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...product,
          price: Number(product.price),
          stock: Number(product.stock),
          image: uploadData.image,
        }),
      });

      if (!productResponse.ok) throw new Error("Product save failed");

      setMessage("Product added successfully!");
      setProduct(initialProduct);
      setImage(null);
      e.target.reset();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const fields = [
    ["productName", "Product Name", "text"],
    ["category", "Category", "text"],
    ["brand", "Brand", "text"],
    ["size", "Size", "text"],
    ["price", "Price", "number"],
    ["stock", "Stock", "number"],
  ];

  return (
    <div className="container mt-5">
      <h2>Add Product</h2>

      <form onSubmit={handleSubmit}>
        {fields.map(([name, placeholder, type]) => (
          <input
            key={name}
            className="form-control mb-3"
            type={type}
            name={name}
            placeholder={placeholder}
            value={product[name]}
            onChange={handleChange}
            required
          />
        ))}

        <label className="form-label">Choose Product Image</label>
        <input
          className="form-control mb-3"
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          required
        />

        <button className="btn btn-dark" type="submit">
          Add Product
        </button>
      </form>

      <p className="mt-3">{message}</p>
    </div>
  );
}

export default Admin;
