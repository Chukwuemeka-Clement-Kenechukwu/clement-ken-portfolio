import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, BookOpen } from "lucide-react";

import { publicJournalApi } from "../../services/publicJournalService.js";
import ContentLikeButton from "../../components/public/ContentLikeButton.jsx";
import "./JournalEntry.css";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const renderMarks = (text, marks = []) => {
  return marks.reduce((content, mark, index) => {
    const key = `${mark.type}-${index}`;

    switch (mark.type) {
      case "bold":
        return <strong key={key}>{content}</strong>;
      case "italic":
        return <em key={key}>{content}</em>;
      case "underline":
        return <u key={key}>{content}</u>;
      case "strike":
        return <s key={key}>{content}</s>;
      case "code":
        return <code key={key}>{content}</code>;
      case "link":
        return (
          <a
            key={key}
            href={mark.attrs?.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {content}
          </a>
        );
      default:
        return content;
    }
  }, text);
};

const renderNode = (node, index = 0) => {
  if (!node) return null;

  const key = `${node.type}-${index}`;

  if (node.type === "text") {
    return renderMarks(node.text || "", node.marks);
  }

  const children = node.content?.map((child, childIndex) =>
    renderNode(child, childIndex),
  );

  switch (node.type) {
    case "doc":
      return <div key={key}>{children}</div>;

    case "paragraph":
      return <p key={key}>{children}</p>;

    case "heading": {
      const level = Math.min(Math.max(node.attrs?.level || 2, 1), 6);
      const Heading = `h${level}`;

      return <Heading key={key}>{children}</Heading>;
    }

    case "bulletList":
      return <ul key={key}>{children}</ul>;

    case "orderedList":
      return <ol key={key}>{children}</ol>;

    case "listItem":
      return <li key={key}>{children}</li>;

    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;

    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );

    case "hardBreak":
      return <br key={key} />;

    case "horizontalRule":
      return <hr key={key} />;

    case "image":
      return (
        <img key={key} src={node.attrs?.src} alt={node.attrs?.alt || ""} />
      );

    default:
      return children || null;
  }
};

const JournalEntry = () => {
  const { slug } = useParams();

  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLiking, setIsLiking] = useState(false);
  const [likeError, setLikeError] = useState("");

  useEffect(() => {
    const fetchEntry = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await publicJournalApi.getBySlug(slug);
        setEntry(data.entry);
      } catch (err) {
        setError(err.message || "Unable to load this journal entry.");
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [slug]);

  if (loading) {
    return (
      <main className="journal-entry-page">
        <p className="journal-entry-state">
          Loading your reading experience...
        </p>
      </main>
    );
  }

  if (error || !entry) {
    return (
      <main className="journal-entry-page">
        <div className="journal-entry-not-found">
          <BookOpen size={35} />
          <h1>Entry not found</h1>
          <p>{error || "This journal entry may no longer be available."}</p>
          <Link to="/journal">Return to Journal</Link>
        </div>
      </main>
    );
  }

  const cover =
    entry.media?.find((item) => item.role === "COVER") ||
    entry.media?.find((item) => item.media?.type === "IMAGE");

  const gallery = (entry.media || []).filter(
    (item) =>
      item.media?.type === "IMAGE" && item.media?.url !== cover?.media?.url,
  );

  const handleLike = async () => {
    if (isLiking || entry?.isLiked) return;

    try {
      setIsLiking(true);
      setLikeError("");

      const data = await publicJournalApi.like(slug);

      setEntry((previous) => ({
        ...previous,
        likeCount: data.likeCount,
        isLiked: data.isLiked,
      }));
    } catch (error) {
      setLikeError(error.message || "Unable to like this entry.");
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <main className="journal-entry-page">
      <article
        className={`journal-entry journal-entry-${entry.writingType?.toLowerCase()}`}
      >
        <div className="journal-entry-container">
          <Link to="/journal" className="journal-back-link">
            <ArrowLeft size={17} />
            Back to Journal
          </Link>

          <header className="journal-entry-header">
            <span className="journal-entry-type">{entry.writingType}</span>

            {entry.title && <h1>{entry.title}</h1>}

            <div className="journal-entry-meta">
              <span>
                <CalendarDays size={15} />
                {formatDate(entry.publishedAt)}
              </span>
            </div>

            {entry.categories?.length > 0 && (
              <div className="journal-entry-categories">
                {entry.categories.map(({ category }) => (
                  <span key={category.id}>{category.name}</span>
                ))}
              </div>
            )}
          </header>

          {cover?.media?.url && (
            <div className="journal-entry-cover">
              <img
                src={cover.media.url}
                alt={cover.media.altText || entry.title || "Journal cover"}
              />
              {cover.media.caption && <span>{cover.media.caption}</span>}
            </div>
          )}

          <div className="journal-entry-content">
            {renderNode(entry.content)}
          </div>

          {gallery.length > 0 && (
            <div className="journal-entry-gallery">
              {gallery.map((item) => (
                <figure key={item.media.id}>
                  <img src={item.media.url} alt={item.media.altText || ""} />
                  {item.media.caption && (
                    <figcaption>{item.media.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          <div className="journal-like-section">
            <p>Did these words resonate with you?</p>

            <ContentLikeButton
              count={entry.likeCount || 0}
              isLiked={entry.isLiked}
              isLiking={isLiking}
              onLike={handleLike}
            />

            {likeError && <small>{likeError}</small>}
          </div>

          <footer className="journal-entry-footer">
            <p>Thank you for spending a moment with these words.</p>
            <Link to="/journal">
              <ArrowLeft size={16} />
              Explore more writing
            </Link>
          </footer>
        </div>
      </article>
    </main>
  );
};

export default JournalEntry;
