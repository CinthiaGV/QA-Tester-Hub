

/* =====================================================
   QA TESTER HUB
   COMPONENTE: GESTIÓN DE DEFECTOS
   ===================================================== */

// Importamos las herramientas necesarias de React.
import { useState } from 'react'

// Importamos el contexto global de idiomas.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente encargado de administrar los defectos.
function Defects({
  projects,
  testCases,
  defects,
  onCreateDefect,
  onUpdateDefect,
  onDeleteDefect,
}) {

  // Obtenemos las traducciones correspondientes al idioma.
  const { translations } = useLanguage()
  const t = translations.defects

  // Controla si el formulario está visible.
  const [showForm, setShowForm] = useState(false)

  // Identifica si estamos creando o editando un defecto.
  const [editingId, setEditingId] = useState(null)

  // Estado inicial del formulario.
  const initialForm = {
    projectId: '',
    testCaseId: '',
    title: '',
    description: '',
    steps: '',
    expectedResult: '',
    actualResult: '',
    severity: 'moderate',
    priority: 'medium',
    status: 'open',
  }

  // Guarda los valores introducidos en el formulario.
  const [formData, setFormData] = useState(initialForm)

  // Recupera los casos de prueba del proyecto seleccionado.
  const filteredTestCases = testCases.filter(
    (testCase) =>
      String(testCase.projectId) === String(formData.projectId)
  )

  // Actualiza los campos del formulario.
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,

      // Si cambia el proyecto, limpiamos el caso seleccionado.
      ...(name === 'projectId' ? { testCaseId: '' } : {}),
    }))
  }

  // Limpia el formulario y cierra su visualización.
  function resetForm() {
    setFormData(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  // Prepara el formulario para editar un defecto existente.
  function handleEdit(defect) {
    setFormData({
      projectId: String(defect.projectId),
      testCaseId: defect.testCaseId
        ? String(defect.testCaseId)
        : '',
      title: defect.title,
      description: defect.description || '',
      steps: defect.steps || '',
      expectedResult: defect.expectedResult || '',
      actualResult: defect.actualResult || '',
      severity: defect.severity,
      priority: defect.priority,
      status: defect.status,
    })

    setEditingId(defect.id)
    setShowForm(true)
  }

  // Guarda un defecto nuevo o actualiza uno existente.
  function handleSubmit(event) {
    event.preventDefault()

    const defectData = {
      ...formData,
      testCaseId: formData.testCaseId || null,
    }

    if (editingId !== null) {
      // Enviamos un solo objeto con el identificador
      // y todos los datos actualizados del defecto.
      onUpdateDefect({
        id: editingId,
        ...defectData,
      })
    } else {
      // Registramos un defecto nuevo.
      onCreateDefect(defectData)
    }

    // Limpiamos el formulario después de guardar.
    resetForm()
  }

  // Obtiene el nombre del proyecto asociado.
  function getProjectName(projectId) {
    const project = projects.find(
      (item) => String(item.id) === String(projectId)
    )

    return project ? project.name : t.unknownProject
  }

  // Obtiene el código y título del caso de prueba asociado.
  function getTestCaseName(testCaseId) {
    if (!testCaseId) {
      return t.noTestCase
    }

    const testCase = testCases.find(
      (item) => String(item.id) === String(testCaseId)
    )

    return testCase
      ? `${testCase.code} - ${testCase.title}`
      : t.noTestCase
  }

  // Confirma antes de eliminar un defecto.
  function handleDelete(defectId) {
    const confirmed = window.confirm(t.confirmDelete)

    if (confirmed) {
      onDeleteDefect(defectId)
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
          {t.addDefect}
        </button>
      </div>

      {/* FORMULARIO PARA CREAR O EDITAR DEFECTOS. */}
      {showForm && (
        <form
          className="project-form requirement-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId !== null ? t.editDefect : t.newDefect}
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

          {/* SELECCIÓN DEL CASO DE PRUEBA ASOCIADO. */}
          <div className="form-group">
            <label>{t.testCase}</label>

            <select
              name="testCaseId"
              value={formData.testCaseId}
              onChange={handleChange}
              disabled={!formData.projectId}
            >
              <option value="">{t.selectTestCase}</option>

              {filteredTestCases.map((testCase) => (
                <option key={testCase.id} value={testCase.id}>
                  {testCase.code} - {testCase.title}
                </option>
              ))}
            </select>
          </div>

          {/* TÍTULO DEL DEFECTO. */}
          <div className="form-group">
            <label>{t.defectTitle}</label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={t.titlePlaceholder}
              required
            />
          </div>

          {/* DESCRIPCIÓN DEL PROBLEMA. */}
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

          {/* PASOS PARA REPRODUCIR EL DEFECTO. */}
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

          {/* RESULTADO QUE SE ESPERABA. */}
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

          {/* RESULTADO REAL OBTENIDO. */}
          <div className="form-group">
            <label>{t.actualResult}</label>

            <textarea
              name="actualResult"
              value={formData.actualResult}
              onChange={handleChange}
              placeholder={t.actualResultPlaceholder}
              rows="3"
              required
            />
          </div>

          {/* SEVERIDAD DEL DEFECTO. */}
          <div className="form-group">
            <label>{t.severity}</label>

            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
            >
              <option value="critical">{t.critical}</option>
              <option value="major">{t.major}</option>
              <option value="moderate">{t.moderate}</option>
              <option value="minor">{t.minor}</option>
            </select>
          </div>

          {/* PRIORIDAD DE ATENCIÓN. */}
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

          {/* ESTADO ACTUAL DEL DEFECTO. */}
          <div className="form-group">
            <label>{t.status}</label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="open">{t.open}</option>
              <option value="inProgress">{t.inProgress}</option>
              <option value="blocked">{t.blocked}</option>
              <option value="resolved">{t.resolved}</option>
              <option value="closed">{t.closed}</option>
            </select>
          </div>

          {/* BOTONES DEL FORMULARIO. */}
          <div className="project-actions">
            <button type="submit" className="primary-button">
              {editingId !== null
                ? t.saveChanges
                : t.saveDefect}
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
      ) : defects.length === 0 ? (
        /* MENSAJE CUANDO TODAVÍA NO HAY DEFECTOS. */
        <div className="empty-state">
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyDescription}</p>
        </div>
      ) : (
        /* LISTADO DE DEFECTOS REGISTRADOS. */
        <div className="requirements-list">
          {defects.map((defect) => (
            <article
              className="project-card requirement-card"
              key={defect.id}
            >
              <div className="project-card-header">
                <div>
                  <span className="requirement-id">
                    {defect.code}
                  </span>

                  <h3>{defect.title}</h3>
                </div>
              </div>

              <p className="requirement-description">
                {defect.description || t.description}
              </p>

              {/* INFORMACIÓN DEL DEFECTO. */}
              <div className="requirement-details">
                <span>
                  <strong>{t.project}:</strong>{' '}
                  {getProjectName(defect.projectId)}
                </span>

                <span>
                  <strong>{t.testCase}:</strong>{' '}
                  {getTestCaseName(defect.testCaseId)}
                </span>

                <span>
                  <strong>{t.severity}:</strong>{' '}
                  {t[defect.severity]}
                </span>

                <span>
                  <strong>{t.priority}:</strong>{' '}
                  {t[defect.priority]}
                </span>

                <span>
                  <strong>{t.status}:</strong>{' '}
                  {t[defect.status]}
                </span>
              </div>

              {/* ACCIONES DISPONIBLES. */}
              <div className="project-actions requirement-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleEdit(defect)}
                >
                  {t.edit}
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(defect.id)}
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
export default Defects

