import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Globe,
  UserRound,
  Mail,
  Search,
  House,
  BookOpen,
  Save,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ImagePlus,
  X,
} from "lucide-react";

import { settingsApi } from "../../services/settingsService.js";
import { mediaApi } from "../../services/mediaService.js";
import "./Settings.css";

const settingsSections = [
  {
    id: "general",
    label: "General",
    description: "Basic information about your website.",
    icon: Globe,
  },
  {
    id: "profile",
    label: "Profile",
    description: "Your professional identity and availability.",
    icon: UserRound,
  },
  {
    id: "contact",
    label: "Contact & Socials",
    description: "How visitors can reach and connect with you.",
    icon: Mail,
  },
  {
    id: "seo",
    label: "SEO",
    description: "Default search engine and sharing information.",
    icon: Search,
  },
  {
    id: "homepage",
    label: "Homepage",
    description: "Control the content displayed on your homepage.",
    icon: House,
  },
  {
    id: "about",
    label: "About",
    description: "Manage your story, philosophy and professional focus.",
    icon: BookOpen,
  },
];

const defaultSettings = {
  general: {
    siteTitle: "",
    developerName: "",
    professionalTitle: "",
    siteDescription: "",
    websiteUrl: "",
  },

  profile: {
    profileImageUrl: "",
    profileImageMediaId: "",
    profileImageAltText: "Profile photograph",
    professionalStatus: "OPEN_TO_OPPORTUNITIES",
    availabilityStatus: "AVAILABLE",
    availabilityMessage: "",
  },

  contact: {
    contactEmail: "",
    phoneNumber: "",
    whatsappNumber: "",
    githubUrl: "",
    linkedinUrl: "",
    xUrl: "",
    otherUrl: "",
  },

  seo: {
    defaultTitle: "",
    metaDescription: "",
    socialImageUrl: "",
  },

  homepage: {
    introHeading: "",
    introText: "",
    showFeaturedProjects: true,
    showLatestJournal: true,
    showTechnicalArticles: true,
  },

  about: {
    introduction: "",
    personalStory: "",
    developmentPhilosophy: "",
    technicalSkills: "",
    currentFocus: "",
  },
};

