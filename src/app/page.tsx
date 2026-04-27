import Link from "next/link";
import styles from "./page.module.scss";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { ThemeModeToggle } from "@/components/theme-mode-toggle";
import { WaterShowcase } from "@/components/water-showcase";
import { getSiteConfig } from "@/lib/site-config";

export default async function HomePage() {
  const config = await getSiteConfig();

  return (
    <main className={styles.page}>
      <AnalyticsTracker path="/" />

      <section className={styles.hero}>
        <div className={styles.heroOverlay} aria-hidden="true" />

        <div className={styles.heroInner}>
          <header className={styles.nav}>
            <div className={styles.brand}>
              <span className={styles.brandDot} aria-hidden="true" />
              <span>{config.brandName}</span>
            </div>

            <div className={styles.navCluster}>
              <ThemeModeToggle defaultMode={config.defaultMode} />
              <nav aria-label="Principal" className={styles.navLinks}>
                <a href="#services">Servicios</a>
                <Link className={styles.casesLink} href="/casos-de-uso">
                  Casos
                </Link>
                <a href="#process">Proceso</a>
                <a href="#contact">Contacto</a>
                <Link className={styles.adminLink} href="/admin">
                  Admin
                </Link>
              </nav>
            </div>
          </header>

          <div className={styles.heroGrid}>
            <div>
              <p className={styles.eyebrow}>Sistemas de automatización y revenue ops</p>
              <h1 className={styles.headline}>{config.headline}</h1>
              <p className={styles.subheadline}>{config.subheadline}</p>

              <div className={styles.actions}>
                <a className={styles.primaryButton} href="#contact">
                  Solicitar diagnóstico
                </a>
                <a className={styles.secondaryButton} href="#services">Ver servicios</a>
                <Link className={styles.casesButton} href="/casos-de-uso">
                  Explorar casos de uso
                </Link>
              </div>
            </div>

            <aside className={styles.featureColumn}>
              {[
                ["Implementación rápida", "Auditoría de flujo, propuesta técnica y build inicial en días, no meses."],
                ["Señal comercial clara", "La oferta se enfoca en procesos, integraciones y seguimiento con ROI visible."],
                ["Base lista para crecer", "La app queda preparada para branding, analytics y futuras integraciones reales."],
              ].map(([title, description]) => (
                <article key={title} className={styles.featureCard}>
                  <div className={styles.featureLine} />
                  <h2>{title}</h2>
                  <p>{description}</p>
                </article>
              ))}
            </aside>
          </div>

          <div className={styles.metrics}>
            <article className={styles.metric}>
              <strong>48h</strong>
              <p>para mapear un proceso crítico</p>
            </article>
            <article className={styles.metric}>
              <strong>3x</strong>
              <p>más velocidad de seguimiento interno</p>
            </article>
            <article className={styles.metric}>
              <strong>1</strong>
              <p>oferta clara para abrir mercado</p>
            </article>
            <article className={styles.metric}>
              <strong>0</strong>
              <p>decoración innecesaria que robe performance</p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.section} id="services">
        <div className={`${styles.sectionInner} ${styles.servicesGrid}`}>
          <div className={styles.sectionIntro}>
            <p className={styles.eyebrow}>Servicios</p>
            <h2>Una landing sobria, una oferta clara y un stack que sí escala.</h2>
          </div>

          <div className={styles.serviceCards}>
            {[
              [
                "Automatización de procesos",
                "Diseño y ejecución de flujos para ventas, operaciones y servicio al cliente con foco en estabilidad.",
              ],
              [
                "Integraciones",
                "Conexión entre CRM, formularios, correo, mensajería y fuentes internas para reducir retrabajo.",
              ],
              [
                "Diagnóstico operativo",
                "Mapeo de puntos de dolor, tiempos muertos y errores repetitivos para priorizar automatizaciones rentables.",
              ],
            ].map(([title, description], index) => (
              <article key={title} className={styles.serviceCard}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WaterShowcase />

      <section className={styles.processSection} id="process">
        <div className={`${styles.sectionInner} ${styles.section}`}>
          <div className={styles.processGrid}>
            {[
              ["01", "Diagnóstico", "Identificamos dónde se cae el seguimiento o se acumula trabajo manual."],
              ["02", "Arquitectura", "Definimos stack, eventos, reglas y puntos de control antes de construir."],
              ["03", "Entrega", "Implementamos con criterio técnico, accesibilidad y buena experiencia operativa."],
              ["04", "Medición", "Revisamos visitas, tráfico y señales tempranas desde el panel admin."],
            ].map(([step, title, description]) => (
              <article key={step} className={styles.processCard}>
                <span>{step}</span>
                <h2>{title}</h2>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} id="contact">
        <div className={`${styles.sectionInner} ${styles.contactGrid}`}>
          <div className={styles.contactCopy}>
            <p className={styles.eyebrow}>Contacto</p>
            <h2>Listo para salir al mercado con algo serio.</h2>
            <p>
              Esta versión ya está pensada como base escalable. El siguiente paso natural sería conectar este
              formulario a email, CRM o WhatsApp y proteger el panel admin con autenticación real.
            </p>
          </div>

          <form className={styles.contactForm}>
            <label className={styles.field}>
              Nombre
              <input name="name" placeholder="Tu nombre" type="text" />
            </label>
            <label className={styles.field}>
              Correo
              <input name="email" placeholder="tu@correo.com" type="email" />
            </label>
            <label className={styles.field}>
              ¿Qué quieres automatizar?
              <textarea name="project" placeholder="Ej. leads, cotizaciones, aprobaciones, reportes, soporte..." />
            </label>
            <button className={styles.submitButton} type="button">
              Solicitar llamada de diagnóstico
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
