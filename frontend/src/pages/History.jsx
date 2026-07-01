import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatRupiah, api } from "../lib/api.js";
import { LoadingState, ErrorState } from "../components/States.jsx";

export default function History() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!user) return;

    async function fetchHistory() {
      try {
        const { data } = await api.get(`/orders/user/${user.id}`);
        setOrders(data.orders || []);
        setStatus("success");
      } catch (error) {
        console.error("Gagal mengambil histori:", error);
        setStatus("error");
      }
    }

    fetchHistory();
  }, [user]);

  if (status === "loading") return <LoadingState label="Memuat riwayat pesananmu..." />;

  if (status === "error") {
    return (
      <ErrorState 
        message="Gagal memuat riwayat pesanan." 
        onRetry={() => window.location.reload()} 
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <div className="mb-8 flex items-center gap-3">
        <Link to="/" className="grid h-10 w-10 place-items-center rounded-full bg-paper text-ink/70 shadow-ticket transition hover:bg-cream">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="flex items-center gap-2 font-display text-3xl font-bold text-ink">
          <HistoryIcon className="text-chili" /> Riwayat Pesanan
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-paper py-16 text-center shadow-ticket">
          <p className="font-body text-ink/60">Kamu belum pernah memesan apa pun.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-full bg-chili px-5 py-2.5 font-body text-sm font-semibold text-paper hover:bg-chili-dark"
          >
            Mulai Pesan Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-col rounded-3xl bg-paper p-6 shadow-ticket">
              <div className="mb-4 flex items-start justify-between border-b border-line pb-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wide text-leaf/70">
                    CM-{order.id}
                  </p>
                  <p className="mt-1 font-body text-sm font-medium text-ink">
                    {new Date(order.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                  order.status === 'completed' ? 'bg-leaf/10 text-leaf' :
                  order.status === 'cancelled' ? 'bg-chili/10 text-chili' :
                  'bg-gold/20 text-gold-dark'
                }`}>
                  {order.status}
                </span>
              </div>

              <div className="flex-1 space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between">
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">
                        {item.food_name}
                      </p>
                      <p className="font-body text-xs text-ink/60">
                        {item.qty} x {formatRupiah(item.price)}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-semibold text-ink">
                      {formatRupiah(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="ticket-edge my-4 opacity-50" />

              <div className="flex items-center justify-between pt-2">
                <span className="font-body text-sm font-medium text-ink/70">Total Belanja</span>
                <span className="font-mono text-lg font-bold text-chili">
                  {formatRupiah(order.total_price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
