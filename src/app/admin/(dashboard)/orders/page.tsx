"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  ShoppingBag,
  RefreshCw,
  Search,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  ChevronDown,
  Filter,
} from "lucide-react";

interface OrderItem {
  id: string;
  order_id: string;
  meal_id: string;
  meal_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  special_instructions?: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: string;
  created_at: string;
  items?: OrderItem[];
}

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

function OrderManagementContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("id");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("bitemo_orders")
        .select("*, items:bitemo_order_items(*)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      const orderList = (data || []) as Order[];
      setOrders(orderList);

      if (initialOrderId) {
        const found = orderList.find((o) => o.id === initialOrderId);
        if (found) setSelectedOrder(found);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingStatusId(orderId);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("bitemo_orders")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err: any) {
      alert("Failed to update status: " + err.message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const openWhatsApp = (order: Order) => {
    // Format phone to clean international digits
    const cleaned = order.customer_phone.replace(/[^0-9]/g, "");
    let phoneNum = cleaned;
    if (phoneNum.startsWith("0")) {
      phoneNum = "234" + phoneNum.slice(1);
    } else if (!phoneNum.startsWith("234") && phoneNum.length === 10) {
      phoneNum = "234" + phoneNum;
    }

    const itemsSummary = (order.items || [])
      .map((it) => `${it.quantity}x ${it.meal_name}`)
      .join(", ");

    const text = `Hello ${order.customer_name}! 🍽️\nThis is BITEMO Kitchen regarding your Order *${order.order_number}*.\n\nItems: ${itemsSummary || "Your order"}\nTotal: ₦${order.total_amount.toLocaleString()}\nStatus: *${order.status}*\nDelivery Address: ${order.delivery_address}\n\nPlease let us know if you need anything else!`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/${phoneNum}?text=${encoded}`, "_blank");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Confirmed":
      case "Preparing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Ready":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-stone-100 text-stone-800 border-stone-200";
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_phone.includes(searchQuery) ||
      order.delivery_address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E120D]">
            Order Management
          </h1>
          <p className="text-sm text-[#7D6B61] mt-1">
            Track customer orders, manage preparation statuses, and communicate via WhatsApp.
          </p>
        </div>
        <button
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E6DCD2] bg-white text-[#1E120D] hover:bg-[#F3ECE4] transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Orders
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#7D6B61] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order #, customer or phone..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] focus:bg-white focus:outline-none focus:border-[#E85D04] transition-colors"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors shrink-0 ${
              statusFilter === "all"
                ? "bg-[#2A1810] text-[#FFF8F0]"
                : "bg-[#FAF6F0] text-[#7D6B61] hover:bg-[#E6DCD2]"
            }`}
          >
            All Orders ({orders.length})
          </button>
          {STATUS_OPTIONS.map((status) => {
            const count = orders.filter((o) => o.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors shrink-0 ${
                  statusFilter === status
                    ? "bg-[#2A1810] text-[#FFF8F0]"
                    : "bg-[#FAF6F0] text-[#7D6B61] hover:bg-[#E6DCD2]"
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Order View: Left table + Right preview or drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Orders Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E6DCD2] shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-16 text-center text-[#7D6B61] flex flex-col items-center gap-3">
              <RefreshCw className="w-6 h-6 animate-spin text-[#E85D04]" />
              <span>Loading orders...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-16 text-center text-[#7D6B61]">
              <ShoppingBag className="w-10 h-10 text-[#C4B5A5] mx-auto mb-3" />
              <p className="font-semibold text-base text-[#1E120D]">No matching orders found</p>
              <p className="text-xs mt-1">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF6F0] text-xs uppercase font-semibold text-[#7D6B61] border-b border-[#E6DCD2]">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DCD2]">
                  {filteredOrders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#FAF0E6]" : "hover:bg-[#FAF6F0]/50"
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-xs text-[#1E120D]">
                          {order.order_number}
                          <div className="text-[10px] font-sans text-[#7D6B61] font-normal mt-0.5">
                            {new Date(order.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#1E120D] text-sm">
                            {order.customer_name}
                          </div>
                          <div className="text-xs text-[#7D6B61] mt-0.5">
                            {order.customer_phone}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-bold text-[#1E120D]">
                          ₦{order.total_amount.toLocaleString()}
                        </td>

                        <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={order.status}
                            disabled={updatingStatusId === order.id}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md border focus:outline-none transition-colors ${getStatusBadge(
                              order.status
                            )}`}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openWhatsApp(order)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Order Detail Sidebar / Card */}
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm space-y-5 sticky top-6">
              {/* Header */}
              <div className="border-b border-[#E6DCD2] pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7D6B61]">
                    Order Details
                  </span>
                  <h2 className="font-mono text-xl font-bold text-[#1E120D]">
                    {selectedOrder.order_number}
                  </h2>
                </div>
                <button
                  onClick={() => openWhatsApp(selectedOrder)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat
                </button>
              </div>

              {/* Status Update Quick Bar */}
              <div>
                <label className="block text-xs font-semibold text-[#1E120D] mb-1.5">
                  Update Order Status
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateStatus(selectedOrder.id, st)}
                      disabled={updatingStatusId === selectedOrder.id}
                      className={`px-2 py-1.5 text-[11px] font-semibold rounded-md border transition-colors ${
                        selectedOrder.status === st
                          ? "bg-[#2A1810] text-[#FFF8F0] border-[#2A1810]"
                          : "bg-[#FAF6F0] text-[#52443C] border-[#E6DCD2] hover:bg-[#E6DCD2]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Contact */}
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-[#FAF6F0] space-y-1.5">
                  <div className="flex items-center gap-2 text-[#1E120D] font-semibold">
                    <span className="text-[#7D6B61] font-normal">Customer:</span>
                    {selectedOrder.customer_name}
                  </div>
                  <div className="flex items-center gap-2 text-[#1E120D]">
                    <Phone className="w-3.5 h-3.5 text-[#E85D04]" />
                    <a
                      href={`tel:${selectedOrder.customer_phone}`}
                      className="hover:underline font-mono"
                    >
                      {selectedOrder.customer_phone}
                    </a>
                  </div>
                  <div className="flex items-start gap-2 text-[#1E120D] pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#E85D04] shrink-0 mt-0.5" />
                    <span>{selectedOrder.delivery_address}</span>
                  </div>
                </div>

                {selectedOrder.special_instructions && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <span className="font-semibold block mb-0.5">Special Instructions:</span>
                    {selectedOrder.special_instructions}
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-[#1E120D] uppercase tracking-wider block">
                  Items Ordered
                </span>
                <div className="divide-y divide-[#E6DCD2] max-h-48 overflow-y-auto pr-1">
                  {(selectedOrder.items || []).map((it) => (
                    <div key={it.id} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-medium text-[#1E120D]">
                          {it.quantity}x {it.meal_name}
                        </div>
                        <div className="text-[11px] text-[#7D6B61]">
                          ₦{it.unit_price.toLocaleString()} each
                        </div>
                      </div>
                      <div className="font-bold text-[#1E120D]">
                        ₦{it.total_price.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Summary */}
              <div className="border-t border-[#E6DCD2] pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#7D6B61]">
                  <span>Subtotal</span>
                  <span>₦{selectedOrder.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[#7D6B61]">
                  <span>Delivery Fee</span>
                  <span>₦{selectedOrder.delivery_fee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#1E120D] pt-1.5 border-t border-[#E6DCD2]">
                  <span>Total Amount</span>
                  <span className="text-[#E85D04]">
                    ₦{selectedOrder.total_amount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Order Date */}
              <div className="text-[11px] text-[#7D6B61] text-center pt-2">
                Order placed on {new Date(selectedOrder.created_at).toLocaleString()}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E6DCD2] p-8 text-center text-[#7D6B61] shadow-sm">
              <FileText className="w-8 h-8 text-[#C4B5A5] mx-auto mb-2" />
              <p className="font-semibold text-sm text-[#1E120D]">No Order Selected</p>
              <p className="text-xs mt-1">
                Click on any order in the table to inspect items, delivery instructions, or open customer WhatsApp.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OrderManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center text-[#7D6B61] flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#E85D04]" />
          <span>Loading order manager...</span>
        </div>
      }
    >
      <OrderManagementContent />
    </Suspense>
  );
}
