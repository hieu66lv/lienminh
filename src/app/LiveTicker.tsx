"use client";
import { useEffect, useState } from "react";

export default function LiveTicker() {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/orders/recent")
      .then((r) => r.json())
      .then((data) => { if (data.orders) setTransactions(data.orders); })
      .catch(() => {});
  }, []);

  if (transactions.length === 0) {
    return null;
  }

  function formatPrice(p: number) {
    return new Intl.NumberFormat("vi-VN").format(p) + "đ";
  }

  const doubled = [...transactions, ...transactions];

  return (
    <div className="mx-auto max-w-6xl px-4 mt-5">
      <div className="ticker-wrap card py-3 px-5" style={{borderRadius: '50px'}}>
        <div className="flex animate-ticker whitespace-nowrap">
          {doubled.map((tx, i) => (
            <div key={i} className="inline-flex items-center gap-2 mx-8 text-xs">
              <span className="text-[#c8aa6e]">🛒</span>
              <span className="text-gray-400">{tx.username}</span>
              <span className="text-gray-600">mua</span>
              <span className="font-semibold text-[#f0d878]">Acc #{tx.accountId}</span>
              <span className="text-gray-600">·</span>
              <span className="font-semibold text-emerald-400">{formatPrice(tx.price)}</span>
              <span className="text-gray-600">({tx.time})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
