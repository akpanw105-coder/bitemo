"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Eye, EyeOff, Mail, Lock, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const defaultEmail = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "admin@bitemo.ng";
  const defaultPassword = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD || "Password123!";

  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      if (!data.user) {
        setError("Login failed. Please try again.");
        return;
      }

      // Verify this user is actually an admin
      const { data: adminProfile } = await supabase
        .from("bitemo_admin_profiles")
        .select("user_id")
        .eq("user_id", data.user.id)
        .single();

      if (!adminProfile) {
        await supabase.auth.signOut();
        setError("You are not authorised to access the admin portal.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12 bg-light-surface-container-low">
      <main className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm">
        {/* Espresso Brand Header */}
        <div className="bg-espresso px-8 py-7 text-on-espresso flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#3C2217] border border-[#FE7952]/30 p-1.5 shadow-sm shrink-0">
              <img
                src="/brand/symbol-light.svg"
                alt="BITEMO Symbol"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="font-headline text-2xl font-bold tracking-tight text-white">BITEMO</span>
          </div>
          <h1 className="font-headline text-2xl font-semibold text-on-espresso pt-1">
            Kitchen Admin Portal
          </h1>
          <p className="font-body text-sm text-on-espresso-soft">
            Sign in to manage today&#39;s menu, plate counts, and kitchen availability.
          </p>
        </div>

        {/* Login Form */}
        <form className="p-8 flex flex-col gap-5" onSubmit={handleLogin}>
          {error && (
            <div className="flex items-center gap-2 rounded-md border border-light-error bg-light-error-container p-3 text-light-on-error-container text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Email Field */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-espresso">Staff email</span>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kitchen@bitemo.ng"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
              />
            </div>
          </label>

          {/* Password Field */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-espresso">Password</span>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-11 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-light-on-surface-variant hover:text-espresso transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between">
            <span className="font-body text-xs text-light-on-surface-variant">
              Admin access only
            </span>
            <Link href="/" className="font-label text-xs font-semibold text-light-primary hover:underline">
              View Customer Menu
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-light-primary px-5 py-3 text-light-on-primary font-label text-sm font-semibold transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-70 disabled:cursor-wait"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In to Kitchen Portal"
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
