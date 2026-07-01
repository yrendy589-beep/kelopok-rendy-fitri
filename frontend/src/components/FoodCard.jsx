import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { formatRupiah } from "../lib/api.js";

export default function FoodCard({ food, onAdd }) {
  const hasDiscount = food.discount_percent > 0;
  const discountedPrice = hasDiscount
    ? Math.round(food.price * (1 - food.discount_percent / 100))
    : food.price;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-paper shadow-ticket transition-all duration-300 hover:-translate-y-2 hover:shadow-xl active:scale-95 cursor-pointer">
      <Link to={`/menu/${food.id}`} className="block overflow-hidden">
        <img
          src={food.image}
          alt={food.name}
          loading="lazy"
          className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </Link>

      {/* Badge Diskon */}
      {hasDiscount && (
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-chili px-2.5 py-1 shadow-lg">
          <span className="font-mono text-[11px] font-black text-white">
            -{food.discount_percent}%
          </span>
        </div>
      )}

      {/* perforated tear-line */}
      <div className="ticket-edge" />

      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-1">
        <span className="font-mono text-[11px] uppercase tracking-wide text-leaf/70">
          {food.area || food.category}
        </span>
        <Link to={`/menu/${food.id}`}>
          <h3 className="font-display text-lg font-semibold leading-snug text-ink hover:text-chili">
            {food.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div>
            {hasDiscount && (
              <span className="block font-mono text-[11px] text-ink/40 line-through">
                {formatRupiah(food.price)}
              </span>
            )}
            <span className={`font-mono text-base font-bold ${hasDiscount ? "text-chili" : "text-ink"}`}>
              {formatRupiah(discountedPrice)}
            </span>
          </div>
          <button
            onClick={() => onAdd?.({ ...food, price: discountedPrice })}
            className="stamp flex items-center gap-1 rounded-full bg-gold px-3 py-1.5 font-body text-xs font-bold uppercase tracking-wide text-ink transition-all hover:bg-gold-light hover:scale-105 active:scale-95"
          >
            <Plus size={14} />
            Pesan
          </button>
        </div>
      </div>
    </div>
  );
}
