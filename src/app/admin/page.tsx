"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Loader2,
  Users,
  DollarSign,
  AlertCircle,
  Trophy,
  ChevronRight,
  MapPin,
  UserCog,
  UserPlus,
  TrendingUp,
  Activity,
  UserCheck,
  Clock,
  FileSpreadsheet,
  RefreshCw,
  Zap,
  ArrowUpRight,
  LayoutDashboard,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

interface Stats {
  totalJugadores: number;
  activos: number;
  morosos: number;
  partidosMes: number;
  inscripcionesPendientes: number;
  totalEntrenadores: number;
  totalCategorias: number;
  becados: number;
  asistenciaPromedio: number;
  ingresoMensual: number;
}

interface SedeData {
  nombre: string;
  jugadores: number;
  activos: number;
}

interface EstadoData {
  name: string;
  value: number;
}

interface PagoMes {
  mes: string;
  pagados: number;
  atrasados: number;
  pendientes: number;
}

interface InscripcionReciente {
  id: string;
  nombre_jugador: string;
  nombre_apoderado: string;
  estado: string;
  created_at: string;
}

const ESTADO_COLORS: Record<string, string> = {
  ACTIVO: "#10b981",
  FULL: "#f59e0b",
  NEW: "#3b82f6",
  LESIONADO: "#ef4444",
  DESACTIVADO: "#94a3b8",
  BECADO: "#8b5cf6",
};

const PIE_COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#94a3b8", "#8b5cf6"];

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export default function AdminDashboard() {
  const supabase = createClient();
  const [stats, setStats] = useState<Stats>({
    totalJugadores: 0, activos: 0, morosos: 0, partidosMes: 0,
    inscripcionesPendientes: 0, totalEntrenadores: 0, totalCategorias: 0, becados: 0,
    asistenciaPromedio: 0, ingresoMensual: 0,
  });
  const [sedeData, setSedeData] = useState<SedeData[]>([]);
  const [estadoData, setEstadoData] = useState<EstadoData[]>([]);
  const [pagoData, setPagoData] = useState<PagoMes[]>([]);
  const [inscRecientes, setInscRecientes] = useState<InscripcionReciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch("/api/sync-datafutbol", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        setSyncResult(`Sync OK: ${data.actualizados} actualizados, ${data.omitidos} omitidos, ${data.errores} errores`);
        loadData();
      } else {
        setSyncResult(`Error: ${data.error || "desconocido"}`);
      }
    } catch (e: any) {
      setSyncResult(`Error: ${e.message}`);
    }
    setSyncing(false);
  }

  useEffect(() => {
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData() {
    setLoading(true);
    await load();
    setLoading(false);
  }

  async function load() {
    const [jugRes, morosRes, partRes, inscRes, entRes, catRes, sedesRes, mensRes, asistRes] = await Promise.all([
      supabase.from("jugadores").select("id, estado, sede_id, pago_mensual, numero_morosidad", { count: "exact", head: false }),
      supabase.from("jugadores").select("id", { count: "exact", head: true }).gt("numero_morosidad", 0).in("estado", ["ACTIVO", "FULL", "NEW", "BECADO"]),
      supabase.from("partidos").select("id", { count: "exact", head: true })
        .gte("fecha", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10)),
      supabase.from("inscripciones").select("id, nombre_jugador, nombre_apoderado, estado, created_at")
        .order("created_at", { ascending: false }).limit(5),
      supabase.from("entrenadores").select("id", { count: "exact", head: true }),
      supabase.from("categorias").select("id", { count: "exact", head: true }).eq("activa", true),
      supabase.from("sedes").select("id, nombre").eq("activa", true).order("nombre"),
      supabase.from("mensualidades").select("mes, estado, monto"),
      supabase.from("asistencia").select("marca"),
    ]);

    const jugadores = (jugRes.data ?? []) as any[];
    const activos = jugadores.filter((j) =>
      j.estado === "ACTIVO" || j.estado === "FULL" || j.estado === "NEW" || j.estado === "BECADO"
    ).length;
    const becados = jugadores.filter((j) => j.estado === "BECADO").length;

    const pendientes = ((inscRes.data ?? []) as any[]).filter((i) => i.estado === "PENDIENTE").length;

    const marcasAsist = (asistRes.data ?? []) as { marca: string }[];
    const totalMarcas = marcasAsist.length;
    const okMarcas = marcasAsist.filter((m) => m.marca === "OK").length;
    const asistPct = totalMarcas > 0 ? Math.round((okMarcas / totalMarcas) * 100) : 0;

    const activosPagantes = jugadores.filter((j: any) =>
      ["ACTIVO", "FULL", "NEW"].includes(j.estado)
    );
    const pagos = activosPagantes
      .map((j: any) => parseInt(j.pago_mensual, 10))
      .filter((v: number) => !isNaN(v) && v > 0);
    const ingresoMes = pagos.reduce((s: number, v: number) => s + v, 0);

    setStats({
      totalJugadores: jugRes.count ?? jugadores.length,
      activos,
      morosos: morosRes.count ?? 0,
      partidosMes: partRes.count ?? 0,
      inscripcionesPendientes: pendientes,
      totalEntrenadores: entRes.count ?? 0,
      totalCategorias: catRes.count ?? 0,
      becados,
      asistenciaPromedio: asistPct,
      ingresoMensual: ingresoMes,
    });

    const sedes = (sedesRes.data ?? []) as { id: string; nombre: string }[];
    const sedeMap = new Map<string, { nombre: string; total: number; activos: number }>();
    sedes.forEach((s) => sedeMap.set(s.id, { nombre: s.nombre, total: 0, activos: 0 }));
    jugadores.forEach((j) => {
      const entry = sedeMap.get(j.sede_id);
      if (entry) {
        entry.total++;
        if (j.estado === "ACTIVO" || j.estado === "FULL" || j.estado === "NEW" || j.estado === "BECADO") {
          entry.activos++;
        }
      }
    });
    setSedeData(
      Array.from(sedeMap.values())
        .map((v) => ({ nombre: v.nombre.length > 15 ? v.nombre.slice(0, 15) + "…" : v.nombre, jugadores: v.total, activos: v.activos }))
        .sort((a, b) => b.jugadores - a.jugadores)
    );

    const estadoCount = new Map<string, number>();
    jugadores.forEach((j) => {
      estadoCount.set(j.estado, (estadoCount.get(j.estado) ?? 0) + 1);
    });
    setEstadoData(
      Array.from(estadoCount.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
    );

    const mensualidades = (mensRes.data ?? []) as { mes: string; estado: string }[];
    const now = new Date();
    const pagosPorMes: PagoMes[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mesKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const del = mensualidades.filter((m) => m.mes.startsWith(mesKey));
      pagosPorMes.push({
        mes: MESES[d.getMonth()],
        pagados: del.filter((m) => m.estado === "PAGADO").length,
        atrasados: del.filter((m) => m.estado === "ATRASADO").length,
        pendientes: del.filter((m) => m.estado === "PENDIENTE").length,
      });
    }
    setPagoData(pagosPorMes);

    setInscRecientes((inscRes.data ?? []) as InscripcionReciente[]);
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
          <Loader2 className="relative h-10 w-10 animate-spin text-primary" />
        </div>
        <p className="text-sm text-muted-foreground">Cargando panel...</p>
      </div>
    );
  }

  const retencion = stats.totalJugadores > 0
    ? Math.round((stats.activos / stats.totalJugadores) * 100)
    : 0;

  const hoy = new Date();
  const fechaHoy = hoy.toLocaleDateString("es-CL", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 pb-8">
      {/* ── Header ── */}
      <div className="animate-fade-in-up relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
        <div className="absolute -bottom-4 right-20 h-20 w-20 rounded-full bg-primary/5 blur-xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
                <Zap className="h-4 w-4 text-primary" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Panel Admin</h1>
            </div>
            <p className="mt-1 text-sm capitalize text-muted-foreground">
              {fechaHoy}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSync}
              disabled={syncing}
              className="gap-1.5 rounded-xl border-primary/20 text-xs hover:bg-primary/5"
            >
              {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Sincronizar
            </Button>
            <Badge variant="outline" className="rounded-xl border-primary/20 text-xs">
              <Activity className="mr-1 h-3 w-3" /> 360°
            </Badge>
          </div>
        </div>
      </div>

      {syncResult && (
        <div className={`rounded-xl border p-3 text-xs ${syncResult.startsWith("Error") ? "border-red-500/30 bg-red-500/10 text-red-400" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"}`}>
          {syncResult}
        </div>
      )}

      {/* ── KPI Row 1: Principal ── */}
      <div className="animate-fade-in-up-delay-1 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KPICard
          icon={Users}
          label="Jugadores"
          value={stats.totalJugadores}
          accent="bg-primary/10 text-primary"
          iconBg="bg-primary/15"
        />
        <KPICard
          icon={UserCheck}
          label="Activos"
          value={stats.activos}
          accent="bg-emerald-500/10 text-emerald-400"
          iconBg="bg-emerald-500/15"
          subtitle={`${retencion}% retención`}
        />
        <KPICard
          icon={AlertCircle}
          label="Pagos atrasados"
          value={stats.morosos}
          accent="bg-red-500/10 text-red-400"
          iconBg="bg-red-500/15"
          alert={stats.morosos > 0}
        />
        <KPICard
          icon={Trophy}
          label="Partidos (mes)"
          value={stats.partidosMes}
          accent="bg-amber-500/10 text-amber-400"
          iconBg="bg-amber-500/15"
        />
      </div>

      {/* ── KPI Row 2: Secundario ── */}
      <div className="animate-fade-in-up-delay-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KPICard
          icon={MapPin}
          label="Categorías"
          value={stats.totalCategorias}
          accent="bg-blue-500/10 text-blue-400"
          iconBg="bg-blue-500/15"
        />
        <KPICard
          icon={UserCog}
          label="Entrenadores"
          value={stats.totalEntrenadores}
          accent="bg-violet-500/10 text-violet-400"
          iconBg="bg-violet-500/15"
        />
        <KPICard
          icon={Activity}
          label="Asistencia"
          value={stats.asistenciaPromedio}
          accent="bg-cyan-500/10 text-cyan-400"
          iconBg="bg-cyan-500/15"
          subtitle="% presentes"
        />
        <KPICard
          icon={UserPlus}
          label="Inscripciones"
          value={stats.inscripcionesPendientes}
          accent="bg-amber-500/10 text-amber-400"
          iconBg="bg-amber-500/15"
          href="/admin/inscripciones"
          subtitle="pendientes"
        />
      </div>

      {/* ── Ingreso mensual: Hero Card ── */}
      <div className="animate-fade-in-up-delay-3 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#ff2e93] to-[#c70f6e] p-6 text-white shadow-lg shadow-[#ff2e93]/20">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-2 right-16 h-16 w-16 rounded-full bg-white/5 blur-xl" />
        <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/80">Ingreso mensual estimado</p>
              <p className="text-3xl font-bold tracking-tight">
                ${stats.ingresoMensual.toLocaleString("es-CL")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-white/80">
            <span className="rounded-lg bg-white/10 px-2.5 py-1">{stats.activos} activos</span>
            <span className="rounded-lg bg-white/10 px-2.5 py-1">{stats.becados} becados</span>
            <Link href="/admin/proyeccion" className="group flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 font-medium text-white transition-all hover:bg-white/25">
              Proyección
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="animate-fade-in-up-delay-4 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden rounded-2xl border-0 shadow-sm">
          <CardHeader className="border-b border-border/50 bg-muted/30 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                <MapPin className="h-3.5 w-3.5 text-primary" />
              </div>
              Jugadores por sede
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {sedeData.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Sin datos</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={sedeData} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis
                    dataKey="nombre"
                    type="category"
                    width={100}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      fontSize: 12,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    }}
                  />
                  <Bar dataKey="activos" name="Activos" fill="#10b981" radius={[0, 6, 6, 0]} />
                  <Bar dataKey="jugadores" name="Total" fill="var(--primary)" radius={[0, 6, 6, 0]} opacity={0.3} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border-0 shadow-sm">
          <CardHeader className="border-b border-border/50 bg-muted/30 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                <Users className="h-3.5 w-3.5 text-primary" />
              </div>
              Estado de jugadores
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {estadoData.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Sin datos</p>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={200}>
                  <PieChart>
                    <Pie
                      data={estadoData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {estadoData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={ESTADO_COLORS[entry.name] ?? PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: 12,
                        fontSize: 12,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2">
                  {estadoData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2.5 text-xs">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ background: ESTADO_COLORS[entry.name] ?? PIE_COLORS[index % PIE_COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{entry.name}</span>
                      <span className="font-bold">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Tendencia de pagos ── */}
      <Card className="overflow-hidden rounded-2xl border-0 shadow-sm">
        <CardHeader className="border-b border-border/50 bg-muted/30 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15">
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            Tendencia de pagos
            <span className="text-xs font-normal text-muted-foreground">(últimos 6 meses)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {pagoData.every((p) => p.pagados === 0 && p.atrasados === 0 && p.pendientes === 0) ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Sin datos de pagos</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={pagoData} margin={{ left: 0, right: 12, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="pagados" name="Pagados" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2 }} />
                <Line type="monotone" dataKey="atrasados" name="Atrasados" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2 }} />
                <Line type="monotone" dataKey="pendientes" name="Pendientes" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* ── Inscripciones + Quick Links ── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden rounded-2xl border-0 shadow-sm">
          <CardHeader className="border-b border-border/50 bg-muted/30 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                  <UserPlus className="h-3.5 w-3.5 text-primary" />
                </div>
                Inscripciones recientes
              </CardTitle>
              <Link href="/admin/inscripciones" className="flex items-center gap-1 text-xs text-primary hover:underline">
                Ver todas <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {inscRecientes.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Sin inscripciones</p>
            ) : (
              <div className="space-y-2">
                {inscRecientes.map((insc) => (
                  <div key={insc.id} className="flex items-center justify-between rounded-xl border border-border/50 p-3 transition-colors hover:bg-muted/30">
                    <div>
                      <p className="text-sm font-semibold">{insc.nombre_jugador}</p>
                      <p className="text-xs text-muted-foreground">{insc.nombre_apoderado}</p>
                    </div>
                    <Badge
                      className={`rounded-lg text-[10px] font-semibold ${
                        insc.estado === "PENDIENTE"
                          ? "bg-amber-500/15 text-amber-400 hover:bg-amber-500/15"
                          : insc.estado === "APROBADA"
                          ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/15"
                          : "bg-red-500/15 text-red-400 hover:bg-red-500/15"
                      }`}
                    >
                      {insc.estado === "PENDIENTE" && <Clock className="mr-1 h-3 w-3" />}
                      {insc.estado}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Accesos rápidos ── */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
              <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
            </div>
            <h2 className="text-sm font-semibold">Accesos rápidos</h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <QuickLink href="/admin/pagos" icon={DollarSign} title="Gestión de Pagos" desc="Registrar pagos, ver morosos" color="bg-emerald-500/15 text-emerald-400" />
            <QuickLink href="/entrenador/jugadores" icon={Users} title="Data Jugadores" desc="Buscar, fichas completas" color="bg-primary/10 text-primary" />
            <QuickLink href="/admin/sedes" icon={MapPin} title="Sedes y Categorías" desc="Administrar sedes" color="bg-blue-500/15 text-blue-400" />
            <QuickLink href="/admin/usuarios" icon={UserCog} title="Usuarios" desc="Perfiles, roles" color="bg-violet-500/15 text-violet-400" />
            <QuickLink href="/admin/inscripciones" icon={UserPlus} title="Inscripciones" desc="Revisar pendientes" color="bg-amber-500/15 text-amber-400" />
            <QuickLink href="/admin/reportes" icon={FileSpreadsheet} title="Reportes" desc="Exportar datos CSV" color="bg-cyan-500/15 text-cyan-400" />
            <QuickLink href="/entrenador/dashboard" icon={Activity} title="Dashboard DT" desc="Vista entrenador" color="bg-primary/10 text-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({
  icon: Icon,
  label,
  value,
  accent,
  iconBg,
  subtitle,
  href,
  alert,
}: {
  icon: any;
  label: string;
  value: number;
  accent: string;
  iconBg: string;
  subtitle?: string;
  href?: string;
  alert?: boolean;
}) {
  const content = (
    <Card className={`group relative overflow-hidden rounded-2xl border-0 shadow-sm transition-all hover:shadow-md ${href ? "cursor-pointer" : ""}`}>
      {alert && <div className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-red-500" />}
      <CardContent className="flex items-center gap-3 p-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-5 w-5 ${accent.split(" ").pop()}`} />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold leading-tight tracking-tight">{value.toLocaleString("es-CL")}</p>
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          {subtitle && <p className="text-[10px] text-muted-foreground/70">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function QuickLink({
  href,
  icon: Icon,
  title,
  desc,
  color,
}: {
  href: string;
  icon: any;
  title: string;
  desc: string;
  color: string;
}) {
  return (
    <Link href={href}>
      <Card className="group h-full cursor-pointer overflow-hidden rounded-xl border-0 shadow-sm transition-all hover:shadow-md">
        <CardContent className="flex items-center gap-3 p-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold">{title}</p>
            <p className="truncate text-[11px] text-muted-foreground">{desc}</p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
        </CardContent>
      </Card>
    </Link>
  );
}
