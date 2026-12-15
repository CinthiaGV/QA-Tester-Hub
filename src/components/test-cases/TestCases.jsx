
/* =====================================================
   QA TESTER HUB
   COMPONENTE: GESTIÓN DE CASOS DE PRUEBA
   ===================================================== */

// Importamos las herramientas necesarias de React.
import { useState } from 'react'

// Importamos el contexto global de idiomas.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente encargado de administrar los casos de prueba.
function TestCases({
  projects,
  requirements,
  testCases,
  onCreateTestCase,
  onUpdateTestCase,
  onDeleteTestCase,
}) {

  // Obtenemos las traducciones correspondientes al idioma.
  const { translations } = useLanguage()
  const t = translations.testCases

  // Controla si el formulario está visible.
  const [showForm, setShowForm] = useState(false)

  // Identifica si estamos creando o editando un caso.
  const [editingId, setEditingId] = useState(null)

  // Estado inicial del formulario.
  const initialForm = {
    projectId: '',
    requirementId: '',
    title: '',
    description: '',
    preconditions: '',
    steps: '',
    expectedResult: '',
    testType: 'functional',
    priority: 'medium',
    status: 'pending',
  }

  // Guarda los valores introducidos en el formulario.
  const [formData, setFormData] = useState(initialForm)

  // Recupera los requisitos del proyecto seleccionado.
  const filteredRequirements = requirements.filter(
    (requirement) =>
      String(requirement.projectId) === String(formData.projectId)
  )

  // Actualiza los campos del formulario.
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,

      // Si cambia el proyecto, limpiamos el requisito seleccionado.
      ...(name === 'projectId' ? { requirementId: '' } : {}),
    }))
  }

  // Limpia el formulario y cierra su visualización.
  function resetForm() {
    setFormData(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  // Prepara el formulario para editar un caso existente.
  function handleEdit(testCase) {
    setFormData({
      projectId: String(testCase.projectId),
      requirementId: testCase.requirementId
        ? String(testCase.requirementId)
        : '',
      title: testCase.title,
      description: testCase.description || '',
      preconditions: testCase.preconditions || '',
      steps: testCase.steps || '',
      expectedResult: testCase.expectedResult,
      testType: testCase.testType,
      priority: testCase.priority,
      status: testCase.status,
    })

    setEditingId(testCase.id)
    setShowForm(true)
  }

  // Guarda un caso nuevo o actualiza uno existente.
  function handleSubmit(event) {
    event.preventDefault()

    const testCaseData = {
      ...formData,
      requirementId: formData.requirementId || null,
    }

    if (editingId !== null) {
      onUpdateTestCase(editingId, testCaseData)
    } else {
      onCreateTestCase(testCaseData)
    }

    resetForm()
  }

  // Obtiene el nombre del proyecto asociado.
  function getProjectName(projectId) {
    const project = projects.find(
      (item) => String(item.id) === String(projectId)
    )

    return project ? project.name : t.unknownProject
  }

  // Obtiene el código del requisito asociado.
  function getRequirementName(requirementId) {
    if (!requirementId) {
      return t.noRequirement
    }

    const requirement = requirements.find(
      (item) => String(item.id) === String(requirementId)
    )

    return requirement
      ? `${requirement.code} - ${requirement.title}`
      : t.unknownRequirement
  }

  // Confirma antes de eliminar un caso de prueba.
  function handleDelete(testCaseId) {
    const confirmed = window.confirm(t.confirmDelete)

    if (confirmed) {
      onDeleteTestCase(testCaseId)
    }
  }

  return (
    <section className="requirements-page test-cases-page">

      {/* ENCABEZADO DEL MÓDULO. */}
      <div className="page-heading requirements-heading">
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setFormData(initialForm)
            setEditingId(null)
            setShowForm(!showForm)
          }}
        >
          {t.addTestCase}
        </button>
      </div>

      {/* FORMULARIO PARA CREAR O EDITAR CASOS. */}
      {showForm && (
        <form
          className="project-form requirement-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId !== null
              ? t.editTestCase
              : t.newTestCase}
          </h2>

          {/* SELECCIÓN DEL PROYECTO. */}
          <div className="form-group">
            <label>{t.project}</label>

            <select
              name="projectId"
              value={formData.projectId}
              onChange={handleChange}
              required
            >
              <option value="">{t.selectProject}</option>

              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* SELECCIÓN DEL REQUISITO ASOCIADO. */}
          <div className="form-group">
            <label>{t.requirement}</label>

            <select
              name="requirementId"
              value={formData.requirementId}
              onChange={handleChange}
              disabled={!formData.projectId}
            >
              <option value="">{t.selectRequirement}</option>

              {filteredRequirements.map((requirement) => (
                <option key={requirement.id} value={requirement.id}>
                  {requirement.code} - {requirement.title}
                </option>
              ))}
            </select>
          </div>

          {/* TÍTULO DEL CASO DE PRUEBA. */}
          <div className="form-group">
            <label>{t.testCaseTitle}</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={t.titlePlaceholder}
              required
            />
          </div>

          {/* DESCRIPCIÓN DEL CASO. */}
          <div className="form-group">
            <label>{t.description}</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t.descriptionPlaceholder}
              rows="3"
            />
          </div>

          {/* PRECONDICIONES DE LA PRUEBA. */}
          <div className="form-group">
            <label>{t.preconditions}</label>

            <textarea
              name="preconditions"
              value={formData.preconditions}
              onChange={handleChange}
              placeholder={t.preconditionsPlaceholder}
              rows="3"
            />
          </div>

          {/* PASOS PARA EJECUTAR LA PRUEBA. */}
          <div className="form-group">
            <label>{t.steps}</label>

            <textarea
              name="steps"
              value={formData.steps}
              onChange={handleChange}
              placeholder={t.stepsPlaceholder}
              rows="4"
              required
            />
          </div>

          {/* RESULTADO QUE SE ESPERA OBTENER. */}
          <div className="form-group">
            <label>{t.expectedResult}</label>

            <textarea
              name="expectedResult"
              value={formData.expectedResult}
              onChange={handleChange}
              placeholder={t.expectedResultPlaceholder}
              rows="3"
              required
            />
          </div>

          {/* TIPO DE PRUEBA. */}
          <div className="form-group">
            <label>{t.testType}</label>

            <select
              name="testType"
              value={formData.testType}
              onChange={handleChange}
            >
              <option value="functional">{t.functional}</option>
              <option value="negative">{t.negative}</option>
              <option value="validation">{t.validation}</option>
              <option value="regression">{t.regression}</option>
              <option value="integration">{t.integration}</option>
              <option value="usability">{t.usability}</option>
              <option value="security">{t.security}</option>
            </select>
          </div>

          {/* PRIORIDAD DEL CASO. */}
          <div className="form-group">
            <label>{t.priority}</label>

            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="high">{t.high}</option>
              <option value="medium">{t.medium}</option>
              <option value="low">{t.low}</option>
            </select>
          </div>

          {/* ESTADO DEL CASO. */}
          <div className="form-group">
            <label>{t.status}</label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="pending">{t.pending}</option>
              <option value="approved">{t.approved}</option>
            </select>
          </div>

          {/* BOTONES DEL FORMULARIO. */}
          <div className="project-actions">
            <button type="submit" className="primary-button">
              {editingId !== null
                ? t.saveChanges
                : t.saveTestCase}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {/* VALIDACIÓN: DEBE EXISTIR UN PROYECTO. */}
      {projects.length === 0 ? (
        <div className="empty-state">
          <h2>{t.noProjectsTitle}</h2>
          <p>{t.noProjectsDescription}</p>
        </div>
      ) : testCases.length === 0 ? (
        /* MENSAJE CUANDO TODAVÍA NO HAY CASOS. */
        <div className="empty-state">
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyDescription}</p>
        </div>
      ) : (
        /* LISTADO DE CASOS DE PRUEBA REGISTRADOS. */
        <div className="requirements-list">
          {testCases.map((testCase) => (
            <article
              className="project-card requirement-card"
              key={testCase.id}
            >
              <div className="project-card-header">
                <div>
                  <span className="requirement-id">
                    {testCase.code}
                  </span>

                  <h3>{testCase.title}</h3>
                </div>
              </div>

              <p className="requirement-description">
                {testCase.description || t.description}
              </p>

              {/* INFORMACIÓN DEL CASO DE PRUEBA. */}
              <div className="requirement-details">
                <span>
                  <strong>{t.project}:</strong>{' '}
                  {getProjectName(testCase.projectId)}
                </span>

                <span>
                  <strong>{t.requirement}:</strong>{' '}
                  {getRequirementName(testCase.requirementId)}
                </span>

                <span>
                  <strong>{t.testType}:</strong>{' '}
                  {t[testCase.testType]}
                </span>

                <span>
                  <strong>{t.priority}:</strong>{' '}
                  {t[testCase.priority]}
                </span>

                <span>
                  <strong>{t.status}:</strong>{' '}
                  {t[testCase.status]}
                </span>
              </div>

              {/* ACCIONES DISPONIBLES. */}
              <div className="project-actions requirement-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleEdit(testCase)}
                >
                  {t.edit}
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(testCase.id)}
                >
                  {t.delete}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

    </section>
  )
}

// Exportamos el componente para conectarlo con App.jsx.
export default TestCases

