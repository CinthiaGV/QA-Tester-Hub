
/* =====================================================
   QA TESTER HUB
   COMPONENTE: GESTIÓN DE PROYECTOS
   ===================================================== */

// Importamos useState para administrar los estados del componente.
import { useState } from 'react'

// Importamos el contexto para acceder al idioma seleccionado.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente encargado de administrar los proyectos de QA.
// Recibe la lista de proyectos y las funciones para crear,
// eliminar y actualizar proyectos desde el componente principal.
function Projects({
  projects,
  onCreateProject,
  onDeleteProject,
  onUpdateProject,
}) {

  // Obtenemos las traducciones del idioma seleccionado.
  const { translations } = useLanguage()

  // Guardamos las traducciones de la sección de proyectos.
  const t = translations.projects

  // Controla si el formulario para crear un proyecto está visible.
  const [showForm, setShowForm] = useState(false)

  // Guarda temporalmente el nombre y la descripción del nuevo proyecto.
  const [projectName, setProjectName] = useState('')
  const [projectDescription, setProjectDescription] = useState('')

  // Guarda el identificador del proyecto que se está editando.
  const [editingProjectId, setEditingProjectId] = useState(null)

  // Guarda temporalmente los datos del proyecto durante su edición.
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')

  // Procesa el formulario de creación de proyectos.
  function handleCreateProject(event) {
    event.preventDefault()

    // Evitamos crear proyectos sin nombre.
    if (!projectName.trim()) {
      return
    }

    // Enviamos los datos al componente principal para guardarlos.
    onCreateProject({
      name: projectName.trim(),
      description: projectDescription.trim(),
    })

    // Limpiamos los campos después de crear el proyecto.
    setProjectName('')
    setProjectDescription('')
    setShowForm(false)
  }

  // Activa el modo de edición y carga los datos actuales.
  function handleStartEdit(project) {
    setEditingProjectId(project.id)
    setEditName(project.name)
    setEditDescription(project.description || '')
  }

  // Guarda los cambios realizados en un proyecto.
  function handleSaveEdit(event, projectId) {
    event.preventDefault()

    // El nombre del proyecto es obligatorio.
    if (!editName.trim()) {
      return
    }

    // Enviamos los nuevos datos al componente principal.
    onUpdateProject(projectId, {
      name: editName.trim(),
      description: editDescription.trim(),
    })

    // Salimos del modo de edición.
    handleCancelEdit()
  }

  // Cancela la edición sin modificar los datos originales.
  function handleCancelEdit() {
    setEditingProjectId(null)
    setEditName('')
    setEditDescription('')
  }

  // Solicita confirmación antes de eliminar un proyecto.
  function handleDeleteProject(projectId) {
    const confirmed = window.confirm(t.confirmDelete)

    // Si el usuario confirma, solicitamos la eliminación.
    if (confirmed) {
      onDeleteProject(projectId)
    }
  }

  return (
    <section className="projects-page">

      {/* Encabezado del módulo de proyectos. */}
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            {translations.navigation.qaManagement}
          </p>

          <h1>{t.title}</h1>

          <p>{t.description}</p>
        </div>

        {/* Botón para mostrar u ocultar el formulario de creación. */}
        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? t.cancel : `+ ${t.newProject}`}
        </button>
      </div>

      {/* Formulario para crear un proyecto. */}
      {showForm && (
        <form
          className="project-form"
          onSubmit={handleCreateProject}
        >
          <h2>{t.createProject}</h2>

          <div className="form-group">
            <label htmlFor="projectName">
              {t.projectName} *
            </label>

            <input
              id="projectName"
              type="text"
              placeholder={t.namePlaceholder}
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="projectDescription">
              {t.projectDescription} ({t.optional})
            </label>

            <textarea
              id="projectDescription"
              placeholder={t.descriptionPlaceholder}
              value={projectDescription}
              onChange={(event) =>
                setProjectDescription(event.target.value)
              }
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                // Cerramos el formulario y limpiamos los campos.
                setShowForm(false)
                setProjectName('')
                setProjectDescription('')
              }}
            >
              {t.cancel}
            </button>

            <button type="submit" className="primary-button">
              {t.createProject}
            </button>
          </div>
        </form>
      )}

      {/* Lista de proyectos registrados. */}
      <div className="project-list">

        {projects.length === 0 ? (

          // Estado vacío cuando todavía no hay proyectos.
          <div className="empty-projects">
            <div className="empty-projects-icon">▣</div>

            <h2>{t.emptyTitle}</h2>

            <p>{t.emptyDescription}</p>

            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              {t.createFirstProject}
            </button>
          </div>

        ) : (

          // Generamos una tarjeta por cada proyecto registrado.
          projects.map((project) => (

            <article className="project-card" key={project.id}>

              {editingProjectId === project.id ? (

                // Formulario de edición del proyecto seleccionado.
                <form
                  className="project-edit-form"
                  onSubmit={(event) =>
                    handleSaveEdit(event, project.id)
                  }
                >
                  <div className="form-group">
                    <label htmlFor={`edit-name-${project.id}`}>
                      {t.projectName} *
                    </label>

                    <input
                      id={`edit-name-${project.id}`}
                      type="text"
                      value={editName}
                      onChange={(event) =>
                        setEditName(event.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor={`edit-description-${project.id}`}>
                      {t.projectDescription}
                    </label>

                    <textarea
                      id={`edit-description-${project.id}`}
                      value={editDescription}
                      onChange={(event) =>
                        setEditDescription(event.target.value)
                      }
                      rows="3"
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={handleCancelEdit}
                    >
                      {t.cancel}
                    </button>

                    <button
                      type="submit"
                      className="primary-button"
                    >
                      {t.saveChanges}
                    </button>
                  </div>
                </form>

              ) : (

                // Información y acciones de cada proyecto.
                <>
                  <div className="project-card-header">
                    <div className="project-symbol">▣</div>

                    <span className="project-status">
                      {t.inPreparation}
                    </span>
                  </div>

                  <h2>{project.name}</h2>

                  <p className="project-description">
                    {project.description || t.noDescription}
                  </p>

                  <div className="project-card-footer">
                    <span>
                      {t.createdAt}: {project.createdAt || t.dateUnavailable}
                    </span>

                    <div className="project-actions">
                      <button
                        className="secondary-button"
                        onClick={() => handleStartEdit(project)}
                      >
                        {t.edit}
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDeleteProject(project.id)}
                      >
                        {t.delete}
                      </button>
                    </div>
                  </div>
                </>
              )}

            </article>
          ))
        )}

      </div>
    </section>
  )
}

// Exportamos el componente para utilizarlo desde App.jsx.
export default Projects

