import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { authOptions } from "@/lib/auth-options";
import { isAllowedAdminEmail } from "@/lib/auth-shared";
import styles from "./page.module.scss";

type LoginPageProps = {
  searchParams: Promise<{
    next?: string;
    error?: string;
  }>;
};

function missingAuthEnvVars() {
  const required: Record<string, string[]> = {
    NEXTAUTH_SECRET: ["replace-with-a-long-random-secret"],
    NEXTAUTH_URL: [],
    GOOGLE_CLIENT_ID: ["replace-with-google-client-id"],
    GOOGLE_CLIENT_SECRET: ["replace-with-google-client-secret"],
    ADMIN_EMAIL: ["you@example.com"],
  };

  return Object.entries(required)
    .filter(([name, invalidValues]) => {
      const value = process.env[name]?.trim();
      return !value || invalidValues.includes(value);
    })
    .map(([name]) => name);
}

function errorMessage(error?: string) {
  if (error === "AccessDenied") {
    return "Esa cuenta no está autorizada para administrar el sitio.";
  }

  if (error === "Configuration") {
    return "Falta configurar Google OAuth o las variables de entorno.";
  }

  return "";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [params, session] = await Promise.all([searchParams, getServerSession(authOptions)]);
  const next = params.next?.startsWith("/") ? params.next : "/admin";
  const missingEnv = missingAuthEnvVars();
  const oauthReady = missingEnv.length === 0;

  if (isAllowedAdminEmail(session?.user?.email)) {
    redirect(next);
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>Admin access</p>
        <h1 className={styles.title}>Accede al panel con tu cuenta de Google</h1>
        <p className={styles.copy}>
          El panel de administración queda restringido a una sola cuenta autorizada para cambiar
          branding, revisar métricas y editar el fondo del sitio.
        </p>
        <GoogleSignInButton callbackUrl={next} disabled={!oauthReady} />
        {!oauthReady ? (
          <p className={styles.error}>
            Configuración pendiente: faltan {missingEnv.join(", ")} en `.env.local`.
          </p>
        ) : null}
        {params.error ? <p className={styles.error}>{errorMessage(params.error)}</p> : null}
      </section>
    </main>
  );
}
