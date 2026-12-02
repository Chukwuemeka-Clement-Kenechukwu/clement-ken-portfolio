import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { journalApi } from "../../services/journalService.js";
import "./Journals.css";

const Journals = () => {
  const navigate = useNavigate();

  const [journals, setJournals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadJournals = async () => {
      try {
        const data = await journalApi.getAll();

        if (!isActive) return;

        setJournals(data.journals || []);
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load journal entries.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadJournals();

    return () => {
      isActive = false;
    };
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this journal entry?",
    );

    if (!confirmed) return;

    try {
      await journalApi.remove(id);

      setJournals((previous) =>
        previous.filter((journal) => journal.id !== id),
      );
    } catch (error) {
      setError(error.message || "Failed to delete journal entry.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-journals">
      <header className="admin-journals__header">
        <div>
          <span>CONTENT MANAGEMENT / JOURNAL</span>
          <h2>Journal</h2>
          <p>Your personal space for poetry, reflections, and essays.</p>
        </div>

        <button type="button" onClick={() => navigate("/admin/journal/new")}>
          <Plus size={18} />
          New entry
        </button>
      </header>

      <div className="admin-journals__summary">
        <div>
          <span>Total entries</span>
          <strong>{journals.length}</strong>
        </div>

        <div>
          <span>Published</span>
          <strong>
            {journals.filter((item) => item.status === "PUBLISHED").length}
          </strong>
        </div>

        <div>
          <span>Drafts</span>
          <strong>
            {journals.filter((item) => item.status === "DRAFT").length}
          </strong>
        </div>
      </div>

      {error && (
        <p className="admin-journals__error" role="alert">
          {error}
        </p>
      )}

      {isLoading ? (
        <p>Loading journal entries...</p>
      ) : journals.length === 0 ? (
        <div className="admin-journals__empty">
          <BookOpen size={32} />

          <h3>Your journal is waiting.</h3>

          <p>Start with a poem, a reflection, or an essay.</p>

          <button type="button" onClick={() => navigate("/admin/journal/new")}>
            Write your first entry
          </button>
        </div>
      ) : (
        <div className="admin-journals__list">
          {journals.map((journal) => (
            <article className="admin-journals__card" key={journal.id}>
              <div className="admin-journals__card-main">
                <div className="admin-journals__card-meta">
                  <span className="admin-journals__type">
                    {journal.writingType}
                  </span>

                  <span
                    className={`admin-journals__status admin-journals__status--${journal.status.toLowerCase()}`}
                  >
                    {journal.status}
                  </span>
                </div>

                <h3>{journal.title || "Untitled entry"}</h3>

                <p>{journal.excerpt || "No excerpt added yet."}</p>

                <div className="admin-journals__card-footer">
                  <span>Updated {formatDate(journal.updatedAt)}</span>

                  <div className="admin-journals__categories">
                    {journal.categories?.map((item) => (
                      <span key={item.category.id}>{item.category.name}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="admin-journals__actions">
                <button
                  type="button"
                  aria-label="Edit journal entry"
                  onClick={() => navigate(`/admin/journal/${journal.id}/edit`)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  type="button"
                  aria-label="Delete journal entry"
                  onClick={() => handleDelete(journal.id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Journals;
