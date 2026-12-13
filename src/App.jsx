
/* =====================================================
   QA TESTER HUB
   COMPONENTE PRINCIPAL DE LA APLICACIÓN
   ===================================================== */

// Importamos las herramientas necesarias de React.
import { useEffect, useState } from 'react'

// Importamos los componentes organizados por carpetas.
import Sidebar from './components/layout/Sidebar'
import Dashboard from './components/dashboard/Dashboard'
import Projects from './components/projects/Projects'
import Requirements from './components/requirements/Requirements'
import TestCases from './components/test-cases/TestCases'
import Defects from './components/defects/Defects'
import Executions from './components/executions/Executions'

// Importamos el contexto global de idiomas.
import { useLanguage } from './i18n/LanguageContext'

// Importamos los estilos generales.
import './App.css'

// Componente principal de QA Tester Hub.
function App() {

  // Obtenemos el idioma y las traducciones.
  const { language, setLanguage, translations } = useLanguage()

  // Controla qué sección está visible.
  const [activeSection, setActiveSection] = useState('dashboard')

  // Recuperamos los proyectos guardados.
  const [projects, setProjects] = useState(() => {
    try {
      const savedProjects = localStorage.getItem('qa-tester-hub-projects')
      const parsedProjects = savedProjects ? JSON.parse(savedProjects) : []
      return Array.isArray(parsedProjects) ? parsedProjects : []
    } catch (error) {
      console.error('Error al recuperar los proyectos:', error)
      return []
    }
  })

  // Recuperamos los requisitos guardados.
  const [requirements, setRequirements] = useState(() => {
    try {
      const savedRequirements = localStorage.getItem('qa-tester-hub-requirements')
      const parsedRequirements = savedRequirements ? JSON.parse(savedRequirements) : []
      return Array.isArray(parsedRequirements) ? parsedRequirements : []
    } catch (error) {
      console.error('Error al recuperar los requisitos:', error)
      return []
    }
  })

  // Recuperamos los casos de prueba guardados.
  const [testCases, setTestCases] = useState(() => {
    try {
      const savedTestCases = localStorage.getItem('qa-tester-hub-test-cases')
      const parsedTestCases = savedTestCases ? JSON.parse(savedTestCases) : []
      return Array.isArray(parsedTestCases) ? parsedTestCases : []
    } catch (error) {
      console.error('Error al recuperar los casos de prueba:', error)
      return []
    }
  })

  // Recuperamos los defectos guardados.
  const [defects, setDefects] = useState(() => {
    try {
      const savedDefects = localStorage.getItem('qa-tester-hub-defects')
      const parsedDefects = savedDefects ? JSON.parse(savedDefects) : []
      return Array.isArray(parsedDefects) ? parsedDefects : []
    } catch (error) {
      console.error('Error al recuperar los defectos:', error)
      return []
    }
  })

  // Recuperamos las ejecuciones guardadas.
  const [executions, setExecutions] = useState(() => {
    try {
      const savedExecutions = localStorage.getItem('qa-tester-hub-executions')
      const parsedExecutions = savedExecutions ? JSON.parse(savedExecutions) : []
      return Array.isArray(parsedExecutions) ? parsedExecutions : []
    } catch (error) {
      console.error('Error al recuperar las ejecuciones:', error)
      return []
    }
  })

  // Guardamos los proyectos automáticamente.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-projects', JSON.stringify(projects))
    } catch (error) {
      console.error('Error al guardar los proyectos:', error)
    }
  }, [projects])

  // Guardamos los requisitos automáticamente.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-requirements', JSON.stringify(requirements))
    } catch (error) {
      console.error('Error al guardar los requisitos:', error)
    }
  }, [requirements])

  // Guardamos los casos de prueba automáticamente.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-test-cases', JSON.stringify(testCases))
    } catch (error) {
      console.error('Error al guardar los casos de prueba:', error)
    }
  }, [testCases])

  // Guardamos los defectos automáticamente.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-defects', JSON.stringify(defects))
    } catch (error) {
      console.error('Error al guardar los defectos:', error)
    }
  }, [defects])

  // Guardamos las ejecuciones automáticamente.
  useEffect(() => {
    try {
      localStorage.setItem('qa-tester-hub-executions', JSON.stringify(executions))
    } catch (error) {
      console.error('Error al guardar las ejecuciones:', error)
    }
  }, [executions])

  // REGISTRAR UN PROYECTO NUEVO.
  function handleCreateProject(projectData) {
    const newProject = {
      id: Date.now(),
      name: projectData.name,
      description: projectData.description,
      createdAt: new Date().toLocaleDateString(
        language === 'es' ? 'es-CR' : 'en-US'
      ),
    }

    setProjects((currentProjects) => [...currentProjects, newProject])
  }

  // ELIMINAR UN PROYECTO.
  function handleDeleteProject(projectId) {
    setProjects((currentProjects) =>
      currentProjects.filter((project) => project.id !== projectId)
    )
  }

  // ACTUALIZAR UN PROYECTO.
  function handleUpdateProject(projectId, updatedData) {
    setProjects((currentProjects) =>
      currentProjects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              name: updatedData.name,
              description: updatedData.description,
            }
          : project
      )
    )
  }

  // REGISTRAR UN REQUISITO NUEVO.
  function handleCreateRequirement(requirementData) {
    const savedSequence = Number(
      localStorage.getItem('qa-tester-hub-requirement-sequence')
    ) || 0

    const highestExistingNumber = requirements.reduce((highest, requirement) => {
      const match = requirement.code?.match(/^REQ-(\d+)$/)
      const number = match ? Number(match[1]) : 0
      return Math.max(highest, number)
    }, 0)

    const nextNumber = Math.max(savedSequence, highestExistingNumber) + 1
    const requirementCode = `REQ-${String(nextNumber).padStart(3, '0')}`

    localStorage.setItem(
      'qa-tester-hub-requirement-sequence',
      String(nextNumber)
    )

    const newRequirement = {
      id: Date.now(),
      code: requirementCode,
      projectId: requirementData.projectId,
      title: requirementData.title,
      description: requirementData.description,
      priority: requirementData.priority,
      status: requirementData.status,
      createdAt: new Date().toISOString(),
    }

    setRequirements((currentRequirements) => [
      ...currentRequirements,
      newRequirement,
    ])
  }

  // ACTUALIZAR UN REQUISITO.
  function handleUpdateRequirement(requirementId, updatedData) {
    setRequirements((currentRequirements) =>
      currentRequirements.map((requirement) =>
        requirement.id === requirementId
          ? { ...requirement, ...updatedData }
          : requirement
      )
    )
  }

  // ELIMINAR UN REQUISITO.
  function handleDeleteRequirement(requirementId) {
    setRequirements((currentRequirements) =>
      currentRequirements.filter((requirement) => requirement.id !== requirementId)
    )
  }

  // REGISTRAR UN CASO DE PRUEBA NUEVO.
  function handleCreateTestCase(testCaseData) {
    const savedSequence = Number(
      localStorage.getItem('qa-tester-hub-test-case-sequence')
    ) || 0

    const highestExistingNumber = testCases.reduce((highest, testCase) => {
      const match = testCase.code?.match(/^TC-(\d+)$/)
      const number = match ? Number(match[1]) : 0
      return Math.max(highest, number)
    }, 0)

    const nextNumber = Math.max(savedSequence, highestExistingNumber) + 1
    const testCaseCode = `TC-${String(nextNumber).padStart(3, '0')}`

    localStorage.setItem(
      'qa-tester-hub-test-case-sequence',
      String(nextNumber)
    )

    const newTestCase = {
      id: Date.now(),
      code: testCaseCode,
      ...testCaseData,
      createdAt: new Date().toISOString(),
    }

    setTestCases((currentTestCases) => [...currentTestCases, newTestCase])
  }

  // ACTUALIZAR UN CASO DE PRUEBA.
  function handleUpdateTestCase(testCaseId, updatedData) {
    setTestCases((currentTestCases) =>
      currentTestCases.map((testCase) =>
        testCase.id === testCaseId
          ? { ...testCase, ...updatedData }
          : testCase
      )
    )
  }

  // ELIMINAR UN CASO DE PRUEBA.
  function handleDeleteTestCase(testCaseId) {
    setTestCases((currentTestCases) =>
      currentTestCases.filter((testCase) => testCase.id !== testCaseId)
    )
  }

  // CREAR UN DEFECTO NUEVO.
  const handleCreateDefect = (defectData) => {
    const savedSequence = Number(
      localStorage.getItem('qa-tester-hub-defect-sequence') || 0
    )

    const highestDefectNumber = defects.reduce((highest, defect) => {
      const match = defect.code?.match(/^BUG-(\d+)$/)
      return match ? Math.max(highest, Number(match[1])) : highest
    }, 0)

    const nextNumber = Math.max(savedSequence, highestDefectNumber) + 1
    const defectCode = `BUG-${String(nextNumber).padStart(3, '0')}`

    localStorage.setItem('qa-tester-hub-defect-sequence', String(nextNumber))

    setDefects((previousDefects) => [
      ...previousDefects,
      {
        id: Date.now(),
        code: defectCode,
        ...defectData,
        createdAt: new Date().toISOString(),
      },
    ])
  }

  // ACTUALIZAR UN DEFECTO.
  const handleUpdateDefect = (updatedDefect) => {
    setDefects((previousDefects) =>
      previousDefects.map((defect) =>
        defect.id === updatedDefect.id
          ? { ...defect, ...updatedDefect }
          : defect
      )
    )
  }

  // ELIMINAR UN DEFECTO.
  const handleDeleteDefect = (id) => {
    setDefects((previousDefects) =>
      previousDefects.filter((defect) => defect.id !== id)
    )
  }

  // REGISTRAR UNA EJECUCIÓN DE PRUEBA.
  function handleCreateExecution(executionData) {
    const savedSequence = Number(
      localStorage.getItem('qa-tester-hub-execution-sequence')
    ) || 0

    const highestExistingNumber = executions.reduce((highest, execution) => {
      const match = execution.code?.match(/^EXEC-(\d+)$/)
      const number = match ? Number(match[1]) : 0
      return Math.max(highest, number)
    }, 0)

    const nextNumber = Math.max(savedSequence, highestExistingNumber) + 1
    const executionCode = `EXEC-${String(nextNumber).padStart(3, '0')}`

    localStorage.setItem(
      'qa-tester-hub-execution-sequence',
      String(nextNumber)
    )

    const newExecution = {
      id: Date.now(),
      code: executionCode,
      ...executionData,
      createdAt: new Date().toISOString(),
    }

    setExecutions((currentExecutions) => [
      ...currentExecutions,
      newExecution,
    ])
  }

  // ACTUALIZAR UNA EJECUCIÓN.
  function handleUpdateExecution(executionId, updatedData) {
    setExecutions((currentExecutions) =>
      currentExecutions.map((execution) =>
        execution.id === executionId
          ? { ...execution, ...updatedData }
          : execution
      )
    )
  }

  // ELIMINAR UNA EJECUCIÓN.
  function handleDeleteExecution(executionId) {
    setExecutions((currentExecutions) =>
      currentExecutions.filter((execution) => execution.id !== executionId)
    )
  }

  // Títulos de las secciones según el idioma seleccionado.
  const sectionTitles = {
    dashboard: translations.dashboard.title,
    projects: translations.projects.title,
    requirements: translations.requirements.title,
    tests: translations.testCases.title,
    bugs: translations.defects.title,
    executions: translations.executions.title,
  }

  return (
    <div className="app">

      {/* MENÚ LATERAL. */}
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      <main className="main-content">

        {/* BARRA SUPERIOR. */}
        <header className="topbar">
          <span>
            {translations.topbar.controlPanel} /{' '}
            {sectionTitles[activeSection] || translations.dashboard.title}
          </span>

          {/* SELECTOR DE IDIOMA. */}
          <div className="topbar-actions">
            <label className="language-control">
              <span aria-hidden="true">🌐</span>

              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label={translations.language.label}
              >
                <option value="es">ES</option>
                <option value="en">EN</option>
              </select>
            </label>
          </div>
        </header>

        {/* MÓDULO DASHBOARD. */}
        {activeSection === 'dashboard' && (
          <Dashboard
            projects={projects}
            testCases={testCases}
            executions={executions}
            defects={defects}
            onNavigate={setActiveSection}
          />
        )}

        {/* MÓDULO PROYECTOS. */}
        {activeSection === 'projects' && (
          <Projects
            projects={projects}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {/* MÓDULO REQUISITOS. */}
        {activeSection === 'requirements' && (
          <Requirements
            projects={projects}
            requirements={requirements}
            onCreateRequirement={handleCreateRequirement}
            onUpdateRequirement={handleUpdateRequirement}
            onDeleteRequirement={handleDeleteRequirement}
          />
        )}

        {/* MÓDULO CASOS DE PRUEBA. */}
        {activeSection === 'tests' && (
          <TestCases
            projects={projects}
            requirements={requirements}
            testCases={testCases}
            onCreateTestCase={handleCreateTestCase}
            onUpdateTestCase={handleUpdateTestCase}
            onDeleteTestCase={handleDeleteTestCase}
          />
        )}

        {/* MÓDULO DEFECTOS. */}
        {activeSection === 'bugs' && (
          <Defects
            projects={projects}
            testCases={testCases}
            defects={defects}
            onCreateDefect={handleCreateDefect}
            onUpdateDefect={handleUpdateDefect}
            onDeleteDefect={handleDeleteDefect}
          />
        )}

        {/* MÓDULO EJECUCIONES. */}
        {activeSection === 'executions' && (
          <Executions
            projects={projects}
            testCases={testCases}
            executions={executions}
            onCreateExecution={handleCreateExecution}
            onUpdateExecution={handleUpdateExecution}
            onDeleteExecution={handleDeleteExecution}
          />
        )}

        {/* PIE DE PÁGINA. */}
        <footer className="footer">
          {translations.footer.description}
        </footer>

      </main>
    </div>
  )
}

// Exportamos el componente principal.
export default App





