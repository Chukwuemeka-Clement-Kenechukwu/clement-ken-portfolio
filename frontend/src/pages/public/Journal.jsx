import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen } from "lucide-react";

import { publicJournalApi } from "../../services/publicJournalService.js";
import "./Journal.css";

const Journal = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const data = await publicJournalApi.getAll();
        setEntries(data.entries || []);
      } catch (err) {
        setError(err.message || "Unable to load journal entries.");
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, []);

  const getCover = (entry) => {
    const media = entry.media || [];

    const cover =
      media.find((item) => item.role === "COVER") ||
      media.find((item) => item.media?.type === "IMAGE");

    return cover?.media?.url || null;
  };

  const getExcerpt = (entry) => {
    if (entry.excerpt) return entry.excerpt;

    const text = [];

    const extractText = (node) => {
      if (!node) return;

      if (node.type === "text" && node.text) {
        text.push(node.text);
      }

      node.content?.forEach(extractText);
    };

    extractText(entry.content);

    const result = text.join(" ").trim();

    return result.length > 180 ? `${result.slice(0, 180)}...` : result;
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <main className="journal-page">
      <section className="journal-hero">
        <div className="journal-container">
          <span className="journal-eyebrow">THE JOURNAL</span>

          <h1>
            Thoughts, words
            <br />
            <span>& everything between.</span>
          </h1>

          <p>
            A collection of poetry, reflections, and ideas about life, society,
            growth, and the things that make us human.
          </p>
        </div>
      </section>

      <section className="journal-content">
        <div className="journal-container">
          <div className="journal-heading">
            <div>
              <span className="journal-section-label">THE COLLECTION</span>
              <h2>Written expressions</h2>
            </div>

            {!loading && (
              <span className="journal-count">
                {entries.length} {entries.length === 1 ? "entry" : "entries"}
              </span>
            )}
          </div>

          {loading && (
            <p className="journal-state">Loading journal entries...</p>
          )}

          {error && <p className="journal-state journal-error">{error}</p>}

          {!loading && !error && entries.length === 0 && (
            <div className="journal-empty">
              <BookOpen size={34} strokeWidth={1.3} />
              <h3>Nothing here just yet.</h3>
              <p>New thoughts and expressions will find their way here.</p>
            </div>
          )}

          {!loading && !error && entries.length > 0 && (
            <div className="journal-grid">
              {entries.map((entry) => {
                const cover = getCover(entry);

                return (
                  <article className="journal-card" key={entry.id}>
                    <Link
                      to={`/journal/${entry.slug}`}
                      className="journal-card-image"
                    >
                      {cover ? (
                        <img src={cover} alt={entry.title || "Journal entry"} />
                      ) : (
                        <div className="journal-card-placeholder">
                          <BookOpen size={36} strokeWidth={1.2} />
                        </div>
                      )}
                    </Link>

                    <div className="journal-card-body">
                      <div className="journal-card-meta">
                        <span>{entry.writingType}</span>
                        <time>{formatDate(entry.publishedAt)}</time>
                      </div>

                      <h3>
                        <Link to={`/journal/${entry.slug}`}>
                          {entry.title || "Untitled"}
                        </Link>
                      </h3>

                      <p>{getExcerpt(entry)}</p>

                      {entry.categories?.length > 0 && (
                        <div className="journal-card-categories">
                          {entry.categories.map(({ category }) => (
                            <span key={category.id}>{category.name}</span>
                          ))}
                        </div>
                      )}

                      <Link
                        to={`/journal/${entry.slug}`}
                        className="journal-read-link"
                      >
                        Read entry
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default Journal;
