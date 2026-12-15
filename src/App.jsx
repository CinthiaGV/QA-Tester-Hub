
/* =====================================================
   QA TESTER HUB
   COMPONENTE PRINCIPAL DE LA APLICACIÓN
   Con almacenamiento local y sincronización con AWS.
   ===================================================== */

import { useEffect, useRef, useState } from 'react'

// Componentes de la aplicación.
import Sidebar from './components/layout/Sidebar'
import Dashboard from './components/dashboard/Dashboard'
import Projects from './components/projects/Projects'
import Requirements from './components/requirements/Requirements'
import TestCases from './components/test-cases/TestCases'
import Defects from './components/defects/Defects'
import Executions from './components/executions/Executions'
import AIGenerator from './components/ai-generator/AIGenerator'

// Contexto de idiomas.
import { useLanguage } from './i18n/LanguageContext'

// Estilos generales.
import './App.css'

// =====================================================
// CONFIGURACIÓN DE AWS
// =====================================================

const DATA_API_URL =
  'https://htyuc0s5yk.execute-api.us-east-2.amazonaws.com/data'

// =====================================================
// DATOS INICIALES DE QA TESTER HUB
// =====================================================

const INITIAL_DATA_VERSION = 'qa-tester-hub-initial-data-v1'

const INITIAL_PROJECT_ID = 1

const INITIAL_PROJECTS = [
  {
    id: INITIAL_PROJECT_ID,
    name: 'Sistema de gestión de pruebas',
    description:
      'Aplicación para administrar proyectos, requisitos, casos de prueba, ejecuciones y defectos.',
    createdAt: new Date().toLocaleDateString('es-CR'),
  },
]

const INITIAL_REQUIREMENTS = [
  {
    id: 1,
    code: 'REQ-001',
    projectId: INITIAL_PROJECT_ID,
    title: 'Inicio de sesión de usuario',
    description:
      'El sistema debe permitir que un usuario registrado inicie sesión utilizando su correo electrónico y contraseña. Cuando las credenciales sean correctas, debe permitir el acceso. Cuando sean incorrectas, debe mostrar un mensaje de error.',
    priority: 'Alta',
    status: 'Activo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    code: 'REQ-002',
    projectId: INITIAL_PROJECT_ID,
    title: 'Recuperación de contraseña',
    description:
      'El sistema debe permitir que un usuario registrado solicite la recuperación de su contraseña mediante su correo electrónico y reciba instrucciones para restablecerla.',
    priority: 'Media',
    status: 'Activo',
    createdAt: new Date().toISOString(),
  },
]

const INITIAL_AI_REVIEW = {
  projectId: '',
  requirementId: '',
  generatedCases: [],
  pendingSpecifications: [],
  coverageSummary: '',
  qaObservations: [],
}

// Claves de los contadores locales.
const SEQUENCE_KEYS = [
  'qa-tester-hub-requirement-sequence',
  'qa-tester-hub-test-case-sequence',
  'qa-tester-hub-defect-sequence',
  'qa-tester-hub-execution-sequence',
]

// =====================================================
// INICIALIZACIÓN DE DATOS
// =====================================================

function initializeAppData() {
  try {
    const initialized = localStorage.getItem(INITIAL_DATA_VERSION)

    // No repetir la inicialización ni modificar datos existentes.
    if (initialized === 'completed') {
      return
    }

    localStorage.setItem(
      'qa-tester-hub-projects',
      JSON.stringify(INITIAL_PROJECTS)
    )

    localStorage.setItem(
      'qa-tester-hub-requirements',
      JSON.stringify(INITIAL_REQUIREMENTS)
    )

    localStorage.setItem(
      'qa-tester-hub-test-cases',
      JSON.stringify([])
    )

    localStorage.setItem(
      'qa-tester-hub-defects',
      JSON.stringify([])
    )

    localStorage.setItem(
      'qa-tester-hub-executions',
      JSON.stringify([])
    )

    localStorage.setItem(
      'qa-tester-hub-ai-review',
      JSON.stringify(INITIAL_AI_REVIEW)
    )

    localStorage.setItem(
      'qa-tester-hub-requirement-sequence',
      '2'
    )

    localStorage.setItem(
      'qa-tester-hub-test-case-sequence',
      '0'
    )

    localStorage.setItem(
      'qa-tester-hub-defect-sequence',
      '0'
    )

    localStorage.setItem(
      'qa-tester-hub-execution-sequence',
      '0'
    )

    localStorage.setItem(INITIAL_DATA_VERSION, 'completed')

  } catch (error) {
    console.error('Error al inicializar los datos:', error)
  }
}

