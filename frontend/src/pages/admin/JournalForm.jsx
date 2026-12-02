import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { journalApi } from "../../services/journalService.js";
import { categoryApi } from "../../services/categoryService.js";

import JournalMediaManager from "./JournalMediaManager.jsx";
import JournalPublishing from "./JournalPublishing.jsx";

import "./NewArticle.css";
import "./JournalForm.css";

const emptyContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

const generateSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const JournalForm = ({ mode }) => {
  const isEditing = mode === "edit";

  const { id } = useParams();
  const navigate = useNavigate();

  const [journal, setJournal] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    seoTitle: "",
    seoDescription: "",
    writingType: "REFLECTION",
  });

  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: emptyContent,
  });

  // Load available Journal categories.
  useEffect(() => {
    let isActive = true;

    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getAll("JOURNAL");

        if (isActive) {
          setCategories(data.categories || []);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load categories.");
        }
      } finally {
        if (isActive) {
          setIsLoadingCategories(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isActive = false;
    };
  }, []);

  // Load existing Journal entry when editing.
  useEffect(() => {
    if (!isEditing) return;

    let isActive = true;

    const fetchJournal = async () => {
      try {
        setError("");

        const data = await journalApi.getById(id);
        const entry = data.journal;

        if (!isActive) return;

        setJournal(entry);

        setFormData({
          title: entry.title || "",
          slug: entry.slug || "",
          excerpt: entry.excerpt || "",
          seoTitle: entry.seoTitle || "",
          seoDescription: entry.seoDescription || "",
          writingType: entry.writingType,
        });

        setSelectedCategoryIds(
          entry.categories?.map((item) => item.category.id) || [],
        );
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load journal entry.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchJournal();

    return () => {
      isActive = false;
    };
  }, [id, isEditing]);

  // Populate editor after the existing entry has loaded.
  useEffect(() => {
    if (editor && journal?.content) {
      editor.commands.setContent(journal.content);
    }
  }, [editor, journal]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "title" && !previous.slug
        ? { slug: generateSlug(value) }
        : {}),
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategoryIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((item) => item !== categoryId)
        : [...previous, categoryId],
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!editor) return;

    if (!formData.slug.trim()) {
      setError("Please provide a URL slug.");
      return;
    }

    const content = editor.getJSON();

    if (!editor.getText().trim()) {
      setError("Journal content cannot be empty.");
      return;
    }

    const journalData = {
      ...formData,
      title: formData.title.trim() || null,
      slug: generateSlug(formData.slug),
      content,
      categoryIds: selectedCategoryIds,
    };

    try {
      setError("");
      setIsSubmitting(true);

      if (isEditing) {
        await journalApi.update(id, journalData);
      } else {
        await journalApi.create({
          ...journalData,
          status: "DRAFT",
        });
      }

      navigate("/admin/journal");
    } catch (error) {
      setError(
        error.message ||
          `Failed to ${isEditing ? "update" : "create"} journal entry.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p>Loading journal entry...</p>;
  }

  if (isEditing && !journal) {
    return (
      <div className="admin-new-article">
        <p className="admin-new-article__error">
          {error || "Journal entry not found."}
        </p>

        <button type="button" onClick={() => navigate("/admin/journal")}>
          Back to Journal
        </button>
      </div>
    );
  }

  if (!editor) {
    return <p>Loading editor...</p>;
  }

  return (
    <div className="admin-new-article admin-journal-form">
      <header className="admin-new-article__heading">
        <div>
          <span>CONTENT MANAGEMENT / JOURNAL</span>

          <h2>{isEditing ? "Edit journal entry" : "Write a new entry"}</h2>

          <p>
            Write freely. Your journal is a space for poetry, reflection, and
            essays.
          </p>
        </div>

        <button type="button" onClick={() => navigate("/admin/journal")}>
          Back to Journal
        </button>
      </header>

      <form className="admin-new-article__form" onSubmit={handleSubmit}>
        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Basic information</h3>
            <p>Give your writing an identity.</p>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-writing-type">Writing type</label>

            <select
              id="journal-writing-type"
              name="writingType"
              value={formData.writingType}
              onChange={handleChange}
              required
            >
              <option value="POETRY">Poetry</option>
              <option value="REFLECTION">Reflection</option>
              <option value="ESSAY">Essay</option>
            </select>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-title">
              Title <span className="journal-optional">(optional)</span>
            </label>

            <input
              id="journal-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Give your writing a title..."
            />
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-slug">URL slug</label>

            <input
              id="journal-slug"
              name="slug"
              type="text"
              value={formData.slug}
              onChange={handleChange}
              placeholder="my-journal-entry"
              required
            />

            <small>
              Your journal URL: /journal/{formData.slug || "entry-slug"}
            </small>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-excerpt">Excerpt</label>

            <textarea
              id="journal-excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="A short introduction to this piece..."
              rows={4}
            />
          </div>
        </section>

        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Categories</h3>
            <p>Organise your writing into themes.</p>
          </div>

          {isLoadingCategories ? (
            <p>Loading categories...</p>
          ) : categories.length === 0 ? (
            <p>No Journal categories available yet.</p>
          ) : (
            <div className="admin-new-article__categories">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="admin-new-article__category"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(category.id)}
                    onChange={() => handleCategoryChange(category.id)}
                  />

                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          )}
        </section>

        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Your writing</h3>
            <p>Write and format your journal entry.</p>
          </div>

          <div className="admin-new-article__editor">
            <div className="admin-new-article__toolbar">
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={editor.isActive("bold") ? "is-active" : ""}
              >
                Bold
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={editor.isActive("italic") ? "is-active" : ""}
              >
                Italic
              </button>

              <button
                type="button"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
                className={
                  editor.isActive("heading", { level: 2 }) ? "is-active" : ""
                }
              >
                H2
              </button>

              <button
                type="button"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 3 }).run()
                }
                className={
                  editor.isActive("heading", { level: 3 }) ? "is-active" : ""
                }
              >
                H3
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={editor.isActive("bulletList") ? "is-active" : ""}
              >
                Bullets
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={editor.isActive("orderedList") ? "is-active" : ""}
              >
                Numbered
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={editor.isActive("blockquote") ? "is-active" : ""}
              >
                Quote
              </button>
            </div>

            <EditorContent
              editor={editor}
              className="admin-new-article__editor-content"
            />
          </div>
        </section>

        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Search engine information</h3>
            <p>Optional information for search engines.</p>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-seo-title">SEO title</label>

            <input
              id="journal-seo-title"
              name="seoTitle"
              value={formData.seoTitle}
              onChange={handleChange}
              placeholder="Search engine title"
            />
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="journal-seo-description">SEO description</label>

            <textarea
              id="journal-seo-description"
              name="seoDescription"
              value={formData.seoDescription}
              onChange={handleChange}
              rows={3}
              placeholder="A short description for search engines."
            />
          </div>
        </section>

        {isEditing && (
          <JournalPublishing journal={journal} onUpdated={setJournal} />
        )}

        {isEditing && <JournalMediaManager journalId={journal.id} />}

        {error && (
          <p className="admin-new-article__error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-new-article__actions">
          <button type="button" onClick={() => navigate("/admin/journal")}>
            Cancel
          </button>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Save as draft"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JournalForm;
