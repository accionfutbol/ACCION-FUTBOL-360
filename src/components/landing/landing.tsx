import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Home,
  Megaphone,
  RefreshCw,
  Shield,
  Shirt,
  Star,
  Table2,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const NAV = [
  { href: "#plataforma", label: "Plataforma" },
  { href: "#modulos", label: "Módulos" },
  { href: "#perfiles", label: "Perfiles" },
  { href: "#como-funciona", label: "Cómo funciona" },
];

const CIFRAS = [
  { valor: "1 hora", texto: "Sincronización automática con DATA FÚTBOL" },
  { valor: "3 perfiles", texto: "Administración, entrenadores y apoderados" },
  { valor: "+20", texto: "Módulos, de la asistencia al informe en PDF" },
  { valor: "100%", texto: "En línea, desde el celular o el computador" },
];

const MODULOS: { icon: LucideIcon; titulo: string; texto: string }[] = [
  { icon: Users, titulo: "Jugadores y fichas", texto: "Base completa por sede y categoría, con estado, pagos y datos de contacto." },
  { icon: ClipboardCheck, titulo: "Asistencia", texto: "Registro diario por categoría, justificaciones, lesiones y reporte de cada entrenamiento." },
  { icon: Star, titulo: "Evaluaciones", texto: "Notas técnicas, físicas y actitudinales por semestre, y pruebas físicas con su evolución." },
  { icon: Trophy, titulo: "Partidos y torneos", texto: "Convocatorias, minutos jugados, goles y resultados de cada partido." },
  { icon: Wallet, titulo: "Pagos y morosidad", texto: "Mensualidades, atrasos y proyección de ingresos de la academia." },
  { icon: Shirt, titulo: "Uniformes", texto: "Solicitudes y entregas de poleras, polerones y uniformes por jugador." },
  { icon: BarChart3, titulo: "Reportes y retención", texto: "Indicadores por sede, retención de jugadores e informes en PDF." },
  { icon: Megaphone, titulo: "Comunicaciones", texto: "Avisos, alertas y certificados para el cuerpo técnico y las familias." },
];

const PERFILES: { icon: LucideIcon; titulo: string; foto: string; puntos: string[] }[] = [
  {
    icon: Shield,
    titulo: "Administración",
    foto: "/img/equipo.jpg",
    puntos: [
      "Panel con los indicadores de toda la academia",
      "Pagos, morosidad y proyección de ingresos",
      "Usuarios, entrenadores e inscripciones",
    ],
  },
  {
    icon: ClipboardList,
    titulo: "Entrenadores",
    foto: "/img/control.jpg",
    puntos: [
      "Planificación y asistencia de sus categorías",
      "Evaluaciones técnicas y físicas",
      "Partidos, convocatorias y reportes",
    ],
  },
  {
    icon: Home,
    titulo: "Apoderados",
    foto: "/img/partido.jpg",
    puntos: [
      "Asistencia y evaluaciones de su hijo",
      "Estado de pagos y uniformes",
      "Credencial y justificación de inasistencias",
    ],
  },
];

const PASOS: { icon: LucideIcon; titulo: string; texto: string }[] = [
  { icon: Table2, titulo: "Se registra en DATA FÚTBOL", texto: "El equipo sigue trabajando en su planilla de siempre, sin cambiar su forma de trabajo." },
  { icon: RefreshCw, titulo: "Se sincroniza solo", texto: "Cada hora la plataforma toma los cambios de forma segura, sin dejar planillas públicas." },
  { icon: BarChart3, titulo: "Se gestiona en la 360", texto: "Cada perfil ve sus indicadores, alertas y reportes al día, en un solo lugar." },
];

