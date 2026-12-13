
/* =====================================================
   QA TESTER HUB
   COMPONENTE: DASHBOARD
   ===================================================== */

// Importamos el contexto para acceder al idioma seleccionado.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente principal del Dashboard.
function Dashboard({
  projects,
  testCases,
  executions = [],
  defects,
  onNavigate,
}) {

  // Obtenemos las traducciones del idioma seleccionado.
  const { translations } = useLanguage()

  // Guardamos las traducciones del Dashboard para utilizarlas fácilmente.
  const t = translations.dashboard

  // Obtenemos la cantidad de proyectos registrados.
  const totalProjects = projects.length

  // Obtenemos la cantidad de casos de prueba registrados.
  const totalTestCases = testCases.length

  // Obtenemos la cantidad de ejecuciones registradas.
  const totalExecutions = executions.length

  // Obtenemos la cantidad de defectos registrados.
  const totalDefects = defects.length

  // Definimos las tarjetas de indicadores del Dashboard.
  const metrics = [
    {
      title: t.projects,
      value: totalProjects,
      description: t.registeredProjects,
      icon: '▣',
    },
    {
      title: t.testCases,
      value: totalTestCases,
      description: t.registeredCases,
      icon: '✓',
    },
    {
      title: t.executions,
      value: totalExecutions,
      description: t.executedTests,
      icon: '▷',
    },
    {
      title: t.bugs,
      value: totalDefects,
      description: t.registeredBugs,
      icon: '⚑',
    },
  ]

  return (
    <section className="dashboard">

      {/* Encabezado principal del Dashboard. */}
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            {t.eyebrow}
          </p>

          <h1>{t.title}</h1>

          <p>{t.welcome}</p>
        </div>
      </div>

      {/*
        Recorremos el arreglo metrics para generar las cuatro tarjetas.
        map() permite crear un elemento visual por cada indicador.
      */}
      <div className="metrics-grid">

        {metrics.map((metric) => (
          <article className="metric-card" key={metric.title}>

            {/* Icono del indicador. */}
            <div className="metric-card-top">
              <span className="metric-icon">
                {metric.icon}
              </span>
            </div>

            {/* Valor, nombre y descripción del indicador. */}
            <h2>{metric.value}</h2>
            <h3>{metric.title}</h3>
            <p>{metric.description}</p>

          </article>
        ))}

      </div>

      {/* Sección de acceso rápido a los proyectos. */}
      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <h2>{t.startWorking}</h2>
            <p>{t.organize}</p>
          </div>
        </div>

        {/* Tarjeta de bienvenida y acceso al módulo de proyectos. */}
        <div className="welcome-card">

          <div>
            <span className="welcome-label">
              {t.projectManagement}
            </span>

            <h2>{t.everythingStarts}</h2>

            <p>{t.projectDescription}</p>
          </div>

          {/*
            Al hacer clic, llamamos a onNavigate.
            Esto le indica al componente principal que muestre Proyectos.
          */}
          <button
            className="primary-button"
            onClick={() => onNavigate('projects')}
          >
            {t.goToProjects} →
          </button>

        </div>

      </section>

    </section>
  )
}

// Exportamos el componente para utilizarlo desde App.jsx.
export default Dashboard



