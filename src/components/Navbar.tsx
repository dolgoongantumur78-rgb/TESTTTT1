"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { BrainCircuitIcon, BriefcaseIcon, LogOutIcon, PlusIcon, LayoutDashboardIcon, SparklesIcon, SettingsIcon, BotIcon, MenuIcon, XIcon } from "lucide-react";
import { useAIDrawer } from "@/context/AIDrawerContext";

export default function Navbar() {
  const { data: session } = useSession();
  const { toggle: toggleAI } = useAIDrawer();
  const pathname  = usePathname();
  const isHome    = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isHome) { setScrolled(true); return; }
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const glass = isHome && !scrolled;
  const isActive = (href: string) => pathname.startsWith(href) && href !== "/";

  const NavLink = ({ href, label, icon, mobile = false }: { href: string; label: string; icon: React.ReactNode; mobile?: boolean }) => {
    const active = isActive(href);
    if (mobile) {
      return (
        <Link
          href={href}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all"
          style={{
            color: active ? "#4B7BF5" : "#374151",
            background: active ? "#EEF2FE" : "transparent",
            fontWeight: active ? 600 : 400,
          }}
        >
          {icon}{label}
        </Link>
      );
    }
    return (
      <Link
        href={href}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all"
        style={{
          color:      active ? (glass ? "#93B8FC" : "#4B7BF5") : (glass ? "rgba(255,255,255,0.80)" : "#6B7280"),
          background: active ? (glass ? "rgba(75,123,245,0.15)" : "#EEF2FE") : "transparent",
          fontWeight: active ? 600 : 400,
        }}
      >
        {icon}{label}
      </Link>
    );
  };

  return (
    <>
      <header
        className="fixed top-0 z-50 w-full transition-all duration-300"
        style={{
          background:           glass ? "transparent" : "rgba(247,248,250,0.90)",
          backdropFilter:       glass ? "none" : "blur(14px)",
          WebkitBackdropFilter: glass ? "none" : "blur(14px)",
          borderBottom:         glass ? "1px solid transparent" : "1px solid #E2E7EF",
          boxShadow:            glass ? "none" : "0 1px 16px rgba(17,24,39,0.05)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-base">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: glass ? "rgba(255,255,255,0.15)" : "#111827", border: glass ? "1px solid rgba(255,255,255,0.25)" : "none" }}
              >
                <BrainCircuitIcon className="h-4 w-4 text-white" />
              </div>
              <span style={{ color: glass ? "#FFFFFF" : "#111827" }}>
                Mind<span style={{ color: "#4B7BF5" }}>Match</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink href="/jobs" label="Ажлын байр" icon={<BriefcaseIcon className="h-4 w-4" />} />

              {session ? (
                <>
                  {session.user.role === "JOBSEEKER" && (
                    <>
                      <NavLink href="/assessment" label="Тест" icon={<SparklesIcon className="h-4 w-4" />} />
                      <button
                        onClick={toggleAI}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                        style={{ color: glass ? "#93B8FC" : "#4B7BF5", background: glass ? "rgba(75,123,245,0.15)" : "#EEF2FE" }}
                      >
                        <BotIcon className="h-4 w-4" />AI
                      </button>
                      <NavLink href="/dashboard" label="Самбар" icon={<LayoutDashboardIcon className="h-4 w-4" />} />
                      <NavLink href="/profile"   label="Профайл" icon={<SettingsIcon className="h-4 w-4" />} />
                    </>
                  )}
                  {session.user.role === "EMPLOYER" && (
                    <>
                      <Link
                        href="/employer/post-job"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all"
                        style={{ color: glass ? "#93B8FC" : "#4B7BF5", background: glass ? "rgba(75,123,245,0.15)" : "#EEF2FE" }}
                      >
                        <PlusIcon className="h-4 w-4" />Ажил нийтлэх
                      </Link>
                      <button
                        onClick={toggleAI}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                        style={{ color: glass ? "#93B8FC" : "#4B7BF5", background: glass ? "rgba(75,123,245,0.15)" : "#EEF2FE" }}
                      >
                        <BotIcon className="h-4 w-4" />AI
                      </button>
                      <NavLink href="/employer/dashboard" label="Самбар"  icon={<LayoutDashboardIcon className="h-4 w-4" />} />
                      <NavLink href="/profile"            label="Профайл" icon={<SettingsIcon className="h-4 w-4" />} />
                    </>
                  )}

                  <div className="w-px h-5 mx-1" style={{ background: glass ? "rgba(255,255,255,0.20)" : "#E2E7EF" }} />

                  <div className="flex items-center gap-2">
                    <Link
                      href="/profile"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all hover:opacity-80"
                      style={{ background: "#4B7BF5", color: "#FFFFFF" }}
                    >
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: window.location.origin + "/" })}
                      className="p-1.5 rounded-lg transition-all hover:bg-gray-100"
                      style={{ color: glass ? "rgba(255,255,255,0.70)" : "#9CA3AF" }}
                      title="Гарах"
                    >
                      <LogOutIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-3 py-1.5 rounded-lg text-sm transition-all"
                    style={{ color: glass ? "rgba(255,255,255,0.80)" : "#6B7280" }}
                  >
                    Нэвтрэх
                  </Link>
                  <Link
                    href="/register"
                    className="px-5 py-2 rounded-lg text-sm font-bold transition-all hover:opacity-90"
                    style={{ background: "#4B7BF5", color: "#FFFFFF", boxShadow: "0 2px 8px rgba(75,123,245,0.35)" }}
                  >
                    Бүртгүүлэх
                  </Link>
                </>
              )}
            </nav>

            {/* Mobile right side */}
            <div className="flex md:hidden items-center gap-2">
              {session && (
                <Link
                  href="/profile"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all hover:opacity-80"
                  style={{ background: "#4B7BF5", color: "#FFFFFF" }}
                >
                  {session.user.name?.[0]?.toUpperCase() ?? "U"}
                </Link>
              )}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="p-2 rounded-lg transition-all"
                style={{ color: glass ? "rgba(255,255,255,0.85)" : "#374151", background: glass ? "rgba(255,255,255,0.10)" : "#F3F4F6" }}
              >
                {mobileOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div
            className="md:hidden border-t px-4 py-3 space-y-1"
            style={{ background: "rgba(247,248,250,0.98)", borderColor: "#E2E7EF", backdropFilter: "blur(14px)" }}
          >
            <NavLink href="/jobs" label="Ажлын байр" icon={<BriefcaseIcon className="h-4 w-4" />} mobile />

            {session ? (
              <>
                {session.user.role === "JOBSEEKER" && (
                  <>
                    <NavLink href="/assessment" label="Тест"    icon={<SparklesIcon className="h-4 w-4" />} mobile />
                    <button
                      onClick={() => { toggleAI(); setMobileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                      style={{ color: "#4B7BF5", background: "#EEF2FE" }}
                    >
                      <BotIcon className="h-4 w-4" />AI Зөвлөгч
                    </button>
                    <NavLink href="/dashboard" label="Самбар"  icon={<LayoutDashboardIcon className="h-4 w-4" />} mobile />
                    <NavLink href="/profile"   label="Профайл" icon={<SettingsIcon className="h-4 w-4" />} mobile />
                  </>
                )}
                {session.user.role === "EMPLOYER" && (
                  <>
                    <NavLink href="/employer/post-job"      label="Ажил нийтлэх" icon={<PlusIcon className="h-4 w-4" />} mobile />
                    <button
                      onClick={() => { toggleAI(); setMobileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                      style={{ color: "#4B7BF5", background: "#EEF2FE" }}
                    >
                      <BotIcon className="h-4 w-4" />AI Зөвлөгч
                    </button>
                    <NavLink href="/employer/dashboard" label="Самбар"  icon={<LayoutDashboardIcon className="h-4 w-4" />} mobile />
                    <NavLink href="/profile"            label="Профайл" icon={<SettingsIcon className="h-4 w-4" />} mobile />
                  </>
                )}
                <div className="pt-2 border-t mt-2" style={{ borderColor: "#E2E7EF" }}>
                  <button
                    onClick={() => signOut({ callbackUrl: window.location.origin + "/" })}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all"
                    style={{ color: "#EF4444", background: "#FEF2F2" }}
                  >
                    <LogOutIcon className="h-4 w-4" />Гарах
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/login"
                  className="w-full text-center px-4 py-3 rounded-xl text-sm font-semibold border transition-all"
                  style={{ color: "#374151", borderColor: "#E2E7EF", background: "#FFFFFF" }}
                >
                  Нэвтрэх
                </Link>
                <Link
                  href="/register"
                  className="w-full text-center px-4 py-3 rounded-xl text-sm font-bold transition-all"
                  style={{ background: "#4B7BF5", color: "#FFFFFF" }}
                >
                  Бүртгүүлэх
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}