function Titulo({ eyebrow, children, centrado = true }: { eyebrow: string; children: React.ReactNode; centrado?: boolean }) {
  return (
    <div className={centrado ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#ff2e93]">{eyebrow}</p>
      <h2 className="font-display mt-3 text-5xl leading-[0.95] text-white sm:text-6xl">{children}</h2>
    </div>
  );
}

export function Landing() {
  return (
    <div className="bg-[#0a0a0a] text-[#f5f5f5]">
      {/* ── Navegación ── */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#0a0a0a]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo-af.jpg" alt="Acción Fútbol" width={36} height={36} className="rounded" priority />
            <span className="font-display text-2xl leading-none">
              Acción Fútbol <span className="text-[#ff2e93]">360</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-xs font-bold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-[#ff2e93]">
                {n.label}
              </a>
            ))}
          </nav>
          <Link href="/login" className="btn-pill btn-pill-primary !px-5 !py-2.5">
            Ingresar
          </Link>
        </div>
      </header>

      {/* ── Portada ── */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pt-16">
        <Image
          src="/img/entrenamiento.jpg"
          alt="Entrenamiento de jugadores de Acción Fútbol"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/75 to-[#0a0a0a]" />
        <span
          aria-hidden
          className="font-display pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[22vw] leading-none text-white/[0.04]"
        >
          Gestión 360
        </span>

        <div className="animate-fade-in-up relative z-10 mx-auto max-w-4xl text-center">
          <Image
            src="/logo-af.jpg"
            alt=""
            width={120}
            height={120}
            className="mx-auto rounded-2xl drop-shadow-[0_0_30px_rgba(255,46,147,0.35)]"
          />
          <span className="mt-6 inline-block rounded-full bg-[#ff2e93] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
            Plataforma de gestión 360
          </span>
          <h1 className="font-display mt-5 text-6xl leading-[0.9] sm:text-8xl">
            Gestión de <span className="text-[#ff2e93]">alto rendimiento</span>
          </h1>
          <p className="mt-5 text-base font-medium text-white/85 sm:text-lg">
            Academia Profesional de Fútbol — Santiago, Chile
          </p>
          <p className="font-display mt-2 text-xl tracking-[0.08em] text-[#ff2e93] sm:text-2xl">
            Jugadores · Entrenamientos · Evaluaciones · Pagos
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            Toda la gestión de la academia en un solo lugar: lo que pasa en cada sede, cada
            categoría y cada jugador, al día y al alcance del equipo.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/login" className="btn-pill btn-pill-primary">
              Ingresar a la plataforma
            </Link>
            <a href="#modulos" className="btn-pill btn-pill-outline">
              Conocer los módulos
            </a>
          </div>
        </div>

        <a href="#plataforma" aria-label="Bajar" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white/50 transition-colors hover:text-white">
          <ChevronDown className="h-7 w-7 animate-bounce" />
        </a>
      </section>

      {/* ── Cifras ── */}
      <section id="plataforma" className="scroll-mt-16 border-y border-white/5 bg-[#0a0a0a] px-5 py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 lg:grid-cols-4">
          {CIFRAS.map((c) => (
            <div key={c.valor} className="text-center">
              <p className="font-display text-5xl leading-none text-[#ff2e93] sm:text-6xl">{c.valor}</p>
              <p className="mx-auto mt-2 max-w-[14rem] text-xs font-medium uppercase tracking-[0.12em] text-white/60">{c.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Plataforma ── */}
      <section className="px-5 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <Titulo eyebrow="La plataforma" centrado={false}>
              Todo el club, <span className="text-[#ff2e93]">en un solo lugar</span>
            </Titulo>
            <p className="mt-6 text-base leading-relaxed text-white/70">
              La 360 reúne la información deportiva y administrativa de Acción Fútbol. Lo que antes
              estaba repartido en planillas, formularios y mensajes ahora se consulta en un solo panel,
              con los datos actualizados y ordenados por sede y categoría.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                ["Una sola fuente de datos", "Jugadores, asistencia, evaluaciones y pagos conectados entre sí."],
                ["Información al día", "Los cambios de DATA FÚTBOL llegan solos, cada hora."],
                ["Decisiones con datos", "Indicadores de retención, morosidad y rendimiento listos para analizar."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff2e93] shadow-[0_0_12px_rgba(255,46,147,0.8)]" />
                  <div>
                    <p className="font-semibold text-white">{t}</p>
                    <p className="text-sm text-white/60">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10">
            <Image src="/img/equipo.jpg" alt="Plantel de Acción Fútbol" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <p className="font-display absolute bottom-5 left-6 text-3xl text-white">
              Formando jugadores, <span className="text-[#ff2e93]">gestionando el club</span>
            </p>
          </div>
        </div>
      </section>

      {/* ── Módulos ── */}
      <section id="modulos" className="scroll-mt-16 bg-[#1a1a1a] px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <Titulo eyebrow="Módulos">
            Herramientas para <span className="text-[#ff2e93]">cada área</span>
          </Titulo>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULOS.map(({ icon: Icon, titulo, texto }) => (
              <div
                key={titulo}
                className="group rounded-2xl border border-white/[0.07] bg-[#121212] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#ff2e93]/50 hover:shadow-[0_20px_40px_-20px_rgba(255,46,147,0.5)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff2e93]/12 text-[#ff2e93] transition-colors group-hover:bg-[#ff2e93] group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-5 text-2xl leading-none text-white">{titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Perfiles ── */}
      <section id="perfiles" className="scroll-mt-16 px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <Titulo eyebrow="Perfiles">
            Una plataforma, <span className="text-[#ff2e93]">tres miradas</span>
          </Titulo>
          <p className="mx-auto mt-4 max-w-2xl text-center text-white/60">
            Cada persona entra con su cuenta y ve solo lo que necesita para su trabajo.
          </p>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PERFILES.map(({ icon: Icon, titulo, foto, puntos }) => (
              <div key={titulo} className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#121212]">
                <div className="relative h-44">
                  <Image src={foto} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-[center_30%]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-black/40 to-transparent" />
                  <div className="absolute bottom-4 left-6 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff2e93] text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-3xl leading-none text-white">{titulo}</h3>
                  </div>
                </div>
                <ul className="space-y-3 p-6">
                  {puntos.map((p) => (
                    <li key={p} className="flex gap-3 text-sm text-white/70">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2e93]" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cómo funciona ── */}
      <section id="como-funciona" className="relative scroll-mt-16 overflow-hidden px-5 py-24">
        <Image src="/img/disputa.jpg" alt="" fill sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-[#0a0a0a]/90" />
        <div className="relative mx-auto max-w-6xl">
          <Titulo eyebrow="Cómo funciona">
            Del registro <span className="text-[#ff2e93]">a la decisión</span>
          </Titulo>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PASOS.map(({ icon: Icon, titulo, texto }, i) => (
              <div key={titulo} className="relative rounded-3xl border border-white/10 bg-black/50 p-8 backdrop-blur-sm">
                <span className="font-display absolute right-6 top-4 text-7xl leading-none text-white/[0.06]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <Icon className="h-8 w-8 text-[#ff2e93]" />
                <h3 className="font-display mt-5 text-3xl leading-none text-white">{titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/65">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Llamado final ── */}
      <section className="px-5 py-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ff2e93] to-[#c70f6e] px-8 py-16 text-center shadow-[0_30px_80px_-30px_rgba(255,46,147,0.7)]">
          <span aria-hidden className="font-display pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9rem] leading-none text-white/10">
            Acción Fútbol
          </span>
          <h2 className="font-display relative text-5xl leading-[0.95] text-white sm:text-6xl">
            Gestionemos juntos la academia
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/85">
            Ingresa con la cuenta que te entregó la administración de Acción Fútbol.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/login" className="btn-pill bg-white text-[#c70f6e] hover:bg-white/90">
              Ingresar a la plataforma
            </Link>
            <Link href="/inscripcion" className="btn-pill btn-pill-outline">
              Inscribir a un jugador
            </Link>
          </div>
        </div>
      </section>

      {/* ── Pie ── */}
      <footer className="border-t border-white/5 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <Image src="/logo-af.jpg" alt="Acción Fútbol" width={40} height={40} className="rounded" />
            <div>
              <p className="font-display text-xl leading-none">
                Acción Fútbol <span className="text-[#ff2e93]">360</span>
              </p>
              <p className="text-xs text-white/50">Academia Profesional de Fútbol — Santiago, Chile</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-[0.14em] text-white/60">
            <Link href="/login" className="hover:text-[#ff2e93]">Ingresar</Link>
            <Link href="/inscripcion" className="hover:text-[#ff2e93]">Inscripción</Link>
            <a href="https://veranoaccionfutbol.cl" target="_blank" rel="noopener noreferrer" className="hover:text-[#ff2e93]">
              Verano Alto Rendimiento
            </a>
          </div>
          <p className="text-xs text-white/40">© {new Date().getFullYear()} Acción Fútbol</p>
        </div>
      </footer>
    </div>
  );
}
