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
    <div className="hero-shell">
      <Navbar title="Pharmacy Dashboard" />

      <div className="page-container">
        <div className="page-header">
          <div>
            <p className="page-subtitle">Process pharmacy orders with speed and clarity.</p>
            <h1 className="page-title">Pharmacy Hub</h1>
          </div>
        </div>

        <div className="dashboard-grid">
          {orders.length === 0 ? (
            <div className="page-card page-card-wide">
              <p>No medicine orders.</p>
            </div>
          ) : (
            orders.map((order) => {
              const status = order.status || "Pending";
              return (
                <div key={order.id} className={`order-card ${status === "Delivered" ? "status-delivered" : status === "Ready" ? "status-ready" : "status-pending"}`}>
                  <p><strong>Patient:</strong> {order.patientName}</p>
                  <p><strong>Patient ID:</strong> {order.patientId}</p>
                  <p><strong>Medicine:</strong> {order.medicine}</p>
                  <p><strong>Dosage:</strong> {order.dosage}</p>
                  <p><strong>Status:</strong> {status}</p>

                  <div className="form-actions button-group">
                    <button className="btn-secondary" onClick={() => updateOrderStatus(order.id, "Ready")} type="button">
                      Mark Ready
                    </button>
                    <button className="btn-primary" onClick={() => updateOrderStatus(order.id, "Delivered")} type="button">
                      Mark Delivered
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default PharmacyDashboard;
