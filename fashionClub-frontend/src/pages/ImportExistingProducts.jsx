import React, { useState } from "react";
import { existingProducts } from "../Data/existingProducts";

const API = "http://localhost:8080";

export default function ImportExistingProducts() {
  const [message, setMessage] = useState("Ready to import existing category products.");
  const [loading, setLoading] = useState(false);

  async function importProducts() {
    if (!window.confirm(`Import ${existingProducts.length} existing products? Products with an image already in the database will be skipped.`)) return;
    setLoading(true);
    setMessage("Importing products...");
    try {
      const response = await fetch(`${API}/admin/products/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(existingProducts)
      });
      const text = await response.text();
      if (!response.ok) throw new Error(text || `HTTP ${response.status}`);
      const imported = text ? JSON.parse(text) : [];
      setMessage(`Import completed. Newly imported: ${Array.isArray(imported) ? imported.length : 0}. Open /admin/products to verify.`);
    } catch (error) {
      setMessage(`Import failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", padding: 24, fontFamily: "Arial" }}>
      <h2>Import Existing Fashion Club Products</h2>
      <p>Products found in category pages: <b>{existingProducts.length}</b></p>
      <p>Categories: Polo T-Shirts (24), Lenin Shirts (12), Jeans (12), Sneakers (12), Footwear (30).</p>
      <p>Existing database products with the same primary image are skipped. Size stock starts at zero. No image upload is required.</p>
      <button onClick={importProducts} disabled={loading} style={{ padding: "12px 20px", background: "#4D252B", color: "white", border: 0, cursor: "pointer" }}>{loading ? "Importing..." : "Import Existing Products"}</button>
      <p style={{ marginTop: 20 }}>{message}</p>
    </div>
  );
}
