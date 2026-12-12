
import React, { useEffect, useState } from "react";

const API = "http://localhost:8080";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const customer = JSON.parse(localStorage.getItem("customer") || "null");

  useEffect(() => {
    if (!customer?.customerId) {
      setLoading(false);
      return;
    }

    fetch(`${API}/orders/customer/${customer.customerId}`)
      .then(res => {
        if (!res.ok) throw new Error("Unable to load orders");
        return res.json();
      })
      .then(data => setOrders(data))
      .catch(error => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container py-5">
      <h2 className="mb-4">My Orders</h2>

      {!customer?.customerId && <p>Please login to view your orders.</p>}
      {loading && <p>Loading orders...</p>}

      {!loading && customer?.customerId && orders.length === 0 && (
        <p>You have not placed any orders yet.</p>
      )}

      {orders.map(order => (
        <div className="card p-3 mb-3" key={order.orderId}>
          <h5>Order #{order.orderId}</h5>
          <p>Order Date: {order.orderDate}</p>
          <p>Total: ₹{order.totalAmount}</p>
          <p>Status: {order.orderStatus}</p>
          <p>Payment: Cash on Delivery</p>
        </div>
      ))}
    </div>
  );
}

export default MyOrders;
