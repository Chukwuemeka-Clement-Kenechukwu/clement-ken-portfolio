import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

const emptyContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

const CaseStudySectionForm = ({
  initialValues,
  onSubmit,
  isSubmitting,
  onCancel,
  submitLabel = "Save section",
}) => {
  const [title, setTitle] = useState(initialValues?.title || "");
  const [error, setError] = useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialValues?.content || emptyContent,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Section title is required.");
      return;
    }

    if (!editor) return;

    const content = editor.getJSON();

    try {
      setError("");

      await onSubmit({
        title: title.trim(),
        content,
      });
    } catch (error) {
      setError(error.message || "Failed to save section.");
    }
  };

  if (!editor) {
    return <p>Loading editor...</p>;
  }

  return (
    <form className="admin-case-study-section-form" onSubmit={handleSubmit}>
      <div className="admin-case-study-section-form__field">
        <label htmlFor="case-study-section-title">Section title</label>

        <input
          id="case-study-section-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. The Problem We Wanted to Solve"
          required
        />
      </div>

      <div className="admin-case-study-section-form__field">
        <label>Section content</label>

        <div className="admin-case-study-editor">
          <div className="admin-case-study-editor__toolbar">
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
            className="admin-case-study-editor__content"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="admin-case-study-section-form__error">
          {error}
        </p>
      )}

      <div className="admin-case-study-section-form__actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>

        {onCancel && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default CaseStudySectionForm;
