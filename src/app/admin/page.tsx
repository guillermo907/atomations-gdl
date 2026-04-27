import Link from "next/link";
import styles from "./admin.module.scss";
import { resetBrandingAction, saveBrandingAction } from "@/app/actions";
import { AdminFormActions } from "@/components/admin/admin-form-actions";
import { LiveThemePreview } from "@/components/admin/live-theme-preview";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";
import { requireAdminAuth } from "@/lib/auth-guard";
import { getAnalyticsSummary } from "@/lib/analytics";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className={styles.statCard}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
      <p className={styles.statLabel}>{detail}</p>
    </article>
  );
}

export default async function AdminPage() {
  await requireAdminAuth();
  const [config, analytics] = await Promise.all([getSiteConfig(), getAnalyticsSummary()]);

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={`${styles.panel} ${styles.header}`}>
          <div>
            <p className={styles.eyebrow}>Admin panel</p>
            <h1 className={styles.title}>Control de marca, fondo y métricas</h1>
            <p className={styles.lede}>
              Desde aquí puedes subir un fondo personalizado, dejar que el sistema sugiera colores para
              `light` y `dark`, ajustar la paleta fina y revisar señales tempranas de adquisición.
            </p>
          </div>

          <div className={styles.headerActions}>
            <ThemeModeToggle defaultMode={config.defaultMode} />
            <Link className={styles.backLink} href="/">
              Ver landing
            </Link>
            <SignOutButton />
          </div>
        </header>

        <section className={styles.metrics}>
          <StatCard
            label="Visitas totales"
            value={String(analytics.totalVisits)}
            detail="Eventos almacenados en el repositorio local."
          />
          <StatCard
            label="Sesiones únicas"
            value={String(analytics.uniqueSessions)}
            detail="Calculado a partir de la cookie de sesión."
          />
          <StatCard
            label="Visitas hoy"
            value={String(analytics.todayVisits)}
            detail="Útil para validar campañas o tráfico directo."
          />
        </section>

        <section className={`${styles.panel} ${styles.brandingPanel}`}>
          <div className={styles.brandingHeader}>
            <p className={styles.eyebrow}>Brand system</p>
            <h2 className={styles.sectionTitle}>Tema, imagen y mensaje</h2>
          </div>

          <form action={saveBrandingAction}>
            <LiveThemePreview
              key={JSON.stringify(config)}
              initialConfig={config}
            />
            <AdminFormActions resetAction={resetBrandingAction} />
          </form>
        </section>

        <section className={styles.analyticsGrid}>
          <article className={styles.sourcesCard}>
            <p className={styles.eyebrow}>Top sources</p>
            <div className={styles.sourceList}>
              {analytics.topSources.length > 0 ? (
                analytics.topSources.map((source) => (
                  <div key={source.label} className={styles.sourceItem}>
                    <span className={styles.sourceLabel}>{source.label}</span>
                    <span className={styles.tableMuted}>{source.value}</span>
                  </div>
                ))
              ) : (
                <p className={styles.emptyText}>
                  Aún no hay fuentes registradas. Visita la landing para generar eventos.
                </p>
              )}
            </div>
          </article>

          <article className={styles.tableCard}>
            <p className={styles.eyebrow}>Recent visitors</p>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Ruta</th>
                    <th>Dispositivo</th>
                    <th>Browser</th>
                    <th>Idioma</th>
                    <th>Zona</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentVisits.length > 0 ? (
                    analytics.recentVisits.map((visit) => (
                      <tr key={visit.id}>
                        <td className={styles.tableMuted}>
                          {new Intl.DateTimeFormat("es-MX", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(visit.visitedAt))}
                        </td>
                        <td className={styles.tableStrong}>{visit.path}</td>
                        <td className={styles.tableStrong}>{visit.device}</td>
                        <td className={styles.tableStrong}>{visit.browser}</td>
                        <td className={styles.tableMuted}>{visit.language}</td>
                        <td className={styles.tableMuted}>{visit.timezone}</td>
                        <td className={styles.tableMuted}>{visit.ip}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className={styles.emptyText} colSpan={7}>
                        Aún no hay visitas registradas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
