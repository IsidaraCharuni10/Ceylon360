"use client";

import { useEffect, useState } from "react";
import { Calendar, Eye, X, Package } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

function money(v) {
  return `Rs. ${Number(v || 0).toLocaleString("en-LK")}`;
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function OrdersTab() {
  const { t } = useTranslation();
  const { firebaseUser } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!firebaseUser) return;

    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders/user", {
          headers: {
            "x-firebase-uid": firebaseUser.uid,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error();
        }

        setOrders(data);
      } catch (err) {
        console.error(err);
        toast.error(t("profile.ordersLoadError"));
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [firebaseUser, t]);

  if (!firebaseUser) {
    return (
      <div className="text-sm text-muted-foreground">
        {t("profile.loginToViewOrders")}
      </div>
    );
  }

  return (
    <>
      <div className="text-xl font-semibold text-[#2c2c2c]">
        {t("profile.orderHistory")}
      </div>
      <div className="text-sm text-[#8a8a8a] mb-8">
        {t("profile.trackAndManage")}
      </div>

      {loading && (
        <div className="text-sm text-muted-foreground">
          {t("common.loading")}
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="text-sm text-muted-foreground">
          {t("profile.noOrders")}
        </div>
      )}

      <div className="space-y-6">
        {orders.map((o) => (
          <div
            key={o._id}
            className="rounded-2xl border border-[#ebe6e1] p-6"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-semibold text-[#2c2c2c]">
                  {o.orderId}
                </div>
                <div className="text-xs text-[#8a8a8a] flex items-center gap-2 mt-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(o.createdAt)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-semibold text-[#8b2942]">
                  {money(o.subtotal)}
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#ebe6e1] pt-4 space-y-2 text-sm">
              {o.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span>{money(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between items-center text-sm font-medium">
              <span className="text-[#8b2942]">
                {o.paymentMethod?.toUpperCase()}
              </span>
              <div className="flex items-center gap-4">
                <a
                  href="/orders"
                  className="flex items-center gap-1 text-[#4a4a4a] hover:text-[#8b2942] transition-colors"
                >
                  <Package className="w-4 h-4" /> {t("profile.track")}
                </a>
                <button
                  onClick={() => setSelectedOrder(o)}
                  className="flex items-center gap-1 text-[#8b2942] hover:text-[#5e192a] transition-colors"
                >
                  <Eye className="w-4 h-4" /> {t("profile.viewDetails")}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  );
}

function OrderDetailsModal({ order, onClose }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 flex justify-between items-center border-b border-[#ebe6e1]">
          <h2 className="text-xl font-bold text-[#2c2c2c]">{t("profile.orderDetails")}</h2>
          <button onClick={onClose} className="text-[#8a8a8a] hover:text-[#2c2c2c] transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto flex-1 space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-[#2c2c2c]">{t("profile.order")} #{order.orderId}</span>
              <span className="text-sm text-[#8a8a8a]">{formatDate(order.createdAt)}</span>
            </div>
            {order.paypalOrderId && (
              <div className="text-sm text-[#8a8a8a] mb-2">PayPal ID: {order.paypalOrderId}</div>
            )}
            <div className="text-sm font-medium text-[#8b2942]">{t("profile.payment")}: {order.paymentMethod?.toUpperCase()}</div>
          </div>

          {order.shipping && (
            <div className="bg-[#fcfaf8] p-4 rounded-xl border border-[#ebe6e1]">
              <h3 className="font-semibold text-[#2c2c2c] mb-3">{t("profile.shippingDetails")}</h3>
              <div className="text-sm text-[#5c5c5c] space-y-1">
                <p><span className="font-medium text-[#2c2c2c]">{t("profile.name")}:</span> {order.shipping.fullName || `${order.shipping.firstName || ''} ${order.shipping.lastName || ''}`.trim() || 'N/A'}</p>
                {order.shipping.email && <p><span className="font-medium text-[#2c2c2c]">{t("profile.email")}:</span> {order.shipping.email}</p>}
                {order.shipping.phone && <p><span className="font-medium text-[#2c2c2c]">{t("profile.phone")}:</span> {order.shipping.phone}</p>}
                <p><span className="font-medium text-[#2c2c2c]">{t("profile.address")}:</span> {order.shipping.address || order.shipping.streetAddress || 'N/A'}, {order.shipping.city || 'N/A'}</p>
                <p>{order.shipping.state && `${order.shipping.state}, `}{order.shipping.postalCode && `${order.shipping.postalCode}, `}{order.shipping.country}</p>
              </div>
            </div>
          )}

          {order.timeline && order.timeline.length > 0 && (
            <div>
              <h3 className="font-semibold text-[#2c2c2c] mb-3">{t("profile.orderStatus")}</h3>
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-3 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[#ebe6e1] before:to-transparent">
                {order.timeline.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-4">
                    <div className={`mt-1 flex items-center justify-center w-6 h-6 rounded-full border-2 ${step.done ? "bg-[#8b2942] border-[#8b2942]" : step.current ? "bg-white border-[#8b2942]" : "bg-white border-[#ebe6e1]"} shadow shrink-0 z-10`}>
                    </div>
                    <div className="flex-1 p-4 rounded-xl border border-[#ebe6e1] bg-white shadow-sm">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1">
                        <div className="font-semibold text-[#2c2c2c]">{step.title}</div>
                        <time className="text-xs text-[#8a8a8a]">{step.done && step.date ? formatDate(step.date) : ""}</time>
                      </div>
                      <div className="text-sm text-[#5c5c5c]">{step.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-semibold text-[#2c2c2c] mb-3">{t("profile.items")}</h3>
            <div className="space-y-3">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-white border border-[#ebe6e1] rounded-xl p-3 shadow-sm">
                  {item.image && (
                    <div className="h-16 w-16 shrink-0 rounded-lg overflow-hidden bg-[#f6f2ed]">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="font-semibold text-[#2c2c2c]">{item.name}</div>
                    <div className="text-sm text-[#8a8a8a]">{item.artisan && `${t("profile.by")} ${item.artisan}`}</div>
                    <div className="text-sm font-medium text-[#5c5c5c] mt-1">
                      {item.qty} × {money(item.price)}
                    </div>
                  </div>
                  <div className="font-semibold text-[#8b2942] text-right">
                    {money(item.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#ebe6e1] pt-4 space-y-2">
            <div className="flex justify-between items-center font-bold text-lg text-[#2c2c2c]">
              <span>{t("profile.total")}</span>
              <span>{money(order.subtotal)}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#ebe6e1] bg-[#fcfaf8] flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#8b2942] text-white font-semibold rounded-xl hover:bg-[#5e192a] transition-colors"
          >
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}