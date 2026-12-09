"use client";

import { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Loader2,
  Users,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Database,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  ChevronDown,
} from "lucide-react";

interface Sede {
  id: string;
  nombre: string;
}

interface Categoria {
  id: string;
  nombre: string;
  sede_id: string;
}

interface Jugador {
  id: string;
  rut: string | null;
  nombre: string;
  estado: string | null;
  estado_mes: string | null;
  pago_mensual: string | null;
  numero_morosidad: number | null;
  fecha_nacimiento: string | null;
  anio_nacimiento: number | null;
  sede_id: string | null;
  categoria_id: string | null;
  tipo: string | null;
  nivel: string | null;
  subnivel: string | null;
  posicion_principal: string | null;
  pie_dominante: string | null;
  email_jugador: string | null;
  telefono_jugador: string | null;
  telefono_apoderado: string | null;
  fecha_ingreso: string | null;
  fecha_salida: string | null;
  sexo: string | null;
  comuna: string | null;
  nombre_apoderado: string | null;
  email_apoderado: string | null;
  rut_apoderado: string | null;
  sede_nombre?: string;
  categoria_nombre?: string;
}

type SortField = keyof Jugador;
type SortDir = "asc" | "desc";

const ESTADOS = ["ACTIVO", "FULL", "NEW", "LESIONADO", "DESACTIVADO", "BECADO"];
const ESTADOS_MES = ["SEGURO", "INSEGURO", "OUT"];
const TIPOS = ["PRO", "ADULTO", "RECREATIVO"];
const PAGE_SIZE = 50;

const estadoStyle: Record<string, string> = {
  ACTIVO: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  FULL: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  NEW: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  LESIONADO: "bg-red-500/15 text-red-400 border-red-500/30",
  DESACTIVADO: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  BECADO: "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

const estadoMesStyle: Record<string, string> = {
  SEGURO: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  INSEGURO: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  OUT: "bg-red-500/15 text-red-400 border-red-500/30",
};

function calcularEdad(fechaNac: string | null): number | null {
  if (!fechaNac) return null;
  const hoy = new Date();
  const nac = new Date(fechaNac);
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad;
}

function formatFecha(fecha: string | null): string {
  if (!fecha) return "—";
  const d = new Date(fecha);
  return d.toLocaleDateString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function calcularDuracion(ingreso: string | null, salida: string | null): string {
  if (!ingreso) return "—";
  const inicio = new Date(ingreso);
  const fin = salida ? new Date(salida) : new Date();
  const meses = (fin.getFullYear() - inicio.getFullYear()) * 12 + (fin.getMonth() - inicio.getMonth());
  if (meses < 1) return "<1 mes";
  if (meses < 12) return `${meses} mes${meses > 1 ? "es" : ""}`;
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  return resto > 0 ? `${anios}a ${resto}m` : `${anios} año${anios > 1 ? "s" : ""}`;
}

export default function AdminJugadoresPage() {
  const supabase = createClient();
  const [jugadores, setJugadores] = useState<Jugador[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroEstadoMes, setFiltroEstadoMes] = useState("todos");
  const [filtroSede, setFiltroSede] = useState("todos");
  const [filtroCategoria, setFiltroCategoria] = useState("todos");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtersOpen, setFiltersOpen] = useState(true);

  // Paginación
  const [page, setPage] = useState(0);

  // Orden
  const [sortField, setSortField] = useState<SortField>("nombre");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  // Detalle expandido
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function cargar() {
      setLoading(true);
      const [jRes, sRes, cRes] = await Promise.all([
        supabase.from("jugadores").select("*"),
        supabase.from("sedes").select("id, nombre"),
        supabase.from("categorias").select("id, nombre, sede_id"),
      ]);

      const sedesMap = new Map((sRes.data ?? []).map((s: Sede) => [s.id, s.nombre]));
      const catsMap = new Map((cRes.data ?? []).map((c: Categoria) => [c.id, c.nombre]));

      const jugList: Jugador[] = (jRes.data ?? []).map((j: any) => ({
        ...j,
        sede_nombre: j.sede_id ? sedesMap.get(j.sede_id) ?? "—" : "—",
        categoria_nombre: j.categoria_id ? catsMap.get(j.categoria_id) ?? "—" : "—",
      }));

      setJugadores(jugList);
      setSedes(sRes.data ?? []);
      setCategorias(cRes.data ?? []);
      setLoading(false);
    }
    cargar();
  }, []);

  const categoriasFiltered = useMemo(() => {
    if (filtroSede === "todos") return categorias;
    return categorias.filter((c) => c.sede_id === filtroSede);
  }, [categorias, filtroSede]);

  const filtered = useMemo(() => {
    let list = jugadores;
    if (busqueda) {
      const q = busqueda.toLowerCase();
      list = list.filter(
        (j) =>
          j.nombre.toLowerCase().includes(q) ||
          (j.rut && j.rut.toLowerCase().includes(q)) ||
          (j.email_jugador && j.email_jugador.toLowerCase().includes(q))
      );
    }
    if (filtroEstado !== "todos") list = list.filter((j) => j.estado === filtroEstado);
    if (filtroEstadoMes !== "todos") list = list.filter((j) => j.estado_mes === filtroEstadoMes);
    if (filtroSede !== "todos") list = list.filter((j) => j.sede_id === filtroSede);
    if (filtroCategoria !== "todos") list = list.filter((j) => j.categoria_id === filtroCategoria);
    if (filtroTipo !== "todos") list = list.filter((j) => j.tipo === filtroTipo);
    return list;
  }, [jugadores, busqueda, filtroEstado, filtroEstadoMes, filtroSede, filtroCategoria, filtroTipo]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let va: any = a[sortField];
      let vb: any = b[sortField];
      if (va == null) va = "";
      if (vb == null) vb = "";
      if (typeof va === "number" && typeof vb === "number") {
        return sortDir === "asc" ? va - vb : vb - va;
      }
      const sa = String(va).toLowerCase();
      const sb = String(vb).toLowerCase();
      return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });
    return copy;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [busqueda, filtroEstado, filtroEstadoMes, filtroSede, filtroCategoria, filtroTipo]);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  }

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroEstado("todos");
    setFiltroEstadoMes("todos");
    setFiltroSede("todos");
    setFiltroCategoria("todos");
    setFiltroTipo("todos");
  }

  const hayFiltros = busqueda || filtroEstado !== "todos" || filtroEstadoMes !== "todos" || filtroSede !== "todos" || filtroCategoria !== "todos" || filtroTipo !== "todos";

  function exportarCSV() {
    const headers = ["RUT", "Nombre", "Estado", "Estado Mes", "Pago Mens.", "N° Mor.", "Fecha Nac.", "Año", "Edad", "Sede", "Tipo", "Categoría", "Nivel", "Sub-Nivel", "Posición", "Pie Hábil", "Email Jugador", "Tel. Jugador", "Tel. Apoderado", "Fecha Ingreso", "Fecha Salida", "Duración", "Sexo", "Comuna"];
    const rows = sorted.map((j) => [
      j.rut ?? "",
      j.nombre,
      j.estado ?? "",
      j.estado_mes ?? "",
      j.pago_mensual ?? "",
      j.numero_morosidad ?? "",
      formatFecha(j.fecha_nacimiento),
      j.anio_nacimiento ?? "",
      calcularEdad(j.fecha_nacimiento) ?? "",
      j.sede_nombre ?? "",
      j.tipo ?? "",
      j.categoria_nombre ?? "",
      j.nivel ?? "",
      j.subnivel ?? "",
      j.posicion_principal ?? "",
      j.pie_dominante ?? "",
      j.email_jugador ?? "",
      j.telefono_jugador ?? "",
      j.telefono_apoderado ?? "",
      formatFecha(j.fecha_ingreso),
      formatFecha(j.fecha_salida),
      calcularDuracion(j.fecha_ingreso, j.fecha_salida),
      j.sexo ?? "",
      j.comuna ?? "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jugadores_af_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Cargando jugadores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Database className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Data Jugadores</h1>
            <p className="text-xs text-muted-foreground">
              {sorted.length} de {jugadores.length} jugadores
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportarCSV}
            className="gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Barra de búsqueda + toggle filtros */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, RUT o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-9 text-sm"
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <Button
          variant={filtersOpen ? "default" : "outline"}
          size="sm"
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="gap-1.5 text-xs shrink-0"
        >
          <Filter className="h-3.5 w-3.5" />
          Filtros
          <ChevronDown className={`h-3 w-3 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
        </Button>
        {hayFiltros && (
          <Button
            variant="ghost"
            size="sm"
            onClick={limpiarFiltros}
            className="gap-1 text-xs text-muted-foreground shrink-0"
          >
            <X className="h-3 w-3" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Panel de filtros */}
      <div className={`overflow-hidden transition-all duration-200 ${filtersOpen ? "max-h-[200px] opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 rounded-xl border border-border bg-card p-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Estado</label>
            <Select value={filtroEstado} onValueChange={(v) => setFiltroEstado(v ?? "todos")}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {ESTADOS.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Estado Mes</label>
            <Select value={filtroEstadoMes} onValueChange={(v) => setFiltroEstadoMes(v ?? "todos")}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {ESTADOS_MES.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Sede</label>
            <Select value={filtroSede} onValueChange={(v) => { setFiltroSede(v ?? "todos"); setFiltroCategoria("todos"); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas</SelectItem>
                {sedes.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Categoría</label>
            <Select value={filtroCategoria} onValueChange={(v) => setFiltroCategoria(v ?? "todos")}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas</SelectItem>
                {categoriasFiltered.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Tipo</label>
            <Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v ?? "todos")}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {TIPOS.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-8 text-center text-[11px]">#</TableHead>
              <TableHead>
                <button onClick={() => handleSort("rut")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  RUT <SortIcon field="rut" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("nombre")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Jugador <SortIcon field="nombre" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("estado")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Estado <SortIcon field="estado" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("estado_mes")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Mes <SortIcon field="estado_mes" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("pago_mensual")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Pago <SortIcon field="pago_mensual" />
                </button>
              </TableHead>
              <TableHead className="text-center">
                <button onClick={() => handleSort("numero_morosidad")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Mor. <SortIcon field="numero_morosidad" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("anio_nacimiento")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Año <SortIcon field="anio_nacimiento" />
                </button>
              </TableHead>
              <TableHead className="text-center text-[11px] font-semibold uppercase tracking-wider">Edad</TableHead>
              <TableHead>
                <button onClick={() => handleSort("sede_nombre")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Sede <SortIcon field="sede_nombre" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("tipo")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Tipo <SortIcon field="tipo" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("categoria_nombre")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Cat. <SortIcon field="categoria_nombre" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("nivel")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Nivel <SortIcon field="nivel" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("posicion_principal")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Posición <SortIcon field="posicion_principal" />
                </button>
              </TableHead>
              <TableHead>
                <button onClick={() => handleSort("pie_dominante")} className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider">
                  Pie <SortIcon field="pie_dominante" />
                </button>
              </TableHead>
              <TableHead className="w-10 text-center text-[11px]">
                <Eye className="h-3.5 w-3.5 mx-auto text-muted-foreground" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={16} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Users className="h-8 w-8 opacity-40" />
                    <p className="text-sm">No se encontraron jugadores</p>
                    {hayFiltros && (
                      <Button variant="ghost" size="sm" onClick={limpiarFiltros} className="text-xs">
                        Limpiar filtros
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paged.map((j, i) => {
                const edad = calcularEdad(j.fecha_nacimiento);
                const isExpanded = expandedId === j.id;
                return (
                  <>
                    <TableRow
                      key={j.id}
                      className={`text-xs cursor-pointer transition-colors ${isExpanded ? "bg-primary/5" : ""}`}
                      onClick={() => setExpandedId(isExpanded ? null : j.id)}
                    >
                      <TableCell className="text-center text-[11px] text-muted-foreground font-mono">
                        {page * PAGE_SIZE + i + 1}
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">{j.rut ?? "—"}</TableCell>
                      <TableCell className="font-medium max-w-[180px] truncate">{j.nombre}</TableCell>
                      <TableCell>
                        {j.estado ? (
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${estadoStyle[j.estado] ?? "bg-muted text-muted-foreground border-border"}`}>
                            {j.estado}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        {j.estado_mes ? (
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${estadoMesStyle[j.estado_mes] ?? "bg-muted text-muted-foreground border-border"}`}>
                            {j.estado_mes}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">{j.pago_mensual ?? "—"}</TableCell>
                      <TableCell className="text-center">
                        {j.numero_morosidad != null ? (
                          <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                            j.numero_morosidad > 0 ? "bg-red-500/15 text-red-400" : "bg-emerald-500/15 text-emerald-400"
                          }`}>
                            {j.numero_morosidad}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">{j.anio_nacimiento ?? "—"}</TableCell>
                      <TableCell className="text-center text-[11px]">{edad ?? "—"}</TableCell>
                      <TableCell className="text-[11px]">{j.sede_nombre ?? "—"}</TableCell>
                      <TableCell>
                        {j.tipo ? (
                          <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium">
                            {j.tipo}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell className="text-[11px]">{j.categoria_nombre ?? "—"}</TableCell>
                      <TableCell className="text-[11px]">{j.nivel ?? "—"}</TableCell>
                      <TableCell className="text-[11px] max-w-[120px] truncate">{j.posicion_principal ?? "—"}</TableCell>
                      <TableCell className="text-[11px]">{j.pie_dominante ?? "—"}</TableCell>
                      <TableCell className="text-center">
                        <ChevronDown className={`h-3.5 w-3.5 mx-auto text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <TableRow key={`${j.id}-detail`} className="bg-muted/30 hover:bg-muted/30">
                        <TableCell colSpan={16}>
                          <div className="grid grid-cols-2 gap-x-8 gap-y-2 py-2 px-4 sm:grid-cols-3 lg:grid-cols-4 text-xs">
                            <Detail label="Sub-Nivel" value={j.subnivel} />
                            <Detail label="Sexo" value={j.sexo} />
                            <Detail label="Comuna" value={j.comuna} />
                            <Detail label="Fecha Nacimiento" value={formatFecha(j.fecha_nacimiento)} />
                            <Detail label="Fecha Ingreso" value={formatFecha(j.fecha_ingreso)} />
                            <Detail label="Fecha Salida" value={formatFecha(j.fecha_salida)} />
                            <Detail label="Duración" value={calcularDuracion(j.fecha_ingreso, j.fecha_salida)} />
                            <Detail label="Email Jugador" value={j.email_jugador} />
                            <Detail label="Tel. Jugador" value={j.telefono_jugador} />
                            <Detail label="Apoderado" value={j.nombre_apoderado} />
                            <Detail label="Email Apoderado" value={j.email_apoderado} />
                            <Detail label="RUT Apoderado" value={j.rut_apoderado} />
                            <Detail label="Tel. Apoderado" value={j.telefono_apoderado} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-muted-foreground">
            Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, sorted.length)} de {sorted.length}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 7) {
                pageNum = i;
              } else if (page < 4) {
                pageNum = i;
              } else if (page > totalPages - 5) {
                pageNum = totalPages - 7 + i;
              } else {
                pageNum = page - 3 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPage(pageNum)}
                  className="h-7 w-7 p-0 text-xs"
                >
                  {pageNum + 1}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(page + 1)}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      <p className="text-xs text-foreground mt-0.5">{value || "—"}</p>
    </div>
  );
}
