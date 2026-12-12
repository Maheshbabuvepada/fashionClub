
import React, { useEffect, useState } from "react";

const API = "http://localhost:8080";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API}/orders`);
      if (!response.ok) throw new Error("Failed to fetch orders");
      setOrders(await response.json());
    } catch (error) {
      console.error(error);
      alert("Orders could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      const response = await fetch(
        `${API}/orders/${orderId}/status?status=${status}`,
        { method: "PUT" }
      );

      if (!response.ok) throw new Error("Status update failed");

      alert("Order status updated!");
      fetchOrders();
    } catch (error) {
      alert("Unable to update order status.");
    }
  };

  if (loading)
    return <h3 className="text-center mt-5">Loading Orders...</h3>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Customer Orders</h2>

      {!orders.length ? (
        <p>No orders found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead className="table-dark">
              <tr>
                {["Order ID", "Customer ID", "Date", "Total Amount", "Payment", "Order Status"].map(
                  (heading) => <th key={heading}>{heading}</th>
                )}
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId}>
                  <td>{order.orderId}</td>
                  <td>{order.customerId}</td>
                  <td>{order.orderDate || "-"}</td>
                  <td>₹{order.totalAmount}</td>
                  <td>Cash on Delivery</td>
                  <td>
                    <select
                      className="form-select"
                      value={order.orderStatus || "PENDING"}
                      onChange={(e) => updateStatus(order.orderId, e.target.value)}
                    >
                      {["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                        (status) => (
                          <option key={status} value={status}>
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                          </option>
                        )
                      )}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
