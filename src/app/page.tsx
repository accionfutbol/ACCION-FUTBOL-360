import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Landing } from "@/components/landing/landing";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Sin sesión: portada pública de la plataforma
  if (!user) return <Landing />;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") {
    redirect("/admin");
  }

  if (profile?.role === "entrenador") {
    redirect("/entrenador/dashboard");
  }

  if (profile?.role === "apoderado") {
    redirect("/apoderado");
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="text-center space-y-4">
        <h1 className="font-display text-5xl">
          Acción Fútbol <span className="text-primary">360</span>
        </h1>
        <p className="text-muted-foreground">
          Tu cuenta aún no tiene un perfil asignado.
        </p>
        <p className="text-sm text-muted-foreground">
          Contacta al administrador para que te asigne un rol.
        </p>
        <p className="text-xs text-muted-foreground">
          {user.email}
        </p>
      </div>
    </div>
  );
}