// =====================================================
// RECUPERACIÓN SEGURA DE DATOS LOCALES
// =====================================================

function loadStoredData(key, fallback) {
  try {
    const savedData = localStorage.getItem(key)

    if (!savedData) {
      return fallback
    }

    return JSON.parse(savedData)

  } catch (error) {
    console.error(`Error al recuperar ${key}:`, error)
    return fallback
  }
}

// =====================================================
// PREPARAR DATOS PARA AWS
// =====================================================

function getLocalSequences() {
  const sequences = {}

  SEQUENCE_KEYS.forEach((key) => {
    sequences[key] =
      localStorage.getItem(key) || '0'
  })

  return sequences
}

function prepareApplicationData(data) {
  return {
    projects: data.projects,
    requirements: data.requirements,
    testCases: data.testCases,
    defects: data.defects,
    executions: data.executions,
    aiReview: data.aiReview,
    sequences: getLocalSequences(),
  }
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

function App() {

  // Idioma y traducciones.
  const { language, setLanguage, translations } = useLanguage()

  // Evita guardar información antes de terminar la carga inicial.
  const cloudReady = useRef(false)

  // Evita actualizaciones después de desmontar el componente.
  const componentMounted = useRef(false)

  // Control del temporizador de guardado.
  const saveTimer = useRef(null)

  // Estado de conexión con AWS.
  const [cloudStatus, setCloudStatus] = useState(
    'Conectando con AWS...'
  )

  // Control de sección.
  const [activeSection, setActiveSection] = useState('dashboard')

  // Inicialización protegida.
  const [initialDataReady] = useState(() => {
    initializeAppData()
    return true
  })

  // =====================================================
  // ESTADOS DE LA APLICACIÓN
  // =====================================================

  const [projects, setProjects] = useState(() =>
    loadStoredData(
      'qa-tester-hub-projects',
      INITIAL_PROJECTS
    )
  )

  const [requirements, setRequirements] = useState(() =>
    loadStoredData(
      'qa-tester-hub-requirements',
      INITIAL_REQUIREMENTS
    )
  )

  const [testCases, setTestCases] = useState(() =>
    loadStoredData(
      'qa-tester-hub-test-cases',
      []
    )
  )

  const [defects, setDefects] = useState(() =>
    loadStoredData(
      'qa-tester-hub-defects',
      []
    )
  )

  const [executions, setExecutions] = useState(() =>
    loadStoredData(
      'qa-tester-hub-executions',
      []
    )
  )

  const [aiReview, setAiReview] = useState(() => {
    const savedReview = loadStoredData(
      'qa-tester-hub-ai-review',
      INITIAL_AI_REVIEW
    )

    return {
      ...INITIAL_AI_REVIEW,
      ...savedReview,

      generatedCases: Array.isArray(savedReview.generatedCases)
        ? savedReview.generatedCases
        : [],

      pendingSpecifications: Array.isArray(
        savedReview.pendingSpecifications
      )
        ? savedReview.pendingSpecifications
        : [],

      qaObservations: Array.isArray(savedReview.qaObservations)
        ? savedReview.qaObservations
        : [],
    }
  })

  // =====================================================
  // CARGAR DATOS DESDE AWS
  // =====================================================

  useEffect(() => {
    let cancelled = false

    async function loadCloudData() {
      try {
        setCloudStatus('Conectando con AWS...')

        // Consultar los datos almacenados en DynamoDB.
        const response = await fetch(DATA_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'load',
          }),
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'No se pudieron recuperar los datos.'
          )
        }

        if (cancelled) return

        // -------------------------------------------------
        // CASO 1: AWS YA TIENE INFORMACIÓN
        // -------------------------------------------------

        if (result.exists && result.data) {
          const cloudData = result.data

          setProjects(
            Array.isArray(cloudData.projects)
              ? cloudData.projects
              : []
          )

          setRequirements(
            Array.isArray(cloudData.requirements)
              ? cloudData.requirements
              : []
          )

          setTestCases(
            Array.isArray(cloudData.testCases)
              ? cloudData.testCases
              : []
          )

          setDefects(
            Array.isArray(cloudData.defects)
              ? cloudData.defects
              : []
          )

          setExecutions(
            Array.isArray(cloudData.executions)
              ? cloudData.executions
              : []
          )

          if (cloudData.aiReview) {
            setAiReview({
              ...INITIAL_AI_REVIEW,
              ...cloudData.aiReview,

              generatedCases: Array.isArray(
                cloudData.aiReview.generatedCases
              )
                ? cloudData.aiReview.generatedCases
                : [],

              pendingSpecifications: Array.isArray(
                cloudData.aiReview.pendingSpecifications
              )
                ? cloudData.aiReview.pendingSpecifications
                : [],

              qaObservations: Array.isArray(
                cloudData.aiReview.qaObservations
              )
                ? cloudData.aiReview.qaObservations
                : [],
            })
          }

          // Recuperar los contadores almacenados en AWS.
          if (cloudData.sequences) {
            Object.entries(cloudData.sequences).forEach(
              ([key, value]) => {
                if (SEQUENCE_KEYS.includes(key)) {
                  localStorage.setItem(
                    key,
                    String(value)
                  )
                }
              }
            )
          }

          console.log('Datos recuperados desde AWS.')

        } else {

          // -------------------------------------------------
          // CASO 2: AWS ESTÁ VACÍO
          // MIGRAR LOS DATOS LOCALES SIN LIMPIARLOS
          // -------------------------------------------------

          const localData = {
            projects,
            requirements,
            testCases,
            defects,
            executions,
            aiReview,
            sequences: getLocalSequences(),
          }

          const migrationResponse = await fetch(DATA_API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'save',
              data: localData,
            }),
          })

          const migrationResult = await migrationResponse.json()

          if (
            !migrationResponse.ok ||
            !migrationResult.success
          ) {
            throw new Error(
              migrationResult.message ||
              'No se pudieron migrar los datos.'
            )
          }

          console.log('Migración inicial a AWS completada.')
        }

        if (!cancelled) {
          // Solo ahora se habilitan los guardados automáticos.
          cloudReady.current = true
          setCloudStatus('Conectado a AWS')
        }

      } catch (error) {
        console.error(
          'Error al recuperar o migrar datos:',
          error
        )

        if (!cancelled) {
          cloudReady.current = false
          setCloudStatus('Error de conexión con AWS')
        }
      }
    }

    loadCloudData()

    return () => {
      cancelled = true
    }

  }, [])

  // =====================================================
  // GUARDAR DATOS LOCALMENTE
  // =====================================================

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-projects',
      JSON.stringify(projects)
    )
  }, [projects])

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-requirements',
      JSON.stringify(requirements)
    )
  }, [requirements])

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-test-cases',
      JSON.stringify(testCases)
    )
  }, [testCases])

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-defects',
      JSON.stringify(defects)
    )
  }, [defects])

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-executions',
      JSON.stringify(executions)
    )
  }, [executions])

  useEffect(() => {
    localStorage.setItem(
      'qa-tester-hub-ai-review',
      JSON.stringify(aiReview)
    )
  }, [aiReview])

  // =====================================================
  // GUARDAR CAMBIOS EN AWS
  // =====================================================

  useEffect(() => {

    // No guardar antes de completar la carga inicial.
    if (!cloudReady.current) return

    // Cancelar un guardado pendiente.
    if (saveTimer.current) {
      clearTimeout(saveTimer.current)
    }

    // Agrupar cambios para evitar demasiadas solicitudes.
    saveTimer.current = setTimeout(async () => {
      try {
        setCloudStatus('Guardando en AWS...')

        const data = prepareApplicationData({
          projects,
          requirements,
          testCases,
          defects,
          executions,
          aiReview,
        })

        const response = await fetch(DATA_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'save',
            data,
          }),
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'No se pudieron guardar los datos.'
          )
        }

        setCloudStatus('Conectado a AWS')

      } catch (error) {
        console.error('Error al guardar en AWS:', error)
        setCloudStatus('Error al guardar en AWS')
      }

    }, 700)

    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current)
      }
    }

  }, [
    projects,
    requirements,
    testCases,
    defects,
    executions,
    aiReview,
  ])

  // =====================================================
  // GESTIÓN DE PROYECTOS
  // =====================================================

  function handleCreateProject(projectData) {
    const newProject = {
      id: Date.now(),
      name: projectData.name,
      description: projectData.description,
      createdAt: new Date().toLocaleDateString(
        language === 'es' ? 'es-CR' : 'en-US'
      ),
    }

    setProjects((currentProjects) => [
      ...currentProjects,
      newProject,
    ])
  }

  function handleDeleteProject(projectId) {
    setProjects((currentProjects) =>
      currentProjects.filter(
        (project) => project.id !== projectId
      )
    )
  }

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

  // =====================================================
  // GESTIÓN DE REQUISITOS
  // =====================================================

  function handleCreateRequirement(requirementData) {
    const savedSequence = Number(
      localStorage.getItem(
        'qa-tester-hub-requirement-sequence'
      )
    ) || 0

    const highestExistingNumber = requirements.reduce(
      (highest, requirement) => {
        const match = requirement.code?.match(/^REQ-(\d+)$/)
        const number = match ? Number(match[1]) : 0
        return Math.max(highest, number)
      },
      0
    )

    const nextNumber = Math.max(
      savedSequence,
      highestExistingNumber
    ) + 1

    const requirementCode =
      `REQ-${String(nextNumber).padStart(3, '0')}`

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

  function handleUpdateRequirement(requirementId, updatedData) {
    setRequirements((currentRequirements) =>
      currentRequirements.map((requirement) =>
        requirement.id === requirementId
          ? { ...requirement, ...updatedData }
          : requirement
      )
    )
  }

  function handleDeleteRequirement(requirementId) {
    setRequirements((currentRequirements) =>
      currentRequirements.filter(
        (requirement) => requirement.id !== requirementId
      )
    )
  }

  // =====================================================
  // GESTIÓN DE CASOS DE PRUEBA
  // =====================================================

  function handleCreateTestCase(testCaseData) {
    const savedSequence = Number(
      localStorage.getItem(
        'qa-tester-hub-test-case-sequence'
      )
    ) || 0

    const highestExistingNumber = testCases.reduce(
      (highest, testCase) => {
        const match = testCase.code?.match(/^TC-(\d+)$/)
        const number = match ? Number(match[1]) : 0
        return Math.max(highest, number)
      },
      0
    )

    const nextNumber = Math.max(
      savedSequence,
      highestExistingNumber
    ) + 1

    const testCaseCode =
      `TC-${String(nextNumber).padStart(3, '0')}`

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

    setTestCases((currentTestCases) => [
      ...currentTestCases,
      newTestCase,
    ])
  }

  function handleUpdateTestCase(testCaseId, updatedData) {
    setTestCases((currentTestCases) =>
      currentTestCases.map((testCase) =>
        testCase.id === testCaseId
          ? { ...testCase, ...updatedData }
          : testCase
      )
    )
  }

  function handleDeleteTestCase(testCaseId) {
    setTestCases((currentTestCases) =>
      currentTestCases.filter(
        (testCase) => testCase.id !== testCaseId
      )
    )
  }

  // =====================================================
  // GESTIÓN DE DEFECTOS
  // =====================================================

  const handleCreateDefect = (defectData) => {
    const savedSequence = Number(
      localStorage.getItem(
        'qa-tester-hub-defect-sequence'
      )
    ) || 0

    const highestDefectNumber = defects.reduce(
      (highest, defect) => {
        const match = defect.code?.match(/^BUG-(\d+)$/)

        return match
          ? Math.max(highest, Number(match[1]))
          : highest
      },
      0
    )

    const nextNumber = Math.max(
      savedSequence,
      highestDefectNumber
    ) + 1

    const defectCode =
      `BUG-${String(nextNumber).padStart(3, '0')}`

    localStorage.setItem(
      'qa-tester-hub-defect-sequence',
      String(nextNumber)
    )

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

  const handleUpdateDefect = (updatedDefect) => {
    setDefects((previousDefects) =>
      previousDefects.map((defect) =>
        defect.id === updatedDefect.id
          ? { ...defect, ...updatedDefect }
          : defect
      )
    )
  }

  const handleDeleteDefect = (id) => {
    setDefects((previousDefects) =>
      previousDefects.filter(
        (defect) => defect.id !== id
      )
    )
  }

  // =====================================================
  // GESTIÓN DE EJECUCIONES
  // =====================================================

  function handleCreateExecution(executionData) {
    const savedSequence = Number(
      localStorage.getItem(
        'qa-tester-hub-execution-sequence'
      )
    ) || 0

    const highestExistingNumber = executions.reduce(
      (highest, execution) => {
        const match = execution.code?.match(/^EXEC-(\d+)$/)
        const number = match ? Number(match[1]) : 0
        return Math.max(highest, number)
      },
      0
    )

    const nextNumber = Math.max(
      savedSequence,
      highestExistingNumber
    ) + 1

    const executionCode =
      `EXEC-${String(nextNumber).padStart(3, '0')}`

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

  function handleUpdateExecution(executionId, updatedData) {
    setExecutions((currentExecutions) =>
      currentExecutions.map((execution) =>
        execution.id === executionId
          ? { ...execution, ...updatedData }
          : execution
      )
    )
  }

  function handleDeleteExecution(executionId) {
    setExecutions((currentExecutions) =>
      currentExecutions.filter(
        (execution) => execution.id !== executionId
      )
    )
  }

  // =====================================================
  // TÍTULOS DE LAS SECCIONES
  // =====================================================

  const sectionTitles = {
    dashboard: translations.dashboard.title,
    projects: translations.projects.title,
    requirements: translations.requirements.title,
    tests: translations.testCases.title,
    bugs: translations.defects.title,
    executions: translations.executions.title,
    aiGenerator: translations.navigation.aiGenerator,
  }

  // =====================================================
  // INTERFAZ PRINCIPAL
  // =====================================================

  return (
    <div className="app">

      {/* MENÚ LATERAL */}
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      <main className="main-content">

        {/* BARRA SUPERIOR */}
        <header className="topbar">

          <span>
            {translations.topbar.controlPanel} /{' '}
            {sectionTitles[activeSection] ||
              translations.dashboard.title}
          </span>

          <div className="topbar-actions">

            {/* ESTADO DE CONEXIÓN CON AWS */}
            <span
              style={{
                fontSize: '12px',
                marginRight: '12px',
                color: cloudStatus === 'Conectado a AWS'
                  ? '#16a34a'
                  : cloudStatus === 'Guardando en AWS...'
                    ? '#d97706'
                    : '#d97706',
              }}
            >
              {cloudStatus}
            </span>

            {/* SELECTOR DE IDIOMA */}
            <label className="language-control">
              <span aria-hidden="true">🌐</span>

              <select
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value)
                }
                aria-label={translations.language.label}
              >
                <option value="es">ES</option>
                <option value="en">EN</option>
              </select>
            </label>

          </div>
        </header>

        {/* DASHBOARD */}
        {activeSection === 'dashboard' && (
          <Dashboard
            projects={projects}
            testCases={testCases}
            executions={executions}
            defects={defects}
            onNavigate={setActiveSection}
          />
        )}

        {/* PROYECTOS */}
        {activeSection === 'projects' && (
          <Projects
            projects={projects}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {/* REQUISITOS */}
        {activeSection === 'requirements' && (
          <Requirements
            projects={projects}
            requirements={requirements}
            onCreateRequirement={handleCreateRequirement}
            onUpdateRequirement={handleUpdateRequirement}
            onDeleteRequirement={handleDeleteRequirement}
          />
        )}

        {/* CASOS DE PRUEBA */}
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

        {/* DEFECTOS */}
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

        {/* EJECUCIONES */}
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

        {/* GENERADOR DE CASOS DE PRUEBA CON IA */}
        {activeSection === 'aiGenerator' && (
          <AIGenerator
            projects={projects}
            requirements={requirements}
            testCases={testCases}
            onCreateTestCase={handleCreateTestCase}
            reviewState={aiReview}
            onReviewStateChange={setAiReview}
            onNavigate={setActiveSection}
          />
        )}

        {/* PIE DE PÁGINA */}
        <footer className="footer">
          {translations.footer.description}
        </footer>

      </main>
    </div>
  )
}

// Exportamos el componente principal.
export default App


