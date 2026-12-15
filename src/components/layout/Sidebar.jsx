
/* =====================================================
   QA TESTER HUB
   COMPONENTE: MENÚ LATERAL
   ===================================================== */

// Importamos el contexto para acceder al idioma y sus traducciones.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente de navegación lateral de QA Tester Hub.
function Sidebar({ activeSection, onNavigate }) {

  // Obtenemos las traducciones correspondientes al idioma seleccionado.
  const { translations } = useLanguage()

  // Guardamos las traducciones de navegación para facilitar su uso.
  const t = translations.navigation

  // Opciones principales del menú.
  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: '▦' },
    { id: 'projects', label: t.projects, icon: '▣' },
  ]

  // Módulos de gestión de QA.
  const qaMenuItems = [
    {
      id: 'requirements',
      label: t.requirements,
      icon: '▤',
      disabled: false,
    },
    {
      id: 'tests',
      label: t.testCases,
      icon: '✓',
      disabled: false,
    },
    {
      id: 'bugs',
      label: t.bugs,
      icon: '⚑',
      disabled: false,
    },
    {
      id: 'executions',
      label: t.executions,
      icon: '▶',
      disabled: false,
    },
  ]

  return (
    <aside className="sidebar">

      {/* Identidad de la aplicación. */}
      <div className="sidebar-brand">
        <div className="brand-icon">Q</div>

        <div>
          <h2>QA Tester Hub</h2>
          <span>Quality Management</span>
        </div>
      </div>

      {/* Navegación principal. */}
      <nav className="sidebar-navigation">

        {/* Primera sección: Dashboard y Proyectos. */}
        <p className="sidebar-heading">
          {t.principal}
        </p>

        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${
              activeSection === item.id ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="menu-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}

        {/* Segunda sección: módulos de gestión de QA. */}
        <p className="sidebar-heading">
          {t.qaManagement}
        </p>

        {qaMenuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-item ${
              activeSection === item.id ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.id)}
            disabled={item.disabled}
            title={
              item.disabled
                ? translations.projects.moduleInDevelopment
                : item.label
            }
          >
            <span className="menu-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}

        {/* Tercera sección: herramientas adicionales. */}
        <p className="sidebar-heading">
          {t.tools}
        </p>

        {/* Acceso al Generador IA. */}
        <button
          className={`menu-item ${
            activeSection === 'aiGenerator' ? 'active' : ''
          }`}
          onClick={() => onNavigate('aiGenerator')}
          title={t.aiGenerator}
        >
          <span className="menu-icon">✧</span>
          <span>{t.aiGenerator}</span>
        </button>

      </nav>

      {/* Información inferior del menú. */}
      <div className="sidebar-footer">
        <span className="sidebar-footer-dot"></span>
        <span>QA Tester Hub · MVP</span>
      </div>

    </aside>
  )
}

// Exportamos el componente para utilizarlo en App.jsx.
export default Sidebar




