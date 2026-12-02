import { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Code2,
  MessageCircle,
  AtSign,
} from "lucide-react";

import { publicContactApi } from "../../services/publicContactService.js";
import "./Contact.css";

const Contact = () => {
  const [contact, setContact] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadContact = async () => {
      try {
        const response = await publicContactApi.getContact();
        setContact(response.contact || {});
      } catch (err) {
        setError(err.message || "Unable to load contact information.");
      } finally {
        setLoading(false);
      }
    };

    loadContact();
  }, []);

  const socialLinks = [
    {
      label: "LinkedIn",
      url: contact.linkedinUrl,
      icon: AtSign,
    },
    {
      label: "GitHub",
      url: contact.githubUrl,
      icon: Code2,
    },
    {
      label: "X",
      url: contact.xUrl,
      icon: AtSign,
    },
    {
      label: "Other",
      url: contact.otherUrl,
      icon: AtSign,
    },
  ].filter((item) => item.url);
  if (loading) {
    return (
      <main className="contact-page">
        <p className="contact-state">Loading contact information...</p>
      </main>
    );
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span className="contact-eyebrow">GET IN TOUCH</span>

        <h1>
          Let's start a
          <br />
          <em>conversation.</em>
        </h1>

        <p>
          Have a project in mind, an opportunity to discuss, or simply want to
          connect? I'd be glad to hear from you.
        </p>
      </section>

      {error && <p className="contact-error">{error}</p>}

      <section className="contact-content">
        <div className="contact-message">
          <span className="contact-section-label">OPEN TO CONNECTIONS</span>

          <h2>Good things often begin with a conversation.</h2>

          <p>
            I'm interested in meaningful projects, thoughtful collaborations,
            and opportunities to build useful things with people who care about
            their work.
          </p>

          <p>
            Whether you have a clear idea or are still figuring things out, feel
            free to reach out.
          </p>
        </div>

        <div className="contact-details">
          {contact.contactEmail && (
            <a
              href={`mailto:${contact.contactEmail}`}
              className="contact-detail-item"
            >
              <span className="contact-icon">
                <Mail size={20} />
              </span>

              <span>
                <small>EMAIL</small>
                <strong>{contact.contactEmail}</strong>
              </span>

              <ArrowUpRight size={18} />
            </a>
          )}

          {contact.phoneNumber && (
            <a
              href={`tel:${contact.phoneNumber}`}
              className="contact-detail-item"
            >
              <span className="contact-icon">
                <Phone size={20} />
              </span>

              <span>
                <small>PHONE</small>
                <strong>{contact.phoneNumber}</strong>
              </span>

              <ArrowUpRight size={18} />
            </a>
          )}

          {contact.whatsappNumber && (
            <a
              href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, "")}`}
              className="contact-detail-item"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="contact-icon">
                <MessageCircle size={20} />
              </span>

              <span>
                <small>WHATSAPP</small>
                <strong>Let's talk on WhatsApp</strong>
              </span>

              <ArrowUpRight size={18} />
            </a>
          )}

          {contact.phone && (
            <a href={`tel:${contact.phone}`} className="contact-detail-item">
              <span className="contact-icon">
                <Phone size={20} />
              </span>

              <span>
                <small>PHONE</small>
                <strong>{contact.phone}</strong>
              </span>

              <ArrowUpRight size={18} />
            </a>
          )}

          {contact.location && (
            <div className="contact-detail-item">
              <span className="contact-icon">
                <MapPin size={20} />
              </span>

              <span>
                <small>LOCATION</small>
                <strong>{contact.location}</strong>
              </span>
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="contact-socials">
              <span className="contact-section-label">FIND ME ELSEWHERE</span>

              <div>
                {socialLinks.map(({ label, url, icon: Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                  >
                    <Icon size={19} />
                    {label}
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="contact-footer">
        <p>Thank you for stopping by.</p>
      </footer>
    </main>
  );
};

export default Contact;
