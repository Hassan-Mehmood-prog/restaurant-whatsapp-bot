"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Basic guard
    if (!localStorage.getItem("token")) {
      router.push("/");
    }
  }, [router]);

  const navItems = [
    { label: "Orders", href: "/dashboard/orders", icon: "📦" },
    { label: "Menu Catalog", href: "/dashboard/menu", icon: "🍔" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-zinc-950 text-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-zinc-800">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600">
            WhatsApp Admin
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all
                  ${isActive 
                    ? "bg-green-600/10 text-green-500 border border-green-500/20" 
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  }`}
              >
                <span>{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
          >
            <span>🚪</span>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-zinc-900/50 backdrop-blur-md border-b border-zinc-800 p-6 sticky top-0 z-10 hidden md:block">
          <h2 className="text-lg font-semibold text-zinc-200">
            {navItems.find(n => n.href === pathname)?.label || "Dashboard"}
          </h2>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
