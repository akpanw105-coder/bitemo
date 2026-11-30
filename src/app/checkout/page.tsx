"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { useCart } from "@/context/CartContext";
import { formatNaira, WHATSAPP_PHONE } from "@/lib/utils";
import { createOrder } from "@/lib/supabase/api";
import {
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  MapPin,
  FileText,
  ShieldCheck,
  Truck,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    totalItemsCount,
    subtotal,
    deliveryFee,
    totalAmount,
    businessSettings,
    clearCart,
    isLoaded,
  } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderSuccessPreview, setOrderSuccessPreview] = useState<string | null>(null);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
        <Header showCartBadge={false} />
        <div className="flex-1 p-12 flex justify-center items-center">
          <div className="h-10 w-10 rounded-full border-3 border-light-primary border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  if (items.length === 0 && !orderSuccessPreview) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
        <Header showCartBadge={false} />
        <main className="flex-1 max-w-lg mx-auto w-full px-4 py-20 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white border border-[#E7E1D8] flex items-center justify-center text-espresso shadow-xs">
            <AlertCircle className="w-8 h-8 text-light-primary" />
          </div>
          <h2 className="font-headline text-2xl font-bold text-espresso">
            No meals in your cart
          </h2>
          <p className="font-body text-sm text-[#78716C]">
            Please select dishes from today&#39;s menu before checking out.
          </p>
          <Link
            href="/"
            className="mt-2 inline-flex items-center justify-center rounded-xl bg-light-primary px-7 py-3 font-label text-sm font-bold text-white hover:bg-light-primary-container transition-all"
          >
            Browse Today&#39;s Menu
          </Link>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!phone.trim()) {
      setErrorMessage("Please enter a valid phone number for delivery.");
      return;
    }
    if (!address.trim()) {
      setErrorMessage("Please enter your delivery address.");
      return;
    }

    setSubmitting(true);

    try {
      const orderItemsInput = items.map((i) => ({
        meal_id: i.meal.id,
        meal_name: i.meal.name,
        quantity: i.quantity,
        unit_price: i.meal.price,
        total_price: i.meal.price * i.quantity,
      }));

      const res = await createOrder({
        customer_name: fullName.trim(),
        customer_phone: phone.trim(),
        delivery_address: address.trim(),
        special_instructions: instructions.trim() || undefined,
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
        items: orderItemsInput,
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to place order.");
      }

      const orderNumber = res.orderId || "BM-" + Math.floor(100000 + Math.random() * 900000);

      const itemsSummary = items
        .map((i) => `• ${i.quantity}x ${i.meal.name} (₦${(i.meal.price * i.quantity).toLocaleString()})`)
        .join("\n");

      const whatsappText = `Hello ${businessSettings?.business_name || "BITEMO"}! 🍽️\n\nI just placed an order:\n*Order No:* ${orderNumber}\n*Customer:* ${fullName.trim()}\n*Phone:* ${phone.trim()}\n*Delivery Address:* ${address.trim()}\n\n*Items Ordered:*\n${itemsSummary}\n\n*Subtotal:* ₦${subtotal.toLocaleString()}\n*Delivery:* ₦${deliveryFee.toLocaleString()}\n*Total Amount:* ₦${totalAmount.toLocaleString()}\n${
        instructions.trim() ? `\n*Instructions:* ${instructions.trim()}\n` : ""
      }\nPlease confirm payment & dispatch. Thank you!`;

      clearCart();
      setOrderSuccessPreview(whatsappText);

      const targetPhone = businessSettings?.whatsapp_phone || WHATSAPP_PHONE;
      const cleanPhone = targetPhone.replace(/[^0-9]/g, "");
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsappText)}`;

      const popup = window.open(waUrl, "_blank");
      if (!popup) {
        window.location.href = waUrl;
      }
    } catch (err: any) {
      console.error("Order submission failed:", err);
      setErrorMessage(
        err.message || "Failed to process order. Some items may have just sold out. Please review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
      {/* Brand Header */}
      <Header showCartBadge={false} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E7E1D8]">
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-espresso hover:text-light-primary transition-colors font-label"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Cart</span>
            </Link>
            <span className="text-[#8C7168]">•</span>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-espresso">
              Complete Your Order
            </h1>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure WhatsApp Checkout</span>
          </span>
        </div>

        {orderSuccessPreview ? (
          /* Success Screen */
          <div className="max-w-2xl mx-auto w-full rounded-3xl border border-emerald-300 bg-emerald-50/70 p-6 sm:p-8 flex flex-col gap-4 text-emerald-950 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-headline text-xl font-bold">
                  Order Successfully Placed!
                </h2>
                <p className="font-body text-xs text-emerald-800">
                  Your kitchen order is registered and WhatsApp is ready.
                </p>
              </div>
            </div>

            <p className="font-body text-sm leading-relaxed text-emerald-900">
              We&#39;ve saved your order in our live kitchen dispatch queue. Send the generated order text via WhatsApp to confirm payment with the team.
            </p>

            <div className="rounded-xl bg-white p-4 font-mono text-xs text-espresso whitespace-pre-wrap border border-emerald-200 max-h-60 overflow-y-auto">
              {orderSuccessPreview}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={`https://wa.me/${businessSettings?.whatsapp_phone || WHATSAPP_PHONE}?text=${encodeURIComponent(orderSuccessPreview)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 font-label text-sm font-bold text-white hover:opacity-95 shadow-sm transition-opacity"
              >
                Re-open WhatsApp
              </a>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E1D8] bg-white text-espresso px-6 py-3.5 font-label text-sm font-bold hover:bg-[#F7F3EE] transition-colors"
              >
                Back to Today&#39;s Menu
              </Link>
            </div>
          </div>
        ) : (
          /* Desktop Responsive 2-Column Checkout Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7/12: Delivery Details Form */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <section
                aria-label="Customer delivery details"
                className="rounded-2xl border border-[#E7E1D8] bg-white p-6 sm:p-8 flex flex-col gap-5 shadow-xs"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE6]">
                  <h2 className="font-headline text-xl font-bold text-espresso">
                    Delivery Address & Contact
                  </h2>
                  <span className="text-xs text-[#8C7168] font-medium">Step 1 of 1</span>
                </div>

                <form id="checkout-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
                  {/* Full name */}
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-bold text-espresso uppercase tracking-wider">
                      Your Full Name
                    </span>
                    <input
                      id="cust-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Chinedu Okafor"
                      className="w-full rounded-xl border border-[#E7E1D8] bg-[#FDF9F4] px-4 py-3 font-body text-sm text-espresso placeholder:text-[#8C7168] focus:border-light-primary focus:bg-white focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
                    />
                  </label>

                  {/* Phone Number */}
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-bold text-espresso uppercase tracking-wider">
                      WhatsApp Phone Number
                    </span>
                    <div className="relative flex items-center">
                      <Phone
                        className="w-4 h-4 absolute left-3.5 text-[#8C7168] pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="cust-phone"
                        type="tel"
                        inputMode="numeric"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0803 123 4567"
                        className="w-full rounded-xl border border-[#E7E1D8] bg-[#FDF9F4] pl-10 pr-4 py-3 font-body text-sm text-espresso placeholder:text-[#8C7168] focus:border-light-primary focus:bg-white focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
                      />
                    </div>
                  </label>

                  {/* Delivery Address */}
                  <div className="flex flex-col gap-1">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-xs font-bold text-espresso uppercase tracking-wider">
                        Delivery Address in Lagos
                      </span>
                      <input
                        id="cust-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g. House 14, Admiralty Way, Lekki Phase 1"
                        className="w-full rounded-xl border border-[#E7E1D8] bg-[#FDF9F4] px-4 py-3 font-body text-sm text-espresso placeholder:text-[#8C7168] focus:border-light-primary focus:bg-white focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
                      />
                    </label>
                    <span className="font-body text-xs text-[#8C7168] pl-1">
                      Include apartment number, estate gate code, or nearest landmark.
                    </span>
                  </div>

                  {/* Special Instructions */}
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-bold text-espresso uppercase tracking-wider">
                      Chef Notes / Kitchen Instructions (optional)
                    </span>
                    <textarea
                      id="cust-notes"
                      rows={2}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="Extra pepper sauce, no onions on suya, call when outside gate..."
                      className="w-full rounded-xl border border-[#E7E1D8] bg-[#FDF9F4] px-4 py-2.5 font-body text-sm text-espresso placeholder:text-[#8C7168] focus:border-light-primary focus:bg-white focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
                    />
                  </label>
                </form>

                {errorMessage && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 flex items-center gap-2.5 text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                    <p>{errorMessage}</p>
                  </div>
                )}
              </section>
            </div>

            {/* Right 5/12: Sticky Order Review & Proceed Button */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
              <section
                aria-label="Complete order summary"
                className="rounded-2xl border border-[#E7E1D8] bg-white p-6 sm:p-7 flex flex-col gap-4 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#F2ECE6] pb-3">
                  <h2 className="font-headline text-lg font-bold text-espresso">
                    Review Dishes ({totalItemsCount})
                  </h2>
                  <Link href="/cart" className="text-xs font-semibold text-light-primary hover:underline">
                    Edit
                  </Link>
                </div>

                {/* Items list */}
                <ul className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li
                      key={item.meal.id}
                      className="flex items-center justify-between gap-3 text-sm pb-2 border-b border-[#F7F3EE] last:border-b-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#F7F3EE] font-mono text-xs font-bold text-espresso">
                          {item.quantity}
                        </span>
                        <span className="font-body text-espresso font-medium line-clamp-1">
                          {item.meal.name}
                        </span>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-espresso font-semibold shrink-0">
                        {formatNaira(item.meal.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Financial Totals */}
                <div className="border-t border-[#E7E1D8] pt-3 flex flex-col gap-2 font-body text-sm">
                  <div className="flex items-center justify-between text-[#504440]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-espresso font-semibold">
                      {formatNaira(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#504440]">
                    <span>Lagos Delivery</span>
                    <span className="font-mono tabular-nums text-espresso font-semibold">
                      {formatNaira(deliveryFee)}
                    </span>
                  </div>
                  <div className="border-t border-[#E7E1D8] pt-3 flex items-baseline justify-between">
                    <span className="font-headline text-lg font-bold text-espresso">
                      Total Amount
                    </span>
                    <span className="font-mono text-2xl font-bold tabular-nums text-light-primary">
                      {formatNaira(totalAmount)}
                    </span>
                  </div>
                </div>

                {/* WhatsApp Action Button */}
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-whatsapp hover:opacity-95 px-6 py-4 text-white font-label text-base font-bold shadow-md transition-all active:scale-[0.99] disabled:opacity-75 disabled:cursor-wait cursor-pointer mt-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Submitting Order...</span>
                    </>
                  ) : (
                    <>
                      <svg className="h-5 w-5 fill-current shrink-0" viewBox="0 0 24 24">
                        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.344-1.766-.656-3.094-1.328-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.328-.313.5-.156.172-.328.391-.469.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.25.688-.156.281.094 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                      </svg>
                      <span>Complete via WhatsApp</span>
                    </>
                  )}
                </button>
                <p className="text-center font-body text-xs text-[#8C7168]">
                  Direct kitchen dispatch confirmation on WhatsApp
                </p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