const Settings = () => {
  const [activeSection, setActiveSection] = useState("general");
  const [settings, setSettings] = useState(defaultSettings);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState(null);

  // MEDIA LIBRARY STATE
  const [mediaItems, setMediaItems] = useState([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [hasLoadedMedia, setHasLoadedMedia] = useState(false);

  // LOAD SETTINGS
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await settingsApi.getAll();

        const savedSettings = { ...defaultSettings };

        response.settings?.forEach((setting) => {
          if (
            Object.prototype.hasOwnProperty.call(savedSettings, setting.key)
          ) {
            savedSettings[setting.key] = {
              ...savedSettings[setting.key],
              ...setting.value,
            };
          }
        });

        setSettings(savedSettings);
      } catch (error) {
        setMessage({
          type: "error",
          text: error.message || "Unable to load settings.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // LOAD MEDIA LIBRARY WHEN PROFILE SECTION IS OPENED
  useEffect(() => {
    if (activeSection !== "profile" || hasLoadedMedia) return;

    const loadMedia = async () => {
      setIsLoadingMedia(true);
      setMediaError("");

      try {
        const response = await mediaApi.getAll();

        setMediaItems(response.media || []);
        setHasLoadedMedia(true);
      } catch (error) {
        setMediaError(error.message || "Unable to load Media Library.");
      } finally {
        setIsLoadingMedia(false);
      }
    };

    loadMedia();
  }, [activeSection, hasLoadedMedia]);

  // UPDATE A FIELD
  const handleChange = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [activeSection]: {
        ...previous[activeSection],
        [field]: value,
      },
    }));
  };

  // SELECT PROFILE IMAGE FROM MEDIA LIBRARY
  const handleSelectProfileImage = (media) => {
    setSettings((previous) => ({
      ...previous,
      profile: {
        ...previous.profile,
        profileImageUrl: media.url,
        profileImageMediaId: media.id,
        profileImageAltText: media.altText || "Profile photograph",
      },
    }));

    setIsMediaPickerOpen(false);
    setMessage(null);
  };

  // REMOVE PROFILE IMAGE
  const handleRemoveProfileImage = () => {
    setSettings((previous) => ({
      ...previous,
      profile: {
        ...previous.profile,
        profileImageUrl: "",
        profileImageMediaId: "",
        profileImageAltText: "Profile photograph",
      },
    }));

    setMessage(null);
  };

  // RETRY LOADING MEDIA
  const handleRetryMedia = () => {
    setHasLoadedMedia(false);
  };

  // SAVE CURRENT SETTINGS GROUP
  const handleSave = async (event) => {
    event.preventDefault();

    setIsSaving(true);
    setMessage(null);

    try {
      await settingsApi.update(activeSection, settings[activeSection]);

      setMessage({
        type: "success",
        text: `${
          settingsSections.find((section) => section.id === activeSection).label
        } settings saved successfully.`,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to save settings.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = ({ label, name, placeholder, type = "text", hint }) => (
    <div className="settings-field" key={name}>
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        type={type}
        value={settings[activeSection][name] ?? ""}
        placeholder={placeholder || ""}
        onChange={(event) => handleChange(name, event.target.value)}
      />

      {hint && <small>{hint}</small>}
    </div>
  );

  const renderTextarea = ({ label, name, placeholder, hint, rows = 4 }) => (
    <div className="settings-field" key={name}>
      <label htmlFor={name}>{label}</label>

      <textarea
        id={name}
        rows={rows}
        value={settings[activeSection][name] ?? ""}
        placeholder={placeholder || ""}
        onChange={(event) => handleChange(name, event.target.value)}
      />

      {hint && <small>{hint}</small>}
    </div>
  );

  const renderSelect = ({ label, name, options, hint }) => (
    <div className="settings-field" key={name}>
      <label htmlFor={name}>{label}</label>

      <select
        id={name}
        value={settings[activeSection][name] ?? ""}
        onChange={(event) => handleChange(name, event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hint && <small>{hint}</small>}
    </div>
  );

  const renderToggle = ({ label, name, description }) => (
    <div className="settings-toggle" key={name}>
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>

      <label className="settings-switch">
        <input
          type="checkbox"
          checked={Boolean(settings[activeSection][name])}
          onChange={(event) => handleChange(name, event.target.checked)}
        />
        <span className="settings-switch__slider"></span>
      </label>
    </div>
  );

  // PROFILE IMAGE SECTION
  const renderProfileImage = () => {
    const profile = settings.profile;

    const imageItems = mediaItems.filter(
      (item) => item.type === "IMAGE" && item.url,
    );

    return (
      <>
        <div className="settings-field">
          <label>Profile picture</label>

          <div className="settings-profile-image">
            {profile.profileImageUrl ? (
              <img
                src={profile.profileImageUrl}
                alt={profile.profileImageAltText || "Profile photograph"}
                className="settings-profile-image__preview"
              />
            ) : (
              <div className="settings-profile-image__placeholder">
                <UserRound size={30} />
                <span>No profile picture selected</span>
              </div>
            )}

            <div className="settings-profile-image__actions">
              <button
                type="button"
                className="settings-image-button"
                onClick={() => {
                  setIsMediaPickerOpen((previous) => !previous);
                  setMessage(null);
                }}
              >
                <ImagePlus size={16} />
                {profile.profileImageUrl
                  ? "Change picture"
                  : "Choose from Media Library"}
              </button>

              {profile.profileImageUrl && (
                <button
                  type="button"
                  className="settings-image-remove"
                  onClick={handleRemoveProfileImage}
                >
                  <X size={15} />
                  Remove picture
                </button>
              )}
            </div>
          </div>

          <small>
            Select a picture you've already uploaded to your Media Library.
          </small>
        </div>

        {isMediaPickerOpen && (
          <div className="settings-media-picker">
            <div className="settings-media-picker__header">
              <div>
                <h4>Select a profile picture</h4>
                <p>Choose an image from your existing Media Library.</p>
              </div>

              <button
                type="button"
                aria-label="Close Media Library"
                onClick={() => setIsMediaPickerOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            {isLoadingMedia ? (
              <div className="settings-media-message">
                <LoaderCircle size={17} className="settings-spinner" /> Loading
                images...
              </div>
            ) : mediaError ? (
              <div className="settings-media-message settings-media-error">
                <p>{mediaError}</p>

                <button type="button" onClick={handleRetryMedia}>
                  Try again
                </button>
              </div>
            ) : imageItems.length === 0 ? (
              <div className="settings-media-message">
                No images found in your Media Library. Upload an image first.
              </div>
            ) : (
              <div className="settings-media-grid">
                {imageItems.map((media) => {
                  const isSelected =
                    profile.profileImageMediaId === media.id ||
                    (!profile.profileImageMediaId &&
                      profile.profileImageUrl === media.url);

                  return (
                    <button
                      key={media.id}
                      type="button"
                      className={`settings-media-item ${
                        isSelected ? "settings-media-item--selected" : ""
                      }`}
                      onClick={() => handleSelectProfileImage(media)}
                      title={
                        media.originalName || media.altText || "Select image"
                      }
                    >
                      <img
                        src={media.url}
                        alt={media.altText || "Media library image"}
                      />

                      <span>
                        {media.originalName || media.altText || "Image"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </>
    );
  };

  const renderSectionFields = () => {
    switch (activeSection) {
      case "general":
        return (
          <>
            <div className="settings-form-grid">
              {renderInput({
                label: "Website title",
                name: "siteTitle",
                placeholder: "My Portfolio",
              })}

              {renderInput({
                label: "Developer name",
                name: "developerName",
                placeholder: "Your name",
              })}

              {renderInput({
                label: "Professional title",
                name: "professionalTitle",
                placeholder: "Full-Stack Developer",
              })}

              {renderInput({
                label: "Website URL",
                name: "websiteUrl",
                placeholder: "https://example.com",
                type: "url",
              })}
            </div>

            {renderTextarea({
              label: "Website description",
              name: "siteDescription",
              placeholder: "A short description of your portfolio...",
              hint: "A brief introduction to your website.",
            })}
          </>
        );

      case "profile":
        return (
          <>
            {renderProfileImage()}

            <div className="settings-form-grid">
              {renderSelect({
                label: "Professional status",
                name: "professionalStatus",
                options: [
                  {
                    value: "OPEN_TO_OPPORTUNITIES",
                    label: "Open to opportunities",
                  },
                  {
                    value: "WORKING",
                    label: "Currently working",
                  },
                  {
                    value: "FREELANCING",
                    label: "Freelancing",
                  },
                  {
                    value: "NOT_AVAILABLE",
                    label: "Not available",
                  },
                ],
              })}

              {renderSelect({
                label: "Availability",
                name: "availabilityStatus",
                options: [
                  { value: "AVAILABLE", label: "Available" },
                  { value: "LIMITED", label: "Limited availability" },
                  { value: "UNAVAILABLE", label: "Unavailable" },
                ],
              })}
            </div>

            {renderTextarea({
              label: "Availability message",
              name: "availabilityMessage",
              placeholder:
                "Currently open to full-stack development opportunities...",
            })}
          </>
        );

      case "contact":
        return (
          <>
            <div className="settings-divider">
              <span>Direct contact</span>
            </div>

            {renderInput({
              label: "Contact email",
              name: "contactEmail",
              placeholder: "hello@example.com",
              type: "email",
            })}

            <div className="settings-form-grid">
              {renderInput({
                label: "Phone number",
                name: "phoneNumber",
                placeholder: "+2348012345678",
                type: "tel",
                hint: "Include your country code.",
              })}

              {renderInput({
                label: "WhatsApp number",
                name: "whatsappNumber",
                placeholder: "2348012345678",
                type: "tel",
                hint: "Use international format without +, spaces or dashes.",
              })}
            </div>

            <div className="settings-divider">
              <span>Professional profiles</span>
            </div>

            {renderInput({
              label: "GitHub",
              name: "githubUrl",
              placeholder: "https://github.com/username",
              type: "url",
            })}

            {renderInput({
              label: "LinkedIn",
              name: "linkedinUrl",
              placeholder: "https://linkedin.com/in/username",
              type: "url",
            })}

            {renderInput({
              label: "X / Twitter",
              name: "xUrl",
              placeholder: "https://x.com/username",
              type: "url",
            })}

            {renderInput({
              label: "Other website",
              name: "otherUrl",
              placeholder: "https://...",
              type: "url",
            })}
          </>
        );

      case "seo":
        return (
          <>
            {renderInput({
              label: "Default page title",
              name: "defaultTitle",
              placeholder: "Your Name | Full-Stack Developer",
            })}

            {renderTextarea({
              label: "Default meta description",
              name: "metaDescription",
              placeholder: "Describe your portfolio for search engines...",
              hint: "Aim for approximately 150–160 characters.",
              rows: 3,
            })}

            {renderInput({
              label: "Social sharing image URL",
              name: "socialImageUrl",
              placeholder: "https://...",
              type: "url",
              hint: "The default image displayed when your website is shared.",
            })}
          </>
        );

      case "homepage":
        return (
          <>
            {renderInput({
              label: "Introduction heading",
              name: "introHeading",
              placeholder: "Building useful digital experiences.",
            })}

            {renderTextarea({
              label: "Introduction text",
              name: "introText",
              placeholder:
                "A short introduction visitors see on your homepage...",
            })}

            <div className="settings-divider">
              <span>Homepage sections</span>
            </div>

            {renderToggle({
              label: "Featured projects",
              name: "showFeaturedProjects",
              description: "Display selected projects on the homepage.",
            })}

            {renderToggle({
              label: "Latest journal entries",
              name: "showLatestJournal",
              description: "Display recent writing from your journal.",
            })}

            {renderToggle({
              label: "Technical articles",
              name: "showTechnicalArticles",
              description: "Display selected technical articles.",
            })}
          </>
        );

      case "about":
        return (
          <>
            {renderTextarea({
              label: "Introduction",
              name: "introduction",
              placeholder:
                "Introduce yourself and explain what kind of developer you are...",
              hint: "A short introduction visitors will see at the beginning of your About page.",
              rows: 4,
            })}

            {renderTextarea({
              label: "My Story",
              name: "personalStory",
              placeholder:
                "Share your journey into software development, what inspired you and what you have learned along the way...",
              hint: "Tell your story in your own voice.",
              rows: 8,
            })}

            {renderTextarea({
              label: "Development Philosophy",
              name: "developmentPhilosophy",
              placeholder:
                "Explain how you approach problem-solving and building software...",
              hint: "What do you believe makes software useful and meaningful?",
              rows: 5,
            })}

            {renderTextarea({
              label: "Technical Skills",
              name: "technicalSkills",
              placeholder:
                "JavaScript, React, Node.js, Express, PostgreSQL, Prisma...",
              hint: "Separate skills with commas. We will display them individually on the public page.",
              rows: 3,
            })}

            {renderTextarea({
              label: "Current Focus",
              name: "currentFocus",
              placeholder:
                "What are you currently building, learning or working towards?",
              hint: "Keep visitors informed about your current professional direction.",
              rows: 4,
            })}
          </>
        );

      default:
        return null;
    }
  };

  const currentSection = settingsSections.find(
    (section) => section.id === activeSection,
  );

  if (isLoading) {
    return (
      <div className="settings-loading">
        <LoaderCircle size={22} className="settings-spinner" />
        <span>Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-page__heading">
        <div>
          <span className="settings-eyebrow">WORKSPACE CONFIGURATION</span>
          <h2>Settings</h2>
          <p>Manage your portfolio's identity, content and preferences.</p>
        </div>

        <div className="settings-page__icon">
          <SettingsIcon size={22} />
        </div>
      </div>

      {message && (
        <div
          className={`settings-message settings-message--${message.type}`}
          role="status"
        >
          {message.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{message.text}</span>
        </div>
      )}

      <div className="settings-layout">
        <nav className="settings-navigation">
          <span className="settings-navigation__label">CONFIGURATION</span>

          {settingsSections.map((section) => {
            const Icon = section.icon;

            return (
              <button
                key={section.id}
                type="button"
                className={`settings-navigation__item ${
                  activeSection === section.id
                    ? "settings-navigation__item--active"
                    : ""
                }`}
                onClick={() => {
                  setActiveSection(section.id);
                  setMessage(null);
                }}
              >
                <Icon size={18} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="settings-panel">
          <div className="settings-panel__heading">
            <div>
              <h3>{currentSection.label}</h3>
              <p>{currentSection.description}</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="settings-panel__body">{renderSectionFields()}</div>

            <div className="settings-panel__footer">
              <span>Changes are saved independently for this section.</span>

              <button
                type="submit"
                className="settings-save-button"
                disabled={isSaving}
              >
                {isSaving ? (
                  <LoaderCircle size={17} className="settings-spinner" />
                ) : (
                  <Save size={17} />
                )}

                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Settings;
