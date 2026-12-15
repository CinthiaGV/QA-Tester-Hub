
/* =====================================================
   QA TESTER HUB
   COMPONENTE: GENERADOR DE CASOS DE PRUEBA CON IA
   Revisión individual, navegación y aprobación.
   ===================================================== */

import { useState } from 'react'

// Dirección de la API conectada con AWS Lambda y Amazon Bedrock.
const API_URL =
  'https://htyuc0s5yk.execute-api.us-east-2.amazonaws.com/generate-test-cases'

// Prioridades disponibles.
const PRIORITIES = [
  { value: 'high', label: 'Alta' },
  { value: 'medium', label: 'Media' },
  { value: 'low', label: 'Baja' },
]

// Tipos de pruebas disponibles.
const TEST_TYPES = [
  { value: 'functional', label: 'Funcional' },
  { value: 'negative', label: 'Negativa' },
  { value: 'validation', label: 'Validación' },
  { value: 'regression', label: 'Regresión' },
  { value: 'integration', label: 'Integración' },
  { value: 'usability', label: 'Usabilidad' },
  { value: 'security', label: 'Seguridad' },
]

// Estado inicial de la revisión.
const EMPTY_REVIEW = {
  projectId: '',
  requirementId: '',
  generatedCases: [],
  pendingSpecifications: [],
  coverageSummary: '',
  qaObservations: [],
}

// Convierte los pasos recibidos de la IA en texto.
function formatSteps(steps) {
  if (Array.isArray(steps)) {
    return steps
      .map((step, index) => {
        if (typeof step === 'string') {
          return `${index + 1}. ${step}`
        }

        return `${index + 1}. ${step.description || step.step || ''}`
      })
      .join('\n')
  }

  return typeof steps === 'string' ? steps : ''
}

// Convierte el texto de pasos en una lista.
function parseSteps(steps) {
  return String(steps || '')
    .split('\n')
    .map((step) => step.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean)
}

// Normaliza textos para comparar casos de prueba.
function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Convierte los pasos a un texto comparable.
function normalizeSteps(steps) {
  if (Array.isArray(steps)) {
    return normalizeText(
      steps
        .map((step) =>
          typeof step === 'string'
            ? step
            : step.description || step.step || ''
        )
        .join(' ')
    )
  }

  return normalizeText(steps)
}

// Detecta coincidencias exactas con casos ya registrados.
function findDuplicateCase(proposal, existingCases) {
  const proposalTitle = normalizeText(proposal.title)
  const proposalObjective = normalizeText(proposal.objective)
  const proposalSteps = normalizeSteps(proposal.steps)
  const proposalExpected = normalizeText(proposal.expectedResult)

  return existingCases.find((existingCase) => {
    const existingTitle = normalizeText(existingCase.title)
    const existingObjective = normalizeText(
      existingCase.objective || existingCase.description
    )
    const existingSteps = normalizeSteps(existingCase.steps)
    const existingExpected = normalizeText(
      existingCase.expectedResult || existingCase.expected_result
    )

    const sameTitle =
      proposalTitle &&
      existingTitle &&
      proposalTitle === existingTitle

    const sameScenario =
      proposalSteps &&
      existingSteps &&
      proposalSteps === existingSteps &&
      proposalExpected &&
      existingExpected &&
      proposalExpected === existingExpected

    const sameObjective =
      proposalObjective &&
      existingObjective &&
      proposalObjective === existingObjective &&
      proposalExpected &&
      existingExpected &&
      proposalExpected === existingExpected

    return sameTitle || sameScenario || sameObjective
  })
}

