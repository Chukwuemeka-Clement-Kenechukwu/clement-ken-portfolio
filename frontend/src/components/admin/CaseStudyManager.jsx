import { useEffect, useState } from "react";
import { caseStudyApi } from "../../services/caseStudyService.js";
import CaseStudySectionForm from "./CaseStudySectionForm.jsx";
import CaseStudySectionMediaManager from "./CaseStudySectionMediaManager.jsx";
import "./CaseStudyManager.css";

const CaseStudyManager = ({ projectId }) => {
  const [caseStudy, setCaseStudy] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reorderingSectionId, setReorderingSectionId] = useState(null);
  const [error, setError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);

  // Load the project's case study when the component mounts
  // or when the project ID changes.
  useEffect(() => {
    const loadCaseStudy = async () => {
      try {
        setError("");

        const response = await caseStudyApi.getByProject(projectId);

        setCaseStudy(response.caseStudy);
      } catch (error) {
        setError(error.message || "Failed to load case study.");
      } finally {
        setIsLoading(false);
      }
    };

    loadCaseStudy();
  }, [projectId]);

  // Refresh the project's case study after an operation.
  const fetchCaseStudy = async () => {
    try {
      setError("");

      const response = await caseStudyApi.getByProject(projectId);

      setCaseStudy(response.caseStudy);
    } catch (error) {
      setError(error.message || "Failed to load case study.");
    }
  };

  // Create a case study when one does not exist.
  const handleCreateCaseStudy = async () => {
    try {
      setIsCreating(true);
      setError("");

      const response = await caseStudyApi.create(projectId);

      setCaseStudy(response.caseStudy);
    } catch (error) {
      setError(error.message || "Failed to create case study.");
    } finally {
      setIsCreating(false);
    }
  };

  // Open the form for creating a new section.
  const handleAddSection = () => {
    setEditingSection(null);
    setIsFormOpen(true);
  };

  // Open the form for editing an existing section.
  const handleEditSection = (section) => {
    setEditingSection(section);
    setIsFormOpen(true);
  };

  // Close the section form.
  const handleCancelForm = () => {
    setEditingSection(null);
    setIsFormOpen(false);
  };

  // Create or update a section.
  const handleSubmitSection = async (sectionData) => {
    try {
      setIsSubmitting(true);
      setError("");

      if (editingSection) {
        await caseStudyApi.updateSection(editingSection.id, sectionData);
      } else {
        await caseStudyApi.createSection(caseStudy.id, sectionData);
      }

      await fetchCaseStudy();

      setEditingSection(null);
      setIsFormOpen(false);
    } catch (error) {
      setError(error.message || "Failed to save section.");
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete a section.
  const handleDeleteSection = async (sectionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this section?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await caseStudyApi.removeSection(sectionId);

      await fetchCaseStudy();
    } catch (error) {
      setError(error.message || "Failed to delete section.");
    }
  };

  // Move a section up or down.
  const handleReorderSection = async (sectionId, direction) => {
    try {
      setReorderingSectionId(sectionId);
      setError("");

      await caseStudyApi.reorderSection(sectionId, direction);

      // Reload sections in their new order.
      await fetchCaseStudy();
    } catch (error) {
      setError(error.message || "Failed to reorder section.");
    } finally {
      setReorderingSectionId(null);
    }
  };

  if (isLoading) {
    return <p>Loading case study...</p>;
  }

  return (
    <div className="admin-case-study">
      {error && (
        <p role="alert" className="admin-case-study__error">
          {error}
        </p>
      )}

      {!caseStudy ? (
        <div className="admin-case-study__empty">
          <p>This project does not have a case study yet.</p>

          <button
            type="button"
            onClick={handleCreateCaseStudy}
            disabled={isCreating}
          >
            {isCreating ? "Creating..." : "Create Case Study"}
          </button>
        </div>
      ) : (
        <div className="admin-case-study__content">
          <div className="admin-case-study__header">
            <h4>Sections ({caseStudy.sections.length})</h4>

            {!isFormOpen && (
              <button type="button" onClick={handleAddSection}>
                Add section
              </button>
            )}
          </div>

          {isFormOpen && (
            <CaseStudySectionForm
              key={editingSection?.id || "new-section"}
              initialValues={editingSection}
              onSubmit={handleSubmitSection}
              isSubmitting={isSubmitting}
              onCancel={handleCancelForm}
              submitLabel={editingSection ? "Save changes" : "Add section"}
            />
          )}

          {caseStudy.sections.length === 0 ? (
            <p className="admin-case-study__empty-message">
              No sections have been added yet.
            </p>
          ) : (
            <div className="admin-case-study__sections">
              {caseStudy.sections.map((section, index) => (
                <article key={section.id} className="admin-case-study__section">
                  <div className="admin-case-study__section-info">
                    <span>
                      SECTION {String(section.position + 1).padStart(2, "0")}
                    </span>

                    <h5>{section.title}</h5>
                  </div>

                  <div className="admin-case-study__section-actions">
                    <button
                      type="button"
                      onClick={() => handleReorderSection(section.id, "UP")}
                      disabled={index === 0 || reorderingSectionId !== null}
                      aria-label={`Move ${section.title} up`}
                    >
                      ↑ Move up
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReorderSection(section.id, "DOWN")}
                      disabled={
                        index === caseStudy.sections.length - 1 ||
                        reorderingSectionId !== null
                      }
                      aria-label={`Move ${section.title} down`}
                    >
                      ↓ Move down
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditSection(section)}
                      disabled={reorderingSectionId !== null}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSection(section.id)}
                      disabled={reorderingSectionId !== null}
                    >
                      Delete
                    </button>
                  </div>

                  <CaseStudySectionMediaManager sectionId={section.id} />
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CaseStudyManager;
