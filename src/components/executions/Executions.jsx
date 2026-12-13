
/* =====================================================
   QA TESTER HUB
   COMPONENTE: GESTIÓN DE EJECUCIONES DE PRUEBAS
   ===================================================== */

// Importamos las herramientas necesarias de React.
import { useState } from 'react'

// Importamos el contexto global de idiomas.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente encargado de registrar y administrar ejecuciones.
function Executions({
  projects,
  testCases,
  executions,
  onCreateExecution,
  onUpdateExecution,
  onDeleteExecution,
}) {

  // Obtenemos el idioma actual y las traducciones.
  const { language } = useLanguage()

  // Controla si el formulario está visible.
  const [showForm, setShowForm] = useState(false)

  // Identifica si estamos creando o editando una ejecución.
  const [editingId, setEditingId] = useState(null)

  // Estado inicial del formulario.
  const initialForm = {
    testCaseId: '',
    executionDate: new Date().toISOString().split('T')[0],
    result: 'pending',
    observations: '',
  }

  // Guarda los valores introducidos en el formulario.
  const [formData, setFormData] = useState(initialForm)

  // Textos del módulo en español e inglés.
  const texts = {
    es: {
      title: 'Ejecuciones de pruebas',
      subtitle: 'Registra y consulta los resultados de las pruebas realizadas.',
      add: 'Nueva ejecución',
      new: 'Registrar ejecución',
      edit: 'Editar ejecución',
      testCase: 'Caso de prueba',
      selectTestCase: 'Seleccionar caso de prueba',
      project: 'Proyecto',
      date: 'Fecha de ejecución',
      result: 'Resultado',
      observations: 'Observaciones',
      observationsPlaceholder: 'Describe lo ocurrido durante la ejecución...',
      approved: 'Aprobado',
      failed: 'Fallido',
      blocked: 'Bloqueado',
      pending: 'Pendiente',
      save: 'Guardar ejecución',
      saveChanges: 'Guardar cambios',
      cancel: 'Cancelar',
      editButton: 'Editar',
      delete: 'Eliminar',
      confirmDelete: '¿Deseas eliminar esta ejecución?',
      noProjects: 'No hay proyectos registrados.',
      noTestCases: 'Primero debes registrar casos de prueba.',
      emptyTitle: 'Todavía no hay ejecuciones',
      emptyDescription: 'Registra una ejecución para comenzar a consultar los resultados.',
      unknownProject: 'Proyecto desconocido',
      unknownTestCase: 'Caso de prueba desconocido',
      noObservations: 'Sin observaciones',
    },

    en: {
      title: 'Test executions',
      subtitle: 'Register and review the results of completed tests.',
      add: 'New execution',
      new: 'Register execution',
      edit: 'Edit execution',
      testCase: 'Test case',
      selectTestCase: 'Select a test case',
      project: 'Project',
      date: 'Execution date',
      result: 'Result',
      observations: 'Observations',
      observationsPlaceholder: 'Describe what happened during execution...',
      approved: 'Passed',
      failed: 'Failed',
      blocked: 'Blocked',
      pending: 'Pending',
      save: 'Save execution',
      saveChanges: 'Save changes',
      cancel: 'Cancel',
      editButton: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Do you want to delete this execution?',
      noProjects: 'No projects have been registered.',
      noTestCases: 'You must register test cases first.',
      emptyTitle: 'There are no executions yet',
      emptyDescription: 'Register an execution to start reviewing results.',
      unknownProject: 'Unknown project',
      unknownTestCase: 'Unknown test case',
      noObservations: 'No observations',
    },
  }

  // Seleccionamos los textos según el idioma actual.
  const tx = texts[language] || texts.es

  // Actualiza los campos del formulario.
  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  // Limpia el formulario y cierra su visualización.
  function resetForm() {
    setFormData(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  // Prepara el formulario para editar una ejecución.
  function handleEdit(execution) {
    setFormData({
      testCaseId: String(execution.testCaseId),
      executionDate: execution.executionDate,
      result: execution.result,
      observations: execution.observations || '',
    })

    setEditingId(execution.id)
    setShowForm(true)
  }

  // Guarda una ejecución nueva o actualiza una existente.
  function handleSubmit(event) {
    event.preventDefault()

    const selectedTestCase = testCases.find(
      (item) => String(item.id) === String(formData.testCaseId)
    )

    if (!selectedTestCase) {
      return
    }

    const executionData = {
      ...formData,
      testCaseId: selectedTestCase.id,
      projectId: selectedTestCase.projectId,
    }

    if (editingId !== null) {
      onUpdateExecution(editingId, executionData)
    } else {
      onCreateExecution(executionData)
    }

    resetForm()
  }

  // Obtiene el nombre del proyecto asociado.
  function getProjectName(projectId) {
    const project = projects.find(
      (item) => String(item.id) === String(projectId)
    )

    return project ? project.name : tx.unknownProject
  }

  // Obtiene el nombre del caso de prueba.
  function getTestCaseName(testCaseId) {
    const testCase = testCases.find(
      (item) => String(item.id) === String(testCaseId)
    )

    return testCase
      ? `${testCase.code} - ${testCase.title}`
      : tx.unknownTestCase
  }

  // Obtiene la etiqueta del resultado.
  function getResultLabel(result) {
    const labels = {
      approved: tx.approved,
      failed: tx.failed,
      blocked: tx.blocked,
      pending: tx.pending,
    }

    return labels[result] || result
  }

  // Confirma antes de eliminar una ejecución.
  function handleDelete(executionId) {
    const confirmed = window.confirm(tx.confirmDelete)

    if (confirmed) {
      onDeleteExecution(executionId)
    }
  }

  return (
    <section className="requirements-page">

      {/* ENCABEZADO DEL MÓDULO. */}
      <div className="page-heading requirements-heading">
        <div>
          <h1>{tx.title}</h1>
          <p>{tx.subtitle}</p>
        </div>

        <button
          className="primary-button"
          disabled={testCases.length === 0}
          onClick={() => {
            setFormData(initialForm)
            setEditingId(null)
            setShowForm(!showForm)
          }}
        >
          {tx.add}
        </button>
      </div>

      {/* FORMULARIO PARA CREAR O EDITAR EJECUCIONES. */}
      {showForm && (
        <form
          className="project-form requirement-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId !== null ? tx.edit : tx.new}
          </h2>

          {/* SELECCIÓN DEL CASO DE PRUEBA. */}
          <div className="form-group">
            <label>{tx.testCase}</label>

            <select
              name="testCaseId"
              value={formData.testCaseId}
              onChange={handleChange}
              required
            >
              <option value="">{tx.selectTestCase}</option>

              {testCases.map((testCase) => (
                <option key={testCase.id} value={testCase.id}>
                  {testCase.code} - {testCase.title}
                </option>
              ))}
            </select>
          </div>

          {/* FECHA DE EJECUCIÓN. */}
          <div className="form-group">
            <label>{tx.date}</label>

            <input
              type="date"
              name="executionDate"
              value={formData.executionDate}
              onChange={handleChange}
              required
            />
          </div>

          {/* RESULTADO DE LA EJECUCIÓN. */}
          <div className="form-group">
            <label>{tx.result}</label>

            <select
              name="result"
              value={formData.result}
              onChange={handleChange}
              required
            >
              <option value="pending">{tx.pending}</option>
              <option value="approved">{tx.approved}</option>
              <option value="failed">{tx.failed}</option>
              <option value="blocked">{tx.blocked}</option>
            </select>
          </div>

          {/* OBSERVACIONES DE LA EJECUCIÓN. */}
          <div className="form-group">
            <label>{tx.observations}</label>

            <textarea
              name="observations"
              value={formData.observations}
              onChange={handleChange}
              placeholder={tx.observationsPlaceholder}
              rows="4"
            />
          </div>

          {/* BOTONES DEL FORMULARIO. */}
          <div className="project-actions">
            <button type="submit" className="primary-button">
              {editingId !== null ? tx.saveChanges : tx.save}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              {tx.cancel}
            </button>
          </div>
        </form>
      )}

      {/* VALIDACIÓN: DEBEN EXISTIR PROYECTOS Y CASOS. */}
      {projects.length === 0 ? (
        <div className="empty-state">
          <h2>{tx.noProjects}</h2>
        </div>
      ) : testCases.length === 0 ? (
        <div className="empty-state">
          <h2>{tx.noTestCases}</h2>
        </div>
      ) : executions.length === 0 ? (
        /* MENSAJE CUANDO TODAVÍA NO HAY EJECUCIONES. */
        <div className="empty-state">
          <h2>{tx.emptyTitle}</h2>
          <p>{tx.emptyDescription}</p>
        </div>
      ) : (
        /* HISTORIAL DE EJECUCIONES REGISTRADAS. */
        <div className="requirements-list">
          {executions.map((execution) => (
            <article
              className="project-card requirement-card"
              key={execution.id}
            >
              <div className="project-card-header">
                <div>
                  <span className="requirement-id">
                    {execution.code}
                  </span>

                  <h3>{getTestCaseName(execution.testCaseId)}</h3>
                </div>
              </div>

              {/* INFORMACIÓN DE LA EJECUCIÓN. */}
              <div className="requirement-details">
                <span>
                  <strong>{tx.project}:</strong>{' '}
                  {getProjectName(execution.projectId)}
                </span>

                <span>
                  <strong>{tx.date}:</strong>{' '}
                  {execution.executionDate}
                </span>

                <span>
                  <strong>{tx.result}:</strong>{' '}
                  {getResultLabel(execution.result)}
                </span>

                <span>
                  <strong>{tx.observations}:</strong>{' '}
                  {execution.observations || tx.noObservations}
                </span>
              </div>

              {/* ACCIONES DISPONIBLES. */}
              <div className="project-actions requirement-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleEdit(execution)}
                >
                  {tx.editButton}
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(execution.id)}
                >
                  {tx.delete}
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
export default Executions