// Componente principal.
function AIGenerator({
  projects,
  requirements,
  testCases = [],
  onCreateTestCase,
  reviewState,
  onReviewStateChange,
  onNavigate,
}) {
  // Estados de carga, mensajes y navegación.
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)

  // Recuperamos la información de revisión.
  const review = {
    ...EMPTY_REVIEW,
    ...(reviewState || {}),
  }

  const {
    projectId,
    requirementId,
    generatedCases,
    pendingSpecifications,
    coverageSummary,
    qaObservations,
  } = review

  // Filtramos los requisitos del proyecto seleccionado.
  const projectRequirements = requirements.filter(
    (requirement) =>
      String(requirement.projectId) === String(projectId)
  )

  // Buscamos el requisito seleccionado.
  const selectedRequirement = requirements.find(
    (requirement) =>
      String(requirement.id) === String(requirementId)
  )

  // Separamos las propuestas según su estado.
  const pendingCases = generatedCases.filter(
    (testCase) => testCase.status === 'pending'
  )

  const approvedCases = generatedCases.filter(
    (testCase) => testCase.status === 'approved'
  )

  const discardedCases = generatedCases.filter(
    (testCase) => testCase.status === 'discarded'
  )

  // Obtenemos la propuesta que se está mostrando.
  const currentCase = generatedCases[currentIndex] || null

  // Casos existentes del proyecto y requisito seleccionados.
  const existingCases = testCases.filter(
    (testCase) =>
      String(testCase.projectId) === String(projectId) &&
      String(testCase.requirementId) === String(requirementId)
  )

  // Detectamos si la propuesta actual coincide con otra registrada.
  const currentDuplicate = currentCase
    ? findDuplicateCase(currentCase, existingCases)
    : null

  // Actualizamos el estado global de revisión.
  function updateReview(changes) {
    onReviewStateChange((currentReview) => ({
      ...EMPTY_REVIEW,
      ...(currentReview || {}),
      ...changes,
    }))
  }

  // Buscamos la siguiente propuesta pendiente.
  function findNextPendingIndex(excludedId) {
    const nextIndex = generatedCases.findIndex(
      (testCase, index) =>
        index > currentIndex &&
        testCase.id !== excludedId &&
        testCase.status === 'pending'
    )

    if (nextIndex !== -1) return nextIndex

    return generatedCases.findIndex(
      (testCase, index) =>
        index < currentIndex &&
        testCase.id !== excludedId &&
        testCase.status === 'pending'
    )
  }

  // Navegar a la propuesta anterior.
  function handlePrevious() {
    setCurrentIndex((index) => Math.max(0, index - 1))
    setError('')
    setSuccessMessage('')
  }

  // Navegar a la propuesta siguiente.
  function handleNext() {
    setCurrentIndex((index) =>
      Math.min(generatedCases.length - 1, index + 1)
    )
    setError('')
    setSuccessMessage('')
  }

  // Cambiar el proyecto seleccionado.
  function handleProjectChange(event) {
    const newProjectId = event.target.value

    updateReview({
      projectId: newProjectId,
      requirementId: '',
      generatedCases: [],
      pendingSpecifications: [],
      coverageSummary: '',
      qaObservations: [],
    })

    setCurrentIndex(0)
    setError('')
    setSuccessMessage('')
  }

  // Cambiar el requisito seleccionado.
  function handleRequirementChange(event) {
    updateReview({
      requirementId: event.target.value,
      generatedCases: [],
      pendingSpecifications: [],
      coverageSummary: '',
      qaObservations: [],
    })

    setCurrentIndex(0)
    setError('')
    setSuccessMessage('')
  }

  // Editar una propuesta pendiente.
  function handleCaseChange(caseId, field, value) {
    updateReview({
      generatedCases: generatedCases.map((testCase) =>
        testCase.id === caseId &&
        testCase.status === 'pending'
          ? { ...testCase, [field]: value }
          : testCase
      ),
    })
  }

  // Generar propuestas mediante AWS Bedrock.
  async function handleGenerate() {
    if (!projectId) {
      setError('Selecciona un proyecto antes de generar los casos.')
      return
    }

    if (!selectedRequirement) {
      setError('Selecciona un requisito antes de continuar.')
      return
    }

    if (pendingCases.length > 0) {
      setError(
        'Primero debes terminar de revisar las propuestas pendientes.'
      )
      return
    }

    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const requirementText = [
        selectedRequirement.title || '',
        selectedRequirement.description || '',
      ]
        .filter(Boolean)
        .join('. ')

      // Preparamos los casos que ya están registrados.
      const existingTestCases = existingCases.map((testCase) => ({
        title: testCase.title || '',
        objective: testCase.objective || testCase.description || '',
        preconditions: testCase.preconditions || '',
        steps: testCase.steps || [],
        expectedResult:
          testCase.expectedResult ||
          testCase.expected_result ||
          '',
        testType: testCase.testType || '',
      }))

      // Enviamos el requisito y los casos existentes a AWS.
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requirement: requirementText,
          existingTestCases,
        }),
      })

      if (!response.ok) {
        throw new Error(
          `No fue posible generar los casos. Código: ${response.status}`
        )
      }

      const data = await response.json()

      if (!data.success || !Array.isArray(data.testCases)) {
        throw new Error(
          data.message ||
          'La respuesta de la IA no contiene casos de prueba.'
        )
      }

      // Si no existen escenarios nuevos, mostramos el análisis.
      if (data.testCases.length === 0) {
        updateReview({
          projectId,
          requirementId,
          generatedCases: [],
          pendingSpecifications: Array.isArray(data.pendingSpecifications)
            ? data.pendingSpecifications
            : [],
          coverageSummary: data.coverageSummary || '',
          qaObservations: Array.isArray(data.qaObservations)
            ? data.qaObservations
            : [],
        })

        setCurrentIndex(0)

        setSuccessMessage(
          'No se generaron casos nuevos. La IA determinó que los escenarios razonables ya podrían estar cubiertos por los casos registrados. Consulta el análisis antes de continuar.'
        )

        return
      }

      // Convertimos las respuestas de la IA al formato de la aplicación.
      const normalizedCases = data.testCases.map((testCase, index) => ({
        id: `ai-${Date.now()}-${index}`,
        projectId,
        requirementId,
        title: testCase.title || '',
        objective: testCase.objective || '',
        preconditions: testCase.preconditions || '',
        steps: formatSteps(testCase.steps),
        testData: testCase.testData || testCase.test_data || '',
        expectedResult:
          testCase.expectedResult ||
          testCase.expected_result ||
          '',
        priority: PRIORITIES.some(
          (priority) => priority.value === testCase.priority
        )
          ? testCase.priority
          : 'medium',
        testType: TEST_TYPES.some(
          (type) => type.value === testCase.testType
        )
          ? testCase.testType
          : 'functional',
        status: 'pending',
      }))

      updateReview({
        projectId,
        requirementId,
        generatedCases: normalizedCases,
        pendingSpecifications: Array.isArray(data.pendingSpecifications)
          ? data.pendingSpecifications
          : [],
        coverageSummary: data.coverageSummary || '',
        qaObservations: Array.isArray(data.qaObservations)
          ? data.qaObservations
          : [],
      })

      setCurrentIndex(0)

      setSuccessMessage(
        `${normalizedCases.length} propuestas generadas correctamente. Revisa cada una antes de aprobarla.`
      )
    } catch (err) {
      console.error('Error al generar casos de prueba:', err)

      setError(
        err.message ||
        'Ocurrió un error al conectar con el servicio de inteligencia artificial.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Aprobar una propuesta y registrarla como caso de prueba.
  function handleApproveCase(caseId) {
    const selectedCase = generatedCases.find(
      (testCase) =>
        testCase.id === caseId &&
        testCase.status === 'pending'
    )

    if (!selectedCase) return

    // Comprobamos si el escenario ya está registrado.
    const duplicateCase = findDuplicateCase(
      selectedCase,
      existingCases
    )

    if (duplicateCase) {
      setError(
        `Esta propuesta parece duplicar el caso existente "${duplicateCase.title}". Revísala y modifica el escenario o descártala antes de continuar.`
      )
      return
    }

    // Validamos los campos obligatorios.
    if (
      !selectedCase.title.trim() ||
      !selectedCase.objective.trim() ||
      !selectedCase.steps.trim() ||
      !selectedCase.expectedResult.trim()
    ) {
      setError(
        'Completa el nombre, objetivo, pasos y resultado esperado antes de aprobar.'
      )
      return
    }

    try {
      // Preparamos el caso para registrarlo en el módulo correspondiente.
      const testCaseData = {
        projectId: selectedCase.projectId,
        requirementId: selectedCase.requirementId,
        title: selectedCase.title.trim(),
        objective: selectedCase.objective.trim(),
        preconditions: selectedCase.preconditions.trim(),
        steps: parseSteps(selectedCase.steps),
        testData: selectedCase.testData.trim(),
        expectedResult: selectedCase.expectedResult.trim(),
        priority: selectedCase.priority,
        testType: selectedCase.testType,
        description: [
          `Objetivo: ${selectedCase.objective.trim()}`,
          selectedCase.preconditions
            ? `Precondiciones: ${selectedCase.preconditions.trim()}`
            : '',
          selectedCase.testData
            ? `Datos de prueba: ${selectedCase.testData.trim()}`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
        status: 'Aprobado',
      }

      // Registramos el caso en Casos de prueba.
      onCreateTestCase(testCaseData)

      // Actualizamos el estado de la propuesta.
      updateReview({
        generatedCases: generatedCases.map((testCase) =>
          testCase.id === caseId
            ? { ...testCase, status: 'approved' }
            : testCase
        ),
      })

      // Avanzamos a la siguiente propuesta pendiente.
      const nextIndex = findNextPendingIndex(caseId)

      if (nextIndex !== -1) {
        setCurrentIndex(nextIndex)
      }

      setError('')
      setSuccessMessage(
        `El caso "${selectedCase.title}" fue aprobado y registrado correctamente.`
      )
    } catch (err) {
      console.error('Error al aprobar el caso:', err)
      setError('No fue posible registrar el caso de prueba.')
    }
  }

  // Descartar una propuesta sin registrarla.
  function handleDiscardCase(caseId) {
    const selectedCase = generatedCases.find(
      (testCase) =>
        testCase.id === caseId &&
        testCase.status === 'pending'
    )

    if (!selectedCase) return

    updateReview({
      generatedCases: generatedCases.map((testCase) =>
        testCase.id === caseId
          ? { ...testCase, status: 'discarded' }
          : testCase
      ),
    })

    // Avanzamos a la siguiente propuesta pendiente.
    const nextIndex = findNextPendingIndex(caseId)

    if (nextIndex !== -1) {
      setCurrentIndex(nextIndex)
    }

    setError('')
    setSuccessMessage('La propuesta fue descartada.')
  }

  // Iniciar una nueva generación.
  function handleNewGeneration() {
    updateReview({
      projectId,
      requirementId,
      generatedCases: [],
      pendingSpecifications: [],
      coverageSummary: '',
      qaObservations: [],
    })

    setCurrentIndex(0)
    setError('')
    setSuccessMessage('')
  }

  // Etiqueta visible del tipo de prueba.
  function getTypeLabel(value) {
    return TEST_TYPES.find((type) => type.value === value)?.label || value
  }

  // Etiqueta visible de la prioridad.
  function getPriorityLabel(value) {
    return PRIORITIES.find(
      (priority) => priority.value === value
    )?.label || value
  }

  // Etiqueta visible del estado.
  function getStatusLabel(status) {
    if (status === 'approved') return '✓ Aprobada'
    if (status === 'discarded') return 'Descartada'
    return 'Pendiente'
  }

  return (
    <section className="ai-generator-page">

      {/* ENCABEZADO. */}
      <div className="page-header">
        <div>
          <h1>Generador de casos de prueba con IA</h1>
          <p>
            Genera propuestas a partir de tus requisitos y revísalas
            antes de incorporarlas al proyecto.
          </p>
        </div>
      </div>

      {/* INTRODUCCIÓN. */}
      <div className="ai-generator-intro">
        <h2>Generación inteligente de pruebas</h2>
        <p>
          Selecciona un proyecto y un requisito. La inteligencia
          artificial analizará la información y propondrá escenarios
          de prueba que podrás revisar, editar y aprobar.
        </p>
      </div>

      {/* CONFIGURACIÓN. */}
      <div className="ai-generator-card">
        <h3>Configuración de generación</h3>

        <div className="form-group">
          <label htmlFor="ai-project">Proyecto</label>

          <select
            id="ai-project"
            value={projectId}
            onChange={handleProjectChange}
            disabled={loading}
          >
            <option value="">Selecciona un proyecto</option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="ai-requirement">Requisito</label>

          <select
            id="ai-requirement"
            value={requirementId}
            onChange={handleRequirementChange}
            disabled={!projectId || loading}
          >
            <option value="">Selecciona un requisito</option>

            {projectRequirements.map((requirement) => (
              <option key={requirement.id} value={requirement.id}>
                {requirement.code} - {requirement.title}
              </option>
            ))}
          </select>
        </div>

        <div className="ai-generator-notice">
          <strong>Amazon Bedrock</strong>
          <p>
            Las propuestas son generadas mediante un modelo de
            inteligencia artificial integrado con AWS.
            Revisa cada propuesta antes de aprobarla.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleGenerate}
          disabled={
            loading ||
            !projectId ||
            !requirementId ||
            pendingCases.length > 0
          }
        >
          {loading
            ? 'Generando propuestas...'
            : '✧ Generar casos de prueba'}
        </button>

        {pendingCases.length > 0 && (
          <p className="ai-generator-help">
            Termina de revisar las propuestas pendientes para
            habilitar una nueva generación.
          </p>
        )}
      </div>

      {/* MENSAJES. */}
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {/* RESULTADOS Y REVISIÓN. */}
      {generatedCases.length > 0 && (
        <div className="ai-generator-results">

          <div className="ai-results-header">
            <div>
              <h2>Revisión de casos de prueba</h2>
              <p>
                Revisa cada propuesta individualmente antes de incorporarla
                al proyecto.
              </p>
            </div>
          </div>

          {/* RESUMEN DE ESTADOS. */}
          <div className="ai-review-summary">
            <div>
              <strong>{pendingCases.length}</strong>
              <span>Pendientes</span>
            </div>

            <div className="ai-review-approved">
              <strong>{approvedCases.length}</strong>
              <span>Aprobadas</span>
            </div>

            <div className="ai-review-discarded">
              <strong>{discardedCases.length}</strong>
              <span>Descartadas</span>
            </div>
          </div>

          {/* INFORMACIÓN DEL ANÁLISIS. */}
          <details className="ai-analysis-details">
            <summary>Consultar análisis de inteligencia artificial</summary>

            {coverageSummary && (
              <div className="ai-generator-card">
                <h3>Resumen del análisis</h3>
                <p>{coverageSummary}</p>
              </div>
            )}

            {pendingSpecifications.length > 0 && (
              <div className="ai-generator-card">
                <h3>Información pendiente de confirmar</h3>

                <ul>
                  {pendingSpecifications.map((item, index) => (
                    <li key={index}>
                      {typeof item === 'string'
                        ? item
                        : item.description || item.question || JSON.stringify(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {qaObservations.length > 0 && (
              <div className="ai-generator-card">
                <h3>Observaciones de QA</h3>

                <ul>
                  {qaObservations.map((item, index) => (
                    <li key={index}>
                      {typeof item === 'string'
                        ? item
                        : item.description || item.observation || JSON.stringify(item)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </details>

          {/* NAVEGACIÓN Y PROGRESO. */}
          <div className="ai-review-navigation">

            <div className="ai-review-progress-info">
              <span>
                Propuesta {currentIndex + 1} de {generatedCases.length}
              </span>

              <span>
                {pendingCases.length} pendientes
              </span>
            </div>

            <div
              className="ai-review-progress-track"
              role="progressbar"
              aria-valuenow={currentIndex + 1}
              aria-valuemin={1}
              aria-valuemax={generatedCases.length}
              aria-label="Progreso de revisión"
            >
              <div
                className="ai-review-progress-fill"
                style={{
                  width: `${((currentIndex + 1) / generatedCases.length) * 100}%`,
                }}
              />
            </div>

            <div className="ai-review-step-indicators">
              {generatedCases.map((testCase, index) => (
                <button
                  key={testCase.id}
                  type="button"
                  className={`ai-review-step ${
                    index === currentIndex ? 'active' : ''
                  } ${
                    testCase.status === 'approved'
                      ? 'approved'
                      : testCase.status === 'discarded'
                        ? 'discarded'
                        : 'pending'
                  }`}
                  onClick={() => {
                    setCurrentIndex(index)
                    setError('')
                    setSuccessMessage('')
                  }}
                  aria-label={`Ver propuesta ${index + 1}: ${getStatusLabel(testCase.status)}`}
                  title={`Propuesta ${index + 1}: ${getStatusLabel(testCase.status)}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>

          {/* PROPUESTA ACTUAL. */}
          {currentCase && (
            <article
              className={`ai-review-card ai-review-current ${
                currentCase.status === 'approved'
                  ? 'ai-review-approved'
                  : currentCase.status === 'discarded'
                    ? 'ai-review-discarded'
                    : ''
              }`}
            >
              {/* ADVERTENCIA DE DUPLICIDAD. */}
              {currentCase.status === 'pending' && currentDuplicate && (
                <div className="alert alert-error" role="alert">
                  Esta propuesta coincide con un caso de prueba ya registrado:
                  <strong> {currentDuplicate.title}</strong>.
                  Revisa el escenario antes de aprobarla.
                </div>
              )}

              <div className="ai-review-card-header">
                <div>
                  <span className="ai-review-kicker">
                    CASO DE PRUEBA {currentIndex + 1}
                  </span>

                  <h3>{currentCase.title || 'Propuesta sin nombre'}</h3>

                  <span className="ai-review-status">
                    {getStatusLabel(currentCase.status)}
                  </span>
                </div>

                <div className="ai-review-metadata">
                  <span className="ai-review-type">
                    {getTypeLabel(currentCase.testType)}
                  </span>

                  <span className="ai-review-priority">
                    Prioridad {getPriorityLabel(currentCase.priority)}
                  </span>
                </div>
              </div>

              {/* NOMBRE. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-title-${currentCase.id}`}>
                  Nombre del caso
                </label>

                <input
                  id={`ai-title-${currentCase.id}`}
                  type="text"
                  value={currentCase.title}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'title',
                      event.target.value
                    )
                  }
                />
              </div>

              {/* OBJETIVO. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-objective-${currentCase.id}`}>
                  Objetivo
                </label>

                <textarea
                  id={`ai-objective-${currentCase.id}`}
                  value={currentCase.objective}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'objective',
                      event.target.value
                    )
                  }
                  rows={3}
                />
              </div>

              {/* PRECONDICIONES. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-preconditions-${currentCase.id}`}>
                  Precondiciones
                </label>

                <textarea
                  id={`ai-preconditions-${currentCase.id}`}
                  value={currentCase.preconditions}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'preconditions',
                      event.target.value
                    )
                  }
                  rows={2}
                />
              </div>

              {/* PASOS. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-steps-${currentCase.id}`}>
                  Pasos de ejecución
                </label>

                <textarea
                  id={`ai-steps-${currentCase.id}`}
                  value={currentCase.steps}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'steps',
                      event.target.value
                    )
                  }
                  rows={5}
                />
              </div>

              {/* DATOS DE PRUEBA. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-data-${currentCase.id}`}>
                  Datos de prueba
                </label>

                <textarea
                  id={`ai-data-${currentCase.id}`}
                  value={currentCase.testData}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'testData',
                      event.target.value
                    )
                  }
                  rows={2}
                />
              </div>

              {/* RESULTADO ESPERADO. */}
              <div className="ai-review-field">
                <label htmlFor={`ai-expected-${currentCase.id}`}>
                  Resultado esperado
                </label>

                <textarea
                  id={`ai-expected-${currentCase.id}`}
                  value={currentCase.expectedResult}
                  disabled={currentCase.status !== 'pending'}
                  onChange={(event) =>
                    handleCaseChange(
                      currentCase.id,
                      'expectedResult',
                      event.target.value
                    )
                  }
                  rows={3}
                />
              </div>

              {/* PRIORIDAD Y TIPO EN UNA FILA. */}
              <div className="ai-review-options">
                <div className="ai-review-field">
                  <label htmlFor={`ai-priority-${currentCase.id}`}>
                    Prioridad
                  </label>

                  <select
                    id={`ai-priority-${currentCase.id}`}
                    value={currentCase.priority}
                    disabled={currentCase.status !== 'pending'}
                    onChange={(event) =>
                      handleCaseChange(
                        currentCase.id,
                        'priority',
                        event.target.value
                      )
                    }
                  >
                    {PRIORITIES.map((priority) => (
                      <option
                        key={priority.value}
                        value={priority.value}
                      >
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ai-review-field">
                  <label htmlFor={`ai-type-${currentCase.id}`}>
                    Tipo de prueba
                  </label>

                  <select
                    id={`ai-type-${currentCase.id}`}
                    value={currentCase.testType}
                    disabled={currentCase.status !== 'pending'}
                    onChange={(event) =>
                      handleCaseChange(
                        currentCase.id,
                        'testType',
                        event.target.value
                      )
                    }
                  >
                    {TEST_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ACCIONES DE REVISIÓN. */}
              {currentCase.status === 'pending' && (
                <div className="ai-review-actions">
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => handleApproveCase(currentCase.id)}
                  >
                    ✓ Aprobar y registrar
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleDiscardCase(currentCase.id)}
                  >
                    Descartar propuesta
                  </button>
                </div>
              )}

              {currentCase.status === 'approved' && (
                <div className="ai-review-result">
                  ✓ Esta propuesta fue aprobada y registrada en Casos de prueba.
                </div>
              )}

              {currentCase.status === 'discarded' && (
                <div className="ai-review-result">
                  Esta propuesta fue descartada y no se registró como caso de prueba.
                </div>
              )}
            </article>
          )}

          {/* BOTONES DE NAVEGACIÓN. */}
          <div className="ai-review-navigation-buttons">
            <button
              type="button"
              className="secondary-button"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              ← Anterior
            </button>

            <span>
              {currentIndex + 1} / {generatedCases.length}
            </span>

            <button
              type="button"
              className="secondary-button"
              onClick={handleNext}
              disabled={currentIndex === generatedCases.length - 1}
            >
              Siguiente →
            </button>
          </div>

          {/* REVISIÓN FINALIZADA. */}
          {pendingCases.length === 0 && (
            <div className="ai-review-finished">
              <h3>Revisión finalizada</h3>

              <p>
                Has terminado de revisar todas las propuestas.
                Las aprobadas están registradas en Casos de prueba.
              </p>

              <div className="ai-review-final-summary">
                <span>{approvedCases.length} aprobadas</span>
                <span>{discardedCases.length} descartadas</span>
              </div>

              <div className="ai-review-actions">
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => onNavigate('tests')}
                >
                  Ir a Casos de prueba
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleNewGeneration}
                >
                  Nueva generación
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default AIGenerator
