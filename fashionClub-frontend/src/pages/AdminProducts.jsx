
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../MyStyle.css";

const API = "http://localhost:8080";
const categories = ["Polo T-Shirts", "Lenin Shirts", "Jeans", "Sneakers", "Footwear"];
const images = import.meta.glob("../assets/*", { eager: true, query: "?url", import: "default" });

function getImage(fileName) {
  if (!fileName) return "";
  const image = Object.entries(images).find(([path]) => decodeURIComponent(path.split("/").pop()).trim().toLowerCase() === fileName.trim().toLowerCase());
  return image ? image[1] : "";
}

const normalize = value => (value || "").toLowerCase().replace(/[\s_-]/g, "").replace(/s$/, "");

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editProduct, setEditProduct] = useState(null);
  const [stockInput, setStockInput] = useState({});

  const loadProducts = async () => {
    try {
      setLoading(true);
      setMessage("");
      const [productResponse, sizeResponse] = await Promise.all([fetch(`${API}/admin/products`), fetch(`${API}/product-sizes`)]);
      if (!productResponse.ok) throw new Error("Products load avvaledu");
      if (!sizeResponse.ok) throw new Error("Product sizes load avvaledu");
      setProducts(await productResponse.json());
      setSizes(await sizeResponse.json());
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const filteredProducts = products.filter(product => normalize(product.category) === normalize(category));
  const getProductSizes = productId => sizes.filter(item => item.product?.productId === productId);
  const getProductImage = fileName => getImage(fileName) || (fileName ? `${API}/images/${encodeURIComponent(fileName)}` : "");

  const handleStockChange = async (sizeId, action) => {
    const amount = Number(stockInput[sizeId]);
    if (!Number.isInteger(amount) || amount <= 0) return alert("Please enter a valid stock quantity.");
    const change = action === "increase" ? amount : -amount;
    try {
      const response = await fetch(`${API}/product-sizes/${sizeId}?stock=${change}`, { method: "PUT" });
      if (!response.ok) throw new Error(await response.text() || "Stock update failed");
      setStockInput(previous => ({ ...previous, [sizeId]: "" }));
      await loadProducts();
      alert(action === "increase" ? "Stock increased successfully" : "Stock decreased successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = async event => {
    event.preventDefault();
    try {
      const response = await fetch(`${API}/products/${editProduct.productId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editProduct) });
      if (!response.ok) throw new Error(await response.text() || "Product update failed");
      setEditProduct(null);
      await loadProducts();
      alert("Product updated successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async productId => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const response = await fetch(`${API}/products/${productId}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await response.text() || "Product delete failed");
      await loadProducts();
      alert("Product deleted successfully");
    } catch (error) {
      alert("Delete failed: " + error.message);
    }
  };

  if (sessionStorage.getItem("adminLoggedIn") !== "true") return <div><h2>Please login as Admin</h2><Link to="/admin-login">Admin Login</Link></div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Manage Products</h2>
      <Link to="/add-product" className="btn btn-success mb-4">+ Add New Product</Link>
      <h5>Select Category</h5>
      <div className="d-flex flex-wrap gap-2 mb-4">{categories.map(item => <button key={item} className={`btn ${category === item ? "btn-danger" : "btn-outline-dark"}`} onClick={() => setCategory(item)}>{item}</button>)}</div>
      {message && <p className="text-danger">{message}</p>}
      {loading ? <h5>Loading products...</h5> : !category ? <h5>Please select a category</h5> : (
        <>
          <h3 className="mb-3">{category}</h3>
          {filteredProducts.length === 0 ? <h5>No products found in this category.</h5> : (
            <div className="table-responsive">
              <table className="table table-bordered table-striped align-middle">
                <thead><tr><th>Image</th><th>Product Name</th><th>Brand</th><th>Price</th><th>Size / Stock</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredProducts.map(product => {
                    const productSizes = getProductSizes(product.productId);
                    const imageSrc = getProductImage(product.image);
                    return (
                      <tr key={product.productId}>
                        <td>{imageSrc ? <img src={imageSrc} alt={product.productName} style={{ width: "85px", height: "85px", objectFit: "contain" }} onError={e => { e.currentTarget.style.display = "none"; }} /> : "No Image"}</td>
                        <td>{product.productName}</td><td>{product.brand}</td><td>₹{product.price}</td>
                        <td>{productSizes.length ? productSizes.map(item => (
                          <div key={item.id} className="border rounded p-2 mb-2">
                            <strong>{item.size} - Stock: {item.stock}</strong>
                            <input type="number" min="1" className="form-control my-2" placeholder="Enter quantity" value={stockInput[item.id] || ""} onChange={e => setStockInput(previous => ({ ...previous, [item.id]: e.target.value }))} />
                            <div className="d-flex flex-wrap gap-2">
                              <button className="btn btn-success btn-sm" onClick={() => handleStockChange(item.id, "increase")}>+ Increase</button>
                              <button className="btn btn-warning btn-sm" onClick={() => handleStockChange(item.id, "decrease")}>- Decrease</button>
                            </div>
                          </div>
                        )) : <span>No size stock available</span>}</td>
                        <td><button className="btn btn-primary btn-sm mb-2" onClick={() => setEditProduct({ ...product })}>Edit</button><br /><button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.productId)}>Delete</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {editProduct && (
        <div className="card p-4 mt-4 mb-4">
          <h3>Edit Product</h3>
          <form onSubmit={handleEdit}>
            <label>Product Name</label><input className="form-control mb-3" value={editProduct.productName || ""} onChange={e => setEditProduct({ ...editProduct, productName: e.target.value })} required />
            <label>Category</label><select className="form-control mb-3" value={editProduct.category || ""} onChange={e => setEditProduct({ ...editProduct, category: e.target.value })} required>{categories.map(item => <option key={item} value={item}>{item}</option>)}</select>
            <label>Brand</label><input className="form-control mb-3" value={editProduct.brand || ""} onChange={e => setEditProduct({ ...editProduct, brand: e.target.value })} required />
            <label>Price</label><input type="number" min="0" step="0.01" className="form-control mb-3" value={editProduct.price || ""} onChange={e => setEditProduct({ ...editProduct, price: e.target.value })} required />
            <button type="submit" className="btn btn-success me-2">Save Changes</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditProduct(null)}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
