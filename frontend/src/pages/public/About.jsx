import { useEffect, useState } from "react";
import {
  Code2,
  Lightbulb,
  Target,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import { publicAboutApi } from "../../services/publicAboutService.js";
import "./About.css";

const About = () => {
  const [about, setAbout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const data = await publicAboutApi.get();
        setAbout(data.about);
      } catch (err) {
        setError(err.message || "Unable to load About information.");
      } finally {
        setLoading(false);
      }
    };

    fetchAbout();
  }, []);

  if (loading) {
    return (
      <main className="about-page">
        <p className="about-message">Loading About information...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="about-page">
        <p className="about-message about-error">{error}</p>
      </main>
    );
  }

  const skills = about?.technicalSkills
    ? about.technicalSkills
        .split(/[\n,]+/)
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];

  const sections = [
    {
      title: "My Story",
      content: about?.personalStory,
      icon: UserRound,
    },
    {
      title: "Development Philosophy",
      content: about?.developmentPhilosophy,
      icon: Lightbulb,
    },
    {
      title: "Current Focus",
      content: about?.currentFocus,
      icon: Target,
    },
  ];

  return (
    <main className="about-page">
      <section className="about-hero">
        <div
          className={`about-container about-hero-layout${
            about?.profileImageUrl ? " about-hero-layout--with-image" : ""
          }`}
        >
          <div className="about-hero-text">
            <span className="about-eyebrow">A LITTLE ABOUT ME</span>

            <h1>
              Building with purpose.
              <br />
              <span>Learning through creation.</span>
            </h1>

            {about?.introduction && (
              <p className="about-introduction">{about.introduction}</p>
            )}
          </div>

          {about?.profileImageUrl && (
            <div className="about-profile-image">
              <img
                src={about.profileImageUrl}
                alt={about.profileImageAltText || "Profile photograph"}
              />
            </div>
          )}
        </div>
      </section>

      <section className="about-content">
        <div className="about-container">
          {about?.personalStory && (
            <div className="about-story">
              <div className="about-section-heading">
                <span>01</span>
                <h2>My Journey</h2>
              </div>

              <div className="about-story-content">
                <p>{about.personalStory}</p>
              </div>
            </div>
          )}

          <div className="about-details">
            {sections
              .filter(
                (section) => section.title !== "My Story" && section.content,
              )
              .map((section, index) => {
                const Icon = section.icon;

                return (
                  <article className="about-detail-card" key={section.title}>
                    <div className="about-detail-icon">
                      <Icon size={22} strokeWidth={1.6} />
                    </div>

                    <span className="about-detail-number">0{index + 2}</span>

                    <h2>{section.title}</h2>
                    <p>{section.content}</p>
                  </article>
                );
              })}
          </div>

          {skills.length > 0 && (
            <section className="about-skills">
              <div className="about-section-heading">
                <span>04</span>
                <h2>Tools & Technologies</h2>
              </div>

              <div className="about-skills-intro">
                <Code2 size={23} strokeWidth={1.6} />
                <p>
                  Technologies and tools I work with as I build and improve my
                  skills.
                </p>
              </div>

              <div className="about-skills-list">
                {skills.map((skill, index) => (
                  <span className="about-skill" key={`${skill}-${index}`}>
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="about-contact">
            <div>
              <span className="about-eyebrow">LET'S CONNECT</span>
              <h2>Have an interesting idea?</h2>
              <p>
                I'm open to meaningful conversations, collaborations, and
                opportunities to build useful things.
              </p>
            </div>

            <a href="/contact" className="about-contact-link">
              Get in touch
              <ArrowUpRight size={18} />
            </a>
          </section>
        </div>
      </section>
    </main>
  );
};

export default About;
