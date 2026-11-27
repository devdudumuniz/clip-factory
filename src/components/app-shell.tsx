"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FolderKanban, Upload, FileVideo, FileText,
  Scissors, Clapperboard, ListVideo, Library, CalendarDays,
  Send, Link as LinkIcon, Cpu, Settings2, LayoutTemplate,
  DollarSign, ScrollText, Settings, Film, Search, Bell,
  HardDrive, ChevronDown, CircleDot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const NAV_GROUPS = [
  { group: "Visão geral", items: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "projects", label: "Projetos", icon: FolderKanban },
    { id: "import", label: "Importar mídia", icon: Upload },
    { id: "videos", label: "Detalhes do vídeo", icon: FileVideo },
    { id: "transcript", label: "Transcrição", icon: FileText },
  ]},
  { group: "Edição", items: [
    { id: "candidates", label: "Candidatos a cortes", icon: Scissors },
    { id: "editor", label: "Editor de corte", icon: Clapperboard },
    { id: "render-queue", label: "Fila de renderização", icon: ListVideo },
    { id: "library", label: "Biblioteca de cortes", icon: Library },
  ]},
  { group: "Publicação", items: [
    { id: "calendar", label: "Calendário editorial", icon: CalendarDays },
    { id: "publications", label: "Publicações", icon: Send },
    { id: "connections", label: "Contas conectadas", icon: LinkIcon },
  ]},
  { group: "Configuração", items: [
    { id: "ai-providers", label: "Provedores de IA", icon: Cpu },
    { id: "export-profiles", label: "Perfis de exportação", icon: Settings2 },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
    { id: "costs", label: "Custos", icon: DollarSign },
    { id: "audit", label: "Logs e auditoria", icon: ScrollText },
    { id: "settings", label: "Configurações", icon: Settings },
  ]},
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [storageUsed] = useState(47_382_145_536);
  const [healthReady, setHealthReady] = useState(null);
  useEffect(() => {
    async function check() { try { const r = await fetch("/api/readyz"); setHealthReady(r.ok); } catch { setHealthReady(false); } }
    check(); const i = setInterval(check, 15000); return () => clearInterval(i);
  }, []);
  const activeItem = (() => {
    if (pathname === "/" || pathname === "/dashboard") return "dashboard";
    const seg = pathname.split("/")[1] || "dashboard";
    return NAV_GROUPS.flatMap(g => g.items).find(i => i.id === seg)?.id || "dashboard";
  })();
  const navTo = (id) => router.push(id === "dashboard" ? "/" : `/${id}`);
  const storageLimit = 200_000_000_000;
  const storagePct = Math.round((storageUsed / storageLimit) * 100);
  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="hidden lg:flex w-64 flex-col bg-[#0F2A3D] text-white fixed inset-y-0 left-0 border-r border-[#1a3a52]">
        <div className="h-16 flex items-center gap-3 px-5 border-b border-[#1a3a52]">
          <div className="h-9 w-9 rounded-md bg-[#B5651D] flex items-center justify-center"><Film className="h-5 w-5 text-white" /></div>
          <div><p className="text-sm font-semibold leading-tight">Clip Factory</p><p className="text-[10px] text-white/50 uppercase tracking-widest">v0.1.0</p></div>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5">
          {NAV_GROUPS.map(g => (
            <div key={g.group}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/40">{g.group}</p>
              <ul className="space-y-0.5">
                {g.items.map(item => {
                  const Icon = item.icon; const active = activeItem === item.id;
                  return <li key={item.id}><button onClick={() => navTo(item.id)} className={cn("w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-sm", active ? "bg-[#B5651D] text-white font-medium" : "text-white/70 hover:bg-white/5 hover:text-white")}><Icon className="h-4 w-4 shrink-0" /><span className="truncate">{item.label}</span></button></li>;
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-[#1a3a52]">
          <div className="rounded-md bg-white/5 p-3">
            <div className="flex items-center gap-2 mb-2"><HardDrive className="h-3.5 w-3.5 text-white/60" /><p className="text-[10px] uppercase text-white/50">Disco</p></div>
            <div className="flex justify-between text-xs mb-1.5"><span className="tabular-nums">{(storageUsed/1e9).toFixed(1)} GB</span><span className="text-white/40">{(storageLimit/1e9).toFixed(0)} GB</span></div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-[#B5651D] rounded-full" style={{width:`${storagePct}%`}} /></div>
          </div>
        </div>
      </aside>
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-10 h-16 flex items-center gap-3 px-4 sm:px-6 border-b bg-background/95 backdrop-blur">
          <div className="flex items-center gap-2 lg:hidden"><div className="h-8 w-8 rounded-md bg-[#0F2A3D] flex items-center justify-center"><Film className="h-4 w-4 text-white" /></div><span className="font-semibold text-sm">Clip Factory</span></div>
          <div className="hidden md:flex items-center h-9 w-full max-w-md rounded-md border bg-muted/50 px-3 gap-2 text-sm text-muted-foreground"><Search className="h-4 w-4" /><input type="text" placeholder="Buscar..." className="flex-1 bg-transparent outline-none" /></div>
          <div className="flex-1" />
          <div className="flex items-center gap-2 h-9 px-3 rounded-md border bg-card shrink-0"><CircleDot className={cn("h-3.5 w-3.5", healthReady === true ? "text-emerald-600" : healthReady === false ? "text-red-500" : "text-amber-500")} /><span className="text-xs hidden md:inline">{healthReady === true ? "Sistema pronto" : healthReady === false ? "Indisponível" : "Verificando…"}</span></div>
          <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0"><Bell className="h-4 w-4" /></Button>
          <button className="flex items-center gap-2 h-9 px-2 rounded-md hover:bg-muted/40 shrink-0"><div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#B5651D] to-[#0F2A3D] text-white flex items-center justify-center text-xs font-semibold">ZA</div></button>
        </header>
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1600px] w-full mx-auto min-w-0">{children}</main>
        <footer className="mt-auto border-t bg-muted/20 px-4 py-3 flex justify-between text-xs text-muted-foreground"><span>Clip Factory · v0.1.0 · Next.js + Prisma + PostgreSQL</span><span className="flex items-center gap-2"><CircleDot className="h-3 w-3 text-emerald-600" /><span className="text-emerald-700">live</span></span></footer>
      </div>
    </div>
  );
}