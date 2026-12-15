
/* =====================================================
   QA TESTER HUB
   COMPONENTE: DASHBOARD
   ===================================================== */

// Importamos el contexto para acceder al idioma seleccionado.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente principal del Dashboard.
function Dashboard({
  projects = [],
  testCases = [],
  executions = [],
  defects = [],
  onNavigate,
}) {

  // Obtenemos las traducciones del idioma seleccionado.
  const { translations } = useLanguage()
  const t = translations.dashboard

  // Calculamos los indicadores del Dashboard.
  const totalProjects = projects.length
  const totalTestCases = testCases.length
  const totalExecutions = executions.length
  const totalDefects = defects.length

  // Definimos las tarjetas de indicadores.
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

      {/* ENCABEZADO PRINCIPAL */}
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            {t.eyebrow}
          </p>

          <h1>{t.title}</h1>

          <p>{t.welcome}</p>
        </div>
      </div>

      {/* INDICADORES GENERALES */}
      <div className="metrics-grid">

        {metrics.map((metric) => (
          <article
            className="metric-card"
            key={metric.title}
          >

            <div className="metric-card-top">
              <span className="metric-icon">
                {metric.icon}
              </span>
            </div>

            <h2>{metric.value}</h2>
            <h3>{metric.title}</h3>
            <p>{metric.description}</p>

          </article>
        ))}

      </div>

      {/* ACCESO RÁPIDO A LA GESTIÓN DE PROYECTOS */}
      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <h2>{t.startWorking}</h2>
            <p>{t.organize}</p>
          </div>
        </div>

        {/* MOSTRAMOS CONTENIDO SEGÚN LOS PROYECTOS REGISTRADOS */}
        {totalProjects === 0 ? (

          // Estado cuando todavía no existen proyectos.
          <div className="welcome-card">

            <div>
              <span className="welcome-label">
                {t.projectManagement}
              </span>

              <h2>{t.everythingStarts}</h2>

              <p>{t.projectDescription}</p>
            </div>

            <button
              className="primary-button"
              onClick={() => onNavigate('projects')}
            >
              {t.goToProjects} →
            </button>

          </div>

        ) : (

          // Estado cuando ya existen proyectos.
          <div className="welcome-card">

            <div>
              <span className="welcome-label">
                {t.projectManagement}
              </span>

              <h2>
                {projects.length === 1
                  ? 'Tu proyecto está listo para trabajar'
                  : 'Tus proyectos están listos para trabajar'}
              </h2>

              <p>
                {projects.length === 1
                  ? `Actualmente tienes registrado: ${projects[0].name}.`
                  : `Actualmente tienes ${totalProjects} proyectos registrados.`}
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => onNavigate('projects')}
            >
              {t.goToProjects} →
            </button>

          </div>

        )}

      </section>

    </section>
  )
}

// Exportamos el componente.
export default Dashboard
