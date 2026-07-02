import { useEffect, useState } from "react";
import { ref, onValue, update } from "firebase/database";
import { db } from "../firebase";
import Navbar from "../components/Navbar";

function PharmacyDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const ordersRef = ref(db, "medicineOrders");

    onValue(ordersRef, (snapshot) => {
      const data = snapshot.val() || {};
      const orderList = Object.entries(data)
        .map(([id, order]) => ({ id, ...order }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      setOrders(orderList);
    });
  }, []);

  const updateOrderStatus = async (id, status) => {
    await update(ref(db, `medicineOrders/${id}`), {
      status
    });
  };

  return (
    <div style={{ fontFamily: "Arial", background: "#f7fbff", minHeight: "100vh" }}>
      <Navbar title="Pharmacy Dashboard" />

      <div style={{ padding: "40px", maxWidth: "1000px", margin: "0 auto" }}>
        <h2 style={{ color: "#1976d2" }}>Medicine Orders</h2>

        {orders.length === 0 ? (
          <p>No medicine orders.</p>
        ) : (
          orders.map((order) => {
            const status = order.status || "Pending";
            const cardStyle = {
              background:
                status === "Delivered"
                  ? "#e8f5e9"
                  : status === "Ready"
                  ? "#fffde7"
                  : "white",
              padding: "20px",
              marginTop: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
            };

            return (
              <div key={order.id} style={cardStyle}>
                <p><strong>Patient:</strong> {order.patientName}</p>
                <p><strong>Patient ID:</strong> {order.patientId}</p>
                <p><strong>Medicine:</strong> {order.medicine}</p>
                <p><strong>Dosage:</strong> {order.dosage}</p>
                <p><strong>Order Status:</strong> {status}</p>

                <div style={{ marginTop: "10px" }}>
                  <button onClick={() => updateOrderStatus(order.id, "Ready")} style={{ padding: "10px 14px", background: "#1976d2", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>Mark Ready</button>
                  <button onClick={() => updateOrderStatus(order.id, "Delivered")} style={{ marginLeft: "10px", padding: "10px 14px", background: "#4caf50", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>Mark Delivered</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default PharmacyDashboard;