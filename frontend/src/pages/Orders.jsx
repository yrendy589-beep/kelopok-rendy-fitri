import { useEffect, useState } from "react";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [printOrder, setPrintOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/admin/orders");
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      alert("Gagal mengambil data pesanan");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `http://localhost:4000/api/admin/orders/${orderId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) throw new Error("Update gagal");
      alert("Status pesanan berhasil diupdate");
      fetchOrders();
    } catch (error) {
      console.error("Error:", error);
      alert("Gagal mengupdate status");
    }
  };

  const handlePrint = (order) => {
    setPrintOrder(order);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  if (loading) return <div className="p-8">Memuat pesanan...</div>;

  return (
    <>
      {/* Area Struk Khusus Cetak (Hanya terlihat saat Ctrl+P) */}
      {printOrder && (
        <div className="hidden print:block" style={{fontFamily: "'Courier New', Courier, monospace", maxWidth: "320px", margin: "0 auto", padding: "24px 20px"}}>
          
          {/* Header Toko */}
          <div style={{textAlign: "center", borderBottom: "2px dashed #000", paddingBottom: "12px", marginBottom: "12px"}}>
            <h1 style={{fontSize: "22px", fontWeight: "900", letterSpacing: "3px", margin: 0}}>CARIMAKAN</h1>
            <p style={{fontSize: "11px", margin: "4px 0 0"}}>🍜 Warung Digital Terpercaya</p>
            <p style={{fontSize: "10px", margin: "2px 0 0", color: "#555"}}>Jl. Digital No. 1, Indonesia</p>
          </div>

          {/* Info Pesanan */}
          <div style={{marginBottom: "12px", fontSize: "11px"}}>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>No. Pesanan</span>
              <span style={{fontWeight: "bold"}}>CM-{printOrder.id}</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>Tanggal</span>
              <span>{new Date(printOrder.created_at).toLocaleDateString("id-ID")}</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>Waktu</span>
              <span>{new Date(printOrder.created_at).toLocaleTimeString("id-ID", {hour: "2-digit", minute: "2-digit"})}</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>Kasir</span>
              <span>Admin</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>Pelanggan</span>
              <span>{printOrder.user_name}</span>
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
              <span>Metode Bayar</span>
              <span style={{fontWeight: "bold"}}>{printOrder.notes || "-"}</span>
            </div>
          </div>

          {/* Garis Pembatas */}
          <div style={{borderTop: "1px dashed #000", marginBottom: "10px"}} />

          {/* Header Tabel Item */}
          <div style={{display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: "bold", marginBottom: "6px"}}>
            <span style={{flex: 3}}>Item</span>
            <span style={{flex: 1, textAlign: "center"}}>Qty</span>
            <span style={{flex: 2, textAlign: "right"}}>Subtotal</span>
          </div>
          <div style={{borderTop: "1px solid #000", marginBottom: "8px"}} />

          {/* Daftar Item */}
          <div style={{marginBottom: "10px", fontSize: "11px"}}>
            {printOrder.items.map((item, index) => (
              <div key={item.id} style={{marginBottom: "6px"}}>
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "flex-start"}}>
                  <span style={{flex: 3}}>{index + 1}. {item.food_name}</span>
                  <span style={{flex: 1, textAlign: "center"}}>{item.qty}</span>
                  <span style={{flex: 2, textAlign: "right"}}>Rp {item.subtotal.toLocaleString()}</span>
                </div>
                <div style={{fontSize: "10px", color: "#555", marginLeft: "12px"}}>
                  @ Rp {item.price.toLocaleString()} / pcs
                </div>
              </div>
            ))}
          </div>

          {/* Garis sebelum Total */}
          <div style={{borderTop: "2px solid #000", marginBottom: "8px"}} />

          {/* Total */}
          <div style={{display: "flex", justifyContent: "space-between", fontWeight: "900", fontSize: "14px", marginBottom: "16px"}}>
            <span>TOTAL BAYAR</span>
            <span>Rp {printOrder.total_price.toLocaleString()}</span>
          </div>

          {/* Status */}
          <div style={{textAlign: "center", fontSize: "11px", marginBottom: "4px"}}>
            <span style={{border: "1px solid #000", padding: "2px 12px", borderRadius: "20px", textTransform: "uppercase", fontWeight: "bold", letterSpacing: "2px"}}>
              {printOrder.status === "completed" ? "LUNAS" : printOrder.status === "cancelled" ? "BATAL" : "PENDING"}
            </span>
          </div>

          {/* Garis bawah */}
          <div style={{borderTop: "2px dashed #000", marginTop: "16px", paddingTop: "12px", textAlign: "center", fontSize: "10px"}}>
            <p style={{margin: "2px 0", fontWeight: "bold"}}>Terima kasih telah memesan!</p>
            <p style={{margin: "2px 0"}}>Simpan struk ini sebagai bukti pembayaran.</p>
            <p style={{margin: "8px 0 0", color: "#777"}}>— CariMakan © 2026 —</p>
          </div>
        </div>
      )}

      {/* Tampilan Dasbor Normal (Disembunyikan saat mencetak) */}
      <div className={`orders-section ${printOrder ? 'print:hidden' : ''}`}>
        <h2>Daftar Pesanan ({orders.length})</h2>

      {orders.length === 0 ? (
        <p className="no-data">Belum ada pesanan</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Pesanan #{order.id}</h3>
                  <p className="customer">
                    {order.user_name} ({order.user_email})
                  </p>
                  <p className="date">
                    {new Date(order.created_at).toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="order-meta">
                  <div className="total">
                    <p>Total</p>
                    <p className="amount">
                      Rp {order.total_price.toLocaleString()}
                    </p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value)
                    }
                    className={`status-select status-${order.status}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Batal</option>
                  </select>
                  <button
                    onClick={() => handlePrint(order)}
                    className="ml-3 rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-ink transition hover:bg-gold-light"
                  >
                    Cetak Struk
                  </button>
                </div>
              </div>

              <div className="order-items">
                <h4>Item Pesanan:</h4>
                {order.items.map((item) => (
                  <div key={item.id} className="order-item">
                    <span>{item.food_name}</span>
                    <span>
                      {item.qty} x Rp {item.price.toLocaleString()}
                    </span>
                    <span className="subtotal">
                      Rp {item.subtotal.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {order.notes && (
                <div className="order-notes">
                  <p>
                    <strong>Catatan:</strong> {order.notes}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      </div>
    </>
  );
}
