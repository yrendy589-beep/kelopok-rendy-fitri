import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatRupiah } from "../lib/api.js";
import { LoadingState } from "../components/States.jsx";

export default function Cart() {
  const { items, loading, totalPrice, updateQty, removeFromCart, clearCart } =
    useCart();
  const { user, isAdmin } = useAuth();
  const [receipt, setReceipt] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [selectedBank, setSelectedBank] = useState(""); // "BSI" | "BNI" | "BRI"

  const banks = [
    {
      id: "BSI",
      name: "Bank BSI",
      noRek: "7123456789",
      atas: "Rendy Dwi Prayoga",
      color: "#00813A",
    },
    {
      id: "BNI",
      name: "Bank BNI",
      noRek: "0987654321",
      atas: "Rendy Dwi Prayoga",
      color: "#F47920",
    },
    {
      id: "BRI",
      name: "Bank BRI",
      noRek: "1234567890",
      atas: "Rendy Dwi Prayoga",
      color: "#00529B",
    },
  ];

  const handleCheckout = async () => {
    if (items.length === 0 || !user) return;
    if (!paymentMethod) {
      setOrderError("Pilih metode pembayaran terlebih dahulu.");
      return;
    }
    if (paymentMethod === "transfer" && !selectedBank) {
      setOrderError("Pilih bank tujuan transfer.");
      return;
    }

    setCheckoutLoading(true);
    setOrderError("");

    try {
      const orderItems = items.map((item) => ({
        foodId: item.food_id,
        foodName: item.name,
        price: item.price,
        qty: item.qty,
      }));

      const response = await fetch("http://localhost:4000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          items: orderItems,
          notes:
            paymentMethod === "transfer"
              ? `Transfer Bank ${selectedBank}`
              : "QRIS (GoPay)",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Checkout gagal");
      }

      const order = {
        number: `CM-${data.orderId}`,
        date: new Date().toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        items,
        total: totalPrice,
        orderId: data.orderId,
        paymentMethod,
        selectedBank,
      };

      setReceipt(order);
      await clearCart();
    } catch (error) {
      console.error("Checkout error:", error);
      setOrderError(error.message || "Gagal membuat pesanan");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) return <LoadingState label="Membuka keranjangmu..." />;

  if (receipt) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <div className="rounded-3xl bg-paper p-8 shadow-ticket">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-wide text-leaf/70">
              Struk Pesanan
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink">
              Terima kasih atas pesanan Anda
            </h1>
            <p className="mt-2 font-body text-sm text-ink/70">
              Nomor pesanan {receipt.number} • {receipt.date}
            </p>
          </div>

          <div className="space-y-4">
            {receipt.items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_auto] gap-4 rounded-3xl border border-line bg-cream p-4"
              >
                <div>
                  <p className="font-display text-base font-semibold text-ink">
                    {item.name}
                  </p>
                  <p className="font-body text-sm text-ink/60">
                    Qty: {item.qty}
                  </p>
                </div>
                <p className="font-mono text-sm font-semibold text-ink">
                  {formatRupiah(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl bg-leaf px-5 py-4 text-cream shadow-ticket">
            <div className="flex items-center justify-between font-body text-sm text-cream/80">
              <span>Total Bayar</span>
              <span className="font-mono text-xl font-bold text-cream">
                {formatRupiah(receipt.total)}
              </span>
            </div>
          </div>

          {/* Info Metode Pembayaran */}
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-cream px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {receipt.paymentMethod === "transfer" ? "🏦" : "📱"}
              </span>
              <div>
                <p className="font-body text-xs text-ink/60">
                  Metode Pembayaran
                </p>
                <p className="font-body text-sm font-semibold text-ink">
                  {receipt.paymentMethod === "transfer"
                    ? `Transfer Bank ${receipt.selectedBank}`
                    : "QRIS (GoPay — Rendy Dwi Prayoga)"}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-leaf/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-leaf">
              Lunas
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/"
              className="inline-flex justify-center rounded-full bg-chili px-5 py-3 text-sm font-semibold text-paper transition hover:bg-chili-dark"
            >
              Kembali ke Menu
            </Link>
            {isAdmin && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex justify-center rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink transition hover:bg-gold-light"
              >
                Cetak Struk
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-6 flex items-center gap-2 font-display text-3xl font-bold text-ink">
        <ShoppingBag className="text-chili" /> Keranjang Pesanan
      </h1>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-paper py-16 text-center shadow-ticket">
          <p className="font-body text-ink/60">Keranjangmu masih kosong.</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-block rounded-full bg-chili px-5 py-2.5 font-body text-sm font-semibold text-paper transition hover:bg-chili-dark"
            >
              Cari Menu Sekarang
            </Link>
            {user && !isAdmin && (
              <Link
                to="/riwayat"
                className="inline-block rounded-full bg-gold px-5 py-2.5 font-body text-sm font-semibold text-ink transition hover:bg-gold-light"
              >
                Lihat Riwayat Pesanan Saya
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 rounded-2xl bg-paper p-4 shadow-ticket"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-16 w-16 rounded-xl object-cover"
              />
              <div className="flex-1">
                <h3 className="font-display font-semibold text-ink">
                  {item.name}
                </h3>
                <p className="font-mono text-sm text-ink/60">
                  {formatRupiah(item.price)}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-line px-2 py-1">
                <button
                  onClick={() => updateQty(item.id, item.qty - 1)}
                  disabled={item.qty <= 1}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink/70 hover:bg-cream disabled:opacity-30"
                >
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center font-mono text-sm">
                  {item.qty}
                </span>
                <button
                  onClick={() => updateQty(item.id, item.qty + 1)}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink/70 hover:bg-cream"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="grid h-9 w-9 place-items-center rounded-full text-ink/40 hover:bg-chili/10 hover:text-chili"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          {orderError && (
            <div className="rounded-2xl bg-chili/10 px-4 py-3 text-sm text-chili">
              {orderError}
            </div>
          )}

          {/* ====== METODE PEMBAYARAN ====== */}
          <div className="rounded-2xl bg-paper p-5 shadow-ticket">
            <h3 className="mb-4 font-display text-base font-bold text-ink">
              Metode Pembayaran
            </h3>

            {/* Pilihan Metode */}
            <div className="mb-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setPaymentMethod("transfer");
                  setSelectedBank("");
                  setOrderError("");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 font-body text-sm font-semibold transition-all ${
                  paymentMethod === "transfer"
                    ? "border-leaf bg-leaf/10 text-leaf"
                    : "border-line bg-cream text-ink/70 hover:border-leaf/50"
                }`}
              >
                🏦 Transfer Bank
              </button>
              <button
                onClick={() => {
                  setPaymentMethod("qris");
                  setSelectedBank("");
                  setOrderError("");
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 font-body text-sm font-semibold transition-all ${
                  paymentMethod === "qris"
                    ? "border-leaf bg-leaf/10 text-leaf"
                    : "border-line bg-cream text-ink/70 hover:border-leaf/50"
                }`}
              >
                📱 QRIS
              </button>
            </div>

            {/* Detail Transfer Bank */}
            {paymentMethod === "transfer" && (
              <div>
                <p className="mb-3 font-body text-xs text-ink/60">
                  Pilih bank tujuan:
                </p>
                <div className="space-y-2">
                  {banks.map((bank) => (
                    <button
                      key={bank.id}
                      onClick={() => {
                        setSelectedBank(bank.id);
                        setOrderError("");
                      }}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-left transition-all ${
                        selectedBank === bank.id
                          ? "border-leaf bg-leaf/5"
                          : "border-line bg-cream hover:border-leaf/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-8 w-12 items-center justify-center rounded-lg text-[10px] font-black text-white"
                            style={{ backgroundColor: bank.color }}
                          >
                            {bank.id}
                          </span>
                          <div>
                            <p className="font-body text-sm font-semibold text-ink">
                              {bank.name}
                            </p>
                            <p className="font-mono text-xs text-ink/60">
                              {bank.noRek}
                            </p>
                          </div>
                        </div>
                        <p className="font-body text-xs text-ink/50">
                          a/n {bank.atas}
                        </p>
                      </div>
                      {selectedBank === bank.id && (
                        <div className="mt-3 rounded-lg bg-leaf/10 px-3 py-2">
                          <p className="font-body text-xs text-leaf">
                            ✅ Salin nomor rekening di atas, lalu transfer
                            sebesar:
                          </p>
                          <p className="mt-1 font-mono text-base font-bold text-chili">
                            {formatRupiah(totalPrice)}
                          </p>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Detail QRIS */}
            {paymentMethod === "qris" && (
              <div className="text-center">
                <p className="mb-3 font-body text-xs text-ink/60">
                  Scan QR Code berikut menggunakan aplikasi apapun (GoPay, Dana,
                  OVO, dll):
                </p>
                <div className="mx-auto inline-block rounded-2xl border-4 border-leaf p-3">
                  <img
                    src="/qris.png"
                    alt="QRIS CariMakan"
                    className="h-48 w-48 object-contain"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                  <div className="hidden h-48 w-48 flex-col items-center justify-center rounded-xl bg-cream text-center">
                    <span className="text-4xl">📱</span>
                    <p className="mt-2 font-mono text-xs font-bold">QRIS</p>
                    <p className="font-body text-[10px] text-ink/60">
                      Rendy Dwi Prayoga
                    </p>
                    <p className="font-body text-[10px] text-ink/60">
                      GoPay +62 821 **** 0467
                    </p>
                  </div>
                </div>
                <div className="mt-3 rounded-xl bg-leaf/10 px-4 py-2">
                  <p className="font-body text-xs text-leaf">
                    💰 Total yang harus dibayar:
                  </p>
                  <p className="font-mono text-lg font-bold text-chili">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-leaf px-6 py-5 text-cream shadow-ticket">
            <div>
              <p className="font-body text-sm text-cream/70">Total Pesanan</p>
              <p className="font-mono text-2xl font-bold">
                {formatRupiah(totalPrice)}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={clearCart}
                disabled={checkoutLoading}
                className="rounded-full border border-cream/30 px-4 py-2 font-body text-sm font-semibold hover:bg-leaf-light disabled:opacity-60"
              >
                Kosongkan
              </button>
              <button
                onClick={handleCheckout}
                disabled={checkoutLoading}
                className="rounded-full bg-gold px-5 py-2 font-body text-sm font-bold text-ink hover:bg-gold-light disabled:opacity-60"
              >
                {checkoutLoading ? "Memproses..." : "Checkout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
