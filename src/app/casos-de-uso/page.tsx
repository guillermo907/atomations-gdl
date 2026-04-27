import Link from "next/link";
import type { Metadata } from "next";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Casos de Uso",
  description:
    "Ejemplos concretos de automatizaciones simples para elevar velocidad comercial, seguimiento y cierre.",
};

const useCases = [
  {
    title: "Follow-up automático de leads",
    stack: "Formulario + CRM + correo + WhatsApp",
    impact: "+22% de reuniones agendadas en 30 días",
    visual: "flow",
    pulse: "Seguimiento inmediato",
    detail:
      "Cada lead nuevo dispara una secuencia automática de contacto y recordatorios internos. El equipo solo entra cuando el lead ya está calificado.",
  },
  {
    title: "Cotización en menos de 5 minutos",
    stack: "Plantilla dinámica + catálogo + aprobación",
    impact: "Hasta 4x más velocidad de respuesta",
    visual: "quote",
    pulse: "Respuesta comercial",
    detail:
      "El asesor responde un formulario corto y el sistema genera propuesta, precio y PDF con branding. Solo escala a aprobación cuando supera el umbral definido.",
  },
  {
    title: "Recuperación de oportunidades dormidas",
    stack: "Reglas de inactividad + nudges + tareas",
    impact: "10-18% de pipeline reactivado",
    visual: "reactivation",
    pulse: "Pipeline reactivado",
    detail:
      "Si una oportunidad se queda sin movimiento, se envía una secuencia de reactivación y se crea una tarea con contexto para el owner.",
  },
  {
    title: "Onboarding post-venta automatizado",
    stack: "Contrato + checklist + notificaciones",
    impact: "-35% tiempo a valor para cliente nuevo",
    visual: "checklist",
    pulse: "Entrega ordenada",
    detail:
      "Al cerrar, se genera checklist de implementación, responsables y hitos automáticos. El cliente recibe avances sin perseguir al equipo.",
  },
  {
    title: "Alertas comerciales para dirección",
    stack: "Eventos + dashboard + Slack/Email",
    impact: "Visibilidad diaria sin reuniones extra",
    visual: "alerts",
    pulse: "Señales claras",
    detail:
      "Se notifican cambios críticos del pipeline y desvíos de conversión con contexto. Dirección toma decisión sobre señales reales, no percepciones.",
  },
  {
    title: "Renovaciones y upsell por señales",
    stack: "Uso del producto + CRM + campañas",
    impact: "+12% en tasa de renovación",
    visual: "renewals",
    pulse: "Expansion predecible",
    detail:
      "Con señales de uso y fechas clave, el sistema prioriza cuentas con riesgo o potencial de expansión y dispara acciones específicas.",
  },
];

function CaseVisual({ type }: { type: string }) {
  return (
    <div className={styles.visualScene} data-visual={type} aria-hidden="true">
      <div className={styles.visualGlow} />
      <div className={styles.visualPanel} />
      <div className={styles.visualPanel} />
      <div className={styles.visualPanel} />
      <div className={styles.visualLine} />
      <div className={styles.visualLine} />
      <div className={styles.visualLine} />
      <div className={styles.visualChip} />
      <div className={styles.visualChip} />
      <div className={styles.visualChip} />
      <div className={styles.visualDot} />
      <div className={styles.visualDot} />
    </div>
  );
}

export default function UseCasesPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.overlay} aria-hidden="true" />
        <div className={styles.inner}>
          <header className={styles.nav}>
            <Link href="/" className={styles.back}>
              Volver a inicio
            </Link>
            <Link href="/admin" className={styles.admin}>
              Admin
            </Link>
          </header>

          <p className={styles.eyebrow}>Casos de uso</p>
          <h1 className={styles.title}>Automatizaciones pequeñas que sí mueven ventas</h1>
          <p className={styles.subtitle}>
            No necesitas una plataforma gigante para empezar. Estos casos se pueden ejecutar en semanas y
            suelen tener impacto medible desde el primer mes.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.inner}>
          <section className={styles.highlightBand} aria-labelledby="cases-highlight-title">
            <div className={styles.highlightCopy}>
              <p className={styles.eyebrow}>Ruta sugerida</p>
              <h2 id="cases-highlight-title">Empieza por el flujo que más fricción le quite a ventas.</h2>
              <p>
                La ventaja de estas automatizaciones no es solo ahorrar tiempo. También ordenan la operación,
                mejoran la experiencia de respuesta y vuelven más visible dónde se gana o se pierde ingreso.
              </p>
            </div>

            <div className={styles.highlightRail}>
              {[
                ["Captura", "Lead entra y se enriquece solo."],
                ["Decisión", "El sistema prioriza y asigna."],
                ["Acción", "Se dispara contacto, propuesta o tarea."],
                ["Señal", "Se mide qué sí movió resultado."],
              ].map(([title, detail], index) => (
                <article key={title} className={styles.highlightStep}>
                  <span>{`0${index + 1}`}</span>
                  <strong>{title}</strong>
                  <p>{detail}</p>
                </article>
              ))}
            </div>
          </section>

          <div className={styles.grid}>
            {useCases.map((item) => (
              <article key={item.title} className={styles.card}>
                <div className={styles.cardMedia}>
                  <CaseVisual type={item.visual} />
                  <span className={styles.pulse}>{item.pulse}</span>
                </div>
                <p className={styles.stack}>{item.stack}</p>
                <h2>{item.title}</h2>
                <p>{item.detail}</p>
                <strong>{item.impact}</strong>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.inner}>
          <div className={styles.ctaCard}>
            <h2>Elige uno y lo aterrizamos a tu operación actual</h2>
            <p>
              El objetivo no es automatizar todo al mismo tiempo, sino empezar por el punto de mayor retorno
              comercial y construir desde ahí.
            </p>
            <div className={styles.actions}>
              <Link href="/#contact" className={styles.primary}>
                Solicitar diagnóstico
              </Link>
              <Link href="/" className={styles.secondary}>
                Ver landing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
