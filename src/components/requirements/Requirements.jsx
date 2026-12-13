
/* =====================================================
   QA TESTER HUB
   COMPONENTE: GESTIÓN DE REQUISITOS
   ===================================================== */

// Importamos useState para administrar los estados del componente.
import { useState } from 'react'

// Importamos el contexto para acceder al idioma seleccionado.
import { useLanguage } from '../../i18n/LanguageContext'

// Componente encargado de administrar los requisitos de QA.
// Recibe los proyectos existentes y las funciones para gestionar requisitos.
function Requirements({
    projects,
    requirements,
    onCreateRequirement,
    onUpdateRequirement,
    onDeleteRequirement,
}) {
    // Obtenemos las traducciones según el idioma seleccionado.
    const { translations } = useLanguage()
    const t = translations.requirements

    // Estado para controlar la apertura del formulario.
    const [showForm, setShowForm] = useState(false)

    // Estado para identificar si estamos editando un requisito.
    const [editingId, setEditingId] = useState(null)

    // Estado para almacenar los datos del formulario.
    const [formData, setFormData] = useState({
        projectId: '',
        title: '',
        description: '',
        priority: 'medium',
        status: 'pending',
    })

    // Actualiza los campos del formulario.
    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }))
    }

    // Limpia el formulario y cierra su visualización.
    const resetForm = () => {
        setFormData({
            projectId: '',
            title: '',
            description: '',
            priority: 'medium',
            status: 'pending',
        })

        setEditingId(null)
        setShowForm(false)
    }

    // Prepara el formulario con los datos del requisito seleccionado.
    const handleEdit = (requirement) => {
        setFormData({
            projectId: requirement.projectId,
            title: requirement.title,
            description: requirement.description,
            priority: requirement.priority,
            status: requirement.status,
        })

        setEditingId(requirement.id)
        setShowForm(true)
    }

    // Guarda un requisito nuevo o actualiza uno existente.
    const handleSubmit = (event) => {
        event.preventDefault()

        // Evitamos guardar requisitos sin título o sin proyecto.
        if (!formData.title.trim() || !formData.projectId) {
            return
        }

        const requirementData = {
            ...formData,
            title: formData.title.trim(),
            description: formData.description.trim(),
        }

        if (editingId) {
            onUpdateRequirement(editingId, requirementData)
        } else {
            onCreateRequirement(requirementData)
        }

        resetForm()
    }

    // Busca el nombre del proyecto asociado al requisito.
    const getProjectName = (projectId) => {
        const project = projects.find(
            (item) => String(item.id) === String(projectId)
        )

        return project ? project.name : t.unknownProject
    }

    // Confirma antes de eliminar un requisito.
    const handleDelete = (requirementId) => {
        const confirmed = window.confirm(t.confirmDelete)

        if (confirmed) {
            onDeleteRequirement(requirementId)
        }
    }

    return (
        <section className="requirements-page">

            {/* Encabezado del módulo de requisitos */}
            <div className="page-heading requirements-heading">
                <div>
                    <h1>{t.title}</h1>
                    <p>{t.subtitle}</p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        setShowForm(!showForm)
                        setEditingId(null)
                        setFormData({
                            projectId: '',
                            title: '',
                            description: '',
                            priority: 'medium',
                            status: 'pending',
                        })
                    }}
                    disabled={projects.length === 0}
                >
                    {showForm ? t.cancel : t.addRequirement}
                </button>
            </div>

            {/* Mensaje cuando todavía no existen proyectos */}
            {projects.length === 0 && (
                <div className="empty-projects">
                    <h3>{t.noProjectsTitle}</h3>
                    <p>{t.noProjectsDescription}</p>
                </div>
            )}

            {/* Formulario para crear o editar requisitos */}
            {showForm && projects.length > 0 && (
                <form
                    className="project-form requirement-form"
                    onSubmit={handleSubmit}
                >

                    <h2>
                        {editingId ? t.editRequirement : t.newRequirement}
                    </h2>

                    <div className="form-group">
                        <label htmlFor="requirement-project">
                            {t.project}
                        </label>

                        <select
                            id="requirement-project"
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

                    <div className="form-group">
                        <label htmlFor="requirement-title">
                            {t.requirementTitle}
                        </label>

                        <input
                            id="requirement-title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder={t.titlePlaceholder}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="requirement-description">
                            {t.description}
                        </label>

                        <textarea
                            id="requirement-description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder={t.descriptionPlaceholder}
                            rows="4"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="requirement-priority">
                            {t.priority}
                        </label>

                        <select
                            id="requirement-priority"
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                        >
                            <option value="high">{t.high}</option>
                            <option value="medium">{t.medium}</option>
                            <option value="low">{t.low}</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="requirement-status">
                            {t.status}
                        </label>

                        <select
                            id="requirement-status"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                        >
                            <option value="pending">{t.pending}</option>
                            <option value="review">{t.review}</option>
                            <option value="approved">{t.approved}</option>
                        </select>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="primary-button">
                            {editingId ? t.saveChanges : t.saveRequirement}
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

            {/* Listado de requisitos registrados */}
            <div className="requirements-list">

                {requirements.length === 0 ? (
                    <div className="empty-projects">
                        <h3>{t.emptyTitle}</h3>
                        <p>{t.emptyDescription}</p>
                    </div>
                ) : (
                    requirements.map((requirement) => (
                        <article
                            className="project-card requirement-card"
                            key={requirement.id}
                        >

                            <div className="project-card-header">
                                <div>
                                    <span className="requirement-id">
                                        {requirement.code}
                                    </span>

                                    <h3>{requirement.title}</h3>
                                </div>
                            </div>

                            <p className="requirement-description">
                                {requirement.description || t.noDescription}
                            </p>

                            {/* Información del requisito organizada verticalmente */}
                            <div className="requirement-details">

                                <span>
                                    <strong>{t.project}:</strong>{' '}
                                    {getProjectName(requirement.projectId)}
                                </span>

                                <span>
                                    <strong>{t.priority}:</strong>{' '}
                                    {t[requirement.priority]}
                                </span>

                                <span>
                                    <strong>{t.status}:</strong>{' '}
                                    {t[requirement.status]}
                                </span>

                            </div>

                            {/* Acciones separadas de la información */}
                            <div className="project-actions requirement-actions">
                                <button
                                    className="secondary-button"
                                    onClick={() => handleEdit(requirement)}
                                >
                                    {t.edit}
                                </button>

                                <button
                                    className="delete-button"
                                    onClick={() => handleDelete(requirement.id)}
                                >
                                    {t.delete}
                                </button>
                            </div>

                        </article>
                    ))
                )}

            </div>

        </section>
    )
}

export default Requirements

