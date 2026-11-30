"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle2,
  UtensilsCrossed,
  ArrowRight,
  RefreshCw,
  Phone,
  MapPin,
  CalendarDays,
} from "lucide-react";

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
}

interface Stats {
  todayOrdersCount: number;
  todaySales: number;
  pendingOrdersCount: number;
  completedOrdersCount: number;
  availableMealsCount: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    todayOrdersCount: 0,
    todaySales: 0,
    pendingOrdersCount: 0,
    completedOrdersCount: 0,
    availableMealsCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      // Fetch all orders
      const { data: orders, error: ordersError } = await supabase
        .from("bitemo_orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const orderList = (orders || []) as Order[];
      const todayOrders = orderList.filter(
        (o) => new Date(o.created_at) >= todayStart
      );

      const todaySales = todayOrders
        .filter((o) => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (o.total_amount || 0), 0);

      const pendingOrders = orderList.filter(
        (o) => o.status === "Pending" || o.status === "Confirmed" || o.status === "Preparing"
      );

      const completedOrders = orderList.filter((o) => o.status === "Completed");

      // Fetch active meals
      const { data: meals } = await supabase
        .from("bitemo_meals")
        .select("id, is_available")
        .eq("is_available", true);

      setStats({
        todayOrdersCount: todayOrders.length,
        todaySales,
        pendingOrdersCount: pendingOrders.length,
        completedOrdersCount: completedOrders.length,
        availableMealsCount: meals?.length || 0,
      });

      setRecentOrders(orderList.slice(0, 5));
    } catch (err) {
      console.error("Error loading dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Preparing":
      case "Confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Ready":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-stone-100 text-stone-800 border-stone-200";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E120D]">
            Kitchen Overview
          </h1>
          <p className="text-sm text-[#7D6B61] mt-1">
            Real-time activity and operational summary for BITEMO kitchen.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E6DCD2] bg-white text-[#1E120D] hover:bg-[#F3ECE4] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#E85D04] text-white hover:bg-[#D45300] transition-colors shadow-sm"
          >
            Manage Orders
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Today's Orders */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7D6B61] uppercase tracking-wider">
              Today&#39;s Orders
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FAF0E6] flex items-center justify-center text-[#E85D04]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-[#1E120D]">
              {loading ? "..." : stats.todayOrdersCount}
            </div>
            <p className="text-xs text-[#7D6B61] mt-1">Total orders received today</p>
          </div>
        </div>

        {/* Today's Sales */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7D6B61] uppercase tracking-wider">
              Today&#39;s Sales
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-[#1E120D]">
              {loading ? "..." : `₦${stats.todaySales.toLocaleString()}`}
            </div>
            <p className="text-xs text-[#7D6B61] mt-1">Excluding cancelled orders</p>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7D6B61] uppercase tracking-wider">
              In Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-amber-700">
              {loading ? "..." : stats.pendingOrdersCount}
            </div>
            <p className="text-xs text-[#7D6B61] mt-1">Pending / Prep / Ready</p>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7D6B61] uppercase tracking-wider">
              Completed
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-emerald-700">
              {loading ? "..." : stats.completedOrdersCount}
            </div>
            <p className="text-xs text-[#7D6B61] mt-1">Total delivered / completed</p>
          </div>
        </div>

        {/* Available Meals */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7D6B61] uppercase tracking-wider">
              Active Meals
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FAF0E6] flex items-center justify-center text-[#2A1810]">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-[#1E120D]">
              {loading ? "..." : stats.availableMealsCount}
            </div>
            <p className="text-xs text-[#7D6B61] mt-1">Currently listed & available</p>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/meals"
          className="group p-5 bg-white rounded-xl border border-[#E6DCD2] hover:border-[#E85D04] transition-all shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-lg bg-[#FAF0E6] group-hover:bg-[#E85D04] flex items-center justify-center text-[#E85D04] group-hover:text-white transition-colors">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold text-base text-[#1E120D] group-hover:text-[#E85D04] transition-colors">
              Food Catalog
            </h2>
            <p className="text-xs text-[#7D6B61]">Create, edit prices, update images & stock</p>
          </div>
        </Link>

        <Link
          href="/admin/menu"
          className="group p-5 bg-white rounded-xl border border-[#E6DCD2] hover:border-[#E85D04] transition-all shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-lg bg-[#FAF0E6] group-hover:bg-[#E85D04] flex items-center justify-center text-[#E85D04] group-hover:text-white transition-colors">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold text-base text-[#1E120D] group-hover:text-[#E85D04] transition-colors">
              Daily Menu Board
            </h2>
            <p className="text-xs text-[#7D6B61]">Control live meals, daily portions & sold-outs</p>
          </div>
        </Link>

        <Link
          href="/admin/settings"
          className="group p-5 bg-white rounded-xl border border-[#E6DCD2] hover:border-[#E85D04] transition-all shadow-sm flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-lg bg-[#FAF0E6] group-hover:bg-[#E85D04] flex items-center justify-center text-[#E85D04] group-hover:text-white transition-colors">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold text-base text-[#1E120D] group-hover:text-[#E85D04] transition-colors">
              Kitchen & WhatsApp Settings
            </h2>
            <p className="text-xs text-[#7D6B61]">Delivery fees, kitchen status & contacts</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E6DCD2] flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-lg text-[#1E120D]">Recent Orders</h2>
            <p className="text-xs text-[#7D6B61]">Latest customer orders placed via the platform</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-[#E85D04] hover:underline flex items-center gap-1"
          >
            View All Orders
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#7D6B61] text-sm flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#E85D04]" />
            Loading recent orders...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="p-12 text-center text-[#7D6B61] text-sm">
            <ShoppingBag className="w-8 h-8 text-[#C4B5A5] mx-auto mb-2" />
            No orders placed yet. Orders will appear here as customers checkout.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6F0] text-xs uppercase font-semibold text-[#7D6B61] border-b border-[#E6DCD2]">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DCD2]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF6F0]/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-xs text-[#1E120D]">
                      {order.order_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#1E120D]">{order.customer_name}</div>
                      <div className="text-xs text-[#7D6B61] flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        {order.customer_phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#52443C] max-w-xs truncate">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#7D6B61] shrink-0" />
                        <span className="truncate">{order.delivery_address}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#1E120D]">
                      ₦{order.total_amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getStatusBadge(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#7D6B61]">
                      {new Date(order.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/orders?id=${order.id}`}
                        className="text-xs font-semibold text-[#E85D04] hover:underline"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
