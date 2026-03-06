import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Activity, BarChart2, Cpu, Settings, FolderClock } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });

export const metadata: Metadata = {
  title: "AlphaLab - quant research workbench",
  description: "AI Quantitative Research Workbench",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased text-white bg-[#09090b] h-screen flex overflow-hidden`}>
        
        {/* Sidebar Navigation */}
        <aside className="w-16 lg:w-64 border-r border-[#27272a] bg-[#18181b] flex flex-col justify-between py-6">
          <div>
            <div className="flex items-center justify-center lg:justify-start lg:px-6 mb-8 text-brand-500">
              <Activity className="h-8 w-8" />
              <span className="ml-3 hidden lg:block font-space font-bold text-xl text-white tracking-widest">ALPHA<span className="text-brand-500">LAB</span></span>
            </div>
            
            <nav className="flex flex-col gap-2 px-3 lg:px-4">
              <NavItem icon={<BarChart2 />} label="Dashboard" active />
              <NavItem icon={<Cpu />} label="AI Generator" />
              <NavItem icon={<FolderClock />} label="Backtests" />
            </nav>
          </div>
          
          <div className="px-3 lg:px-4">
             <NavItem icon={<Settings />} label="Settings" />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-full bg-[#09090b] overflow-y-auto">
          {/* Header */}
          <header className="h-16 border-b border-[#27272a] flex items-center px-8 justify-between sticky top-0 bg-[#09090b]/80 backdrop-blur-md z-10">
            <h1 className="text-lg font-space font-semibold tracking-wide text-gray-200">RESEARCH TERMINAL</h1>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div> API: LOCAL</span>
            </div>
          </header>
          
          <div className="p-8 flex-1">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 group ${
      active 
        ? "bg-brand-500/10 text-brand-400 border border-brand-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]" 
        : "text-gray-400 hover:text-gray-100 hover:bg-[#27272a]/50"
    }`}>
      <span className={`${active ? "text-brand-400" : "group-hover:text-brand-400 transition-colors"}`}>
        {icon}
      </span>
      <span className="hidden lg:block font-medium text-sm">{label}</span>
    </div>
  );
}
