import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { articleApi } from "../../services/articleService.js";
import "./Articles.css";

const Articles = () => {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingArticleId, setDeletingArticleId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [articleToDelete, setArticleToDelete] = useState(null);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const data = await articleApi.getAll();
        setArticles(data.articles);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleDelete = async () => {
    if (!articleToDelete) return;

    const articleId = articleToDelete.id;

    setActionError("");
    setDeletingArticleId(articleId);

    try {
      await articleApi.remove(articleId);

      setArticles((previousArticles) =>
        previousArticles.filter((article) => article.id !== articleId),
      );

      setArticleToDelete(null);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setDeletingArticleId(null);
    }
  };

  return (
    <div className="admin-articles">
      <section className="admin-articles__heading">
        <div>
          <span>CONTENT MANAGEMENT</span>
          <h2>Articles</h2>
          <p>
            Write technical articles, share knowledge and document what you
            learn.
          </p>
        </div>

        <button type="button" onClick={() => navigate("/admin/articles/new")}>
          + New Article
        </button>
      </section>

      <section className="admin-articles__content">
        <div className="admin-articles__content-heading">
          <div>
            <h3>Your articles</h3>
            <p>
              {articles.length} {articles.length === 1 ? "article" : "articles"}{" "}
              in your workspace
            </p>
          </div>
        </div>

        {isLoading && <p>Loading articles...</p>}

        {error && <p role="alert">{error}</p>}
        {actionError && <p role="alert">{actionError}</p>}

        {!isLoading && !error && articles.length === 0 && (
          <div className="admin-articles__empty">
            <h3>No articles yet</h3>
            <p>Your articles will appear here once you create them.</p>

            <button
              type="button"
              onClick={() => navigate("/admin/articles/new")}
            >
              Write your first article
            </button>
          </div>
        )}

        {!isLoading && !error && articles.length > 0 && (
          <div className="admin-articles__list">
            {articles.map((article) => (
              <article className="admin-articles__card" key={article.id}>
                <div className="admin-articles__card-top">
                  <div>
                    <h3>{article.title}</h3>

                    <span className="admin-articles__slug">
                      /{article.slug}
                    </span>
                  </div>

                  <span
                    className={`admin-articles__status admin-articles__status--${article.status.toLowerCase()}`}
                  >
                    {article.status}
                  </span>
                </div>

                {(article.subtitle || article.excerpt) && (
                  <p className="admin-articles__description">
                    {article.subtitle || article.excerpt}
                  </p>
                )}

                {article.categories?.length > 0 && (
                  <div className="admin-articles__categories">
                    {article.categories.map((item) => (
                      <span
                        className="admin-articles__category"
                        key={item.category.id}
                      >
                        {item.category.name}
                      </span>
                    ))}
                  </div>
                )}

                <div className="admin-articles__metadata">
                  <span>
                    {article.readingTimeMinutes
                      ? `${article.readingTimeMinutes} min read`
                      : "Reading time not set"}
                  </span>

                  {article.project && (
                    <span>Project: {article.project.title}</span>
                  )}
                </div>

                <div className="admin-articles__card-footer">
                  <span>Last updated: {formatDate(article.updatedAt)}</span>

                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/articles/${article.id}/edit`)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setArticleToDelete(article)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {articleToDelete && (
        <div
          className="admin-articles__modal-overlay"
          onClick={() => {
            if (!deletingArticleId) {
              setArticleToDelete(null);
              setActionError("");
            }
          }}
        >
          <div
            className="admin-articles__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-article-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-articles__modal-icon">!</div>

            <h3 id="delete-article-modal-title">Delete article?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{articleToDelete.title}</strong>? This action cannot be
              undone.
            </p>

            {actionError && (
              <p className="admin-articles__modal-error" role="alert">
                {actionError}
              </p>
            )}

            <div className="admin-articles__modal-actions">
              <button
                type="button"
                onClick={() => {
                  setArticleToDelete(null);
                  setActionError("");
                }}
                disabled={Boolean(deletingArticleId)}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={Boolean(deletingArticleId)}
              >
                {deletingArticleId ? "Deleting..." : "Delete article"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Articles;
