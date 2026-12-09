"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Correo o contraseña incorrectos");
      setLoading(false);
      return;
    }

    router.refresh();
    router.push("/");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0a0a0a] p-4">
      {/* Foto de fondo con velo oscuro, como la portada */}
      <Image
        src="/img/control.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_30%]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/80 to-[#0a0a0a]" />
      <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff2e93]/20 blur-[120px]" />

      <div className="relative z-10 w-full max-w-sm">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-white/50 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Inicio
        </Link>

        {/* Card */}
        <div className="rounded-3xl border border-white/10 bg-[#121212]/85 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-7 text-center">
            <Image
              src="/logo-af.jpg"
              alt="Acción Fútbol"
              width={84}
              height={84}
              className="mx-auto rounded-2xl drop-shadow-[0_0_24px_rgba(255,46,147,0.35)]"
              priority
            />
            <span className="mt-5 inline-block rounded-full bg-[#ff2e93] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
              Plataforma de gestión
            </span>
            <h1 className="font-display mt-3 text-5xl leading-none text-white">
              Acción Fútbol <span className="text-[#ff2e93]">360</span>
            </h1>
            <p className="mt-2 text-sm text-white/55">
              Ingresa con tu cuenta
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-medium text-white/60">
                Correo electrónico
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@correo.cl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="border-white/10 bg-white/[0.06] text-white placeholder:text-white/30 focus:border-[#ff2e93]/50 focus:ring-[#ff2e93]/20"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-medium text-white/60">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="border-white/10 bg-white/[0.06] text-white placeholder:text-white/30 focus:border-[#ff2e93]/50 focus:ring-[#ff2e93]/20"
              />
            </div>
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2">
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}
            <Button
              type="submit"
              className="btn-pill btn-pill-primary h-auto w-full"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Ingresando...
                </span>
              ) : (
                "Ingresar"
              )}
            </Button>

            <div className="text-center">
              <Link
                href="/recuperar"
                className="text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </form>
        </div>

        {/* Inscripción */}
        <div className="mt-4 text-center">
          <p className="text-xs text-white/40">
            ¿Quieres inscribir a tu hijo?{" "}
            <Link
              href="/inscripcion"
              className="font-medium text-[#ff2e93]/80 hover:text-[#ff2e93] transition-colors"
            >
              Inscripción online
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-xs text-white/30">
          Academia de Fútbol · Chile
        </p>
      </div>
    </div>
  );
}
