import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import ProjectCaseStudy from "../components/ProjectCaseStudy";
import ProjectGithubLink from "../components/ProjectGithubLink";
import { projectItems, type ProjectItem } from "../data/projectItems";
import "../styles/projectHero.css";
import "./ProjectsPage.css";

const visibleProjectItems = projectItems.filter((item) => !item.hidden);

function ProjectPickerItem({
  item,
  index,
  isActive,
  onSelect,
}: {
  item: ProjectItem;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <li className={`projects-picker-item${isActive ? " is-active" : ""}`}>
      <button
        type="button"
        className="projects-picker-button"
        onClick={onSelect}
        aria-current={isActive ? "true" : undefined}
      >
        <span className="projects-picker-index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="projects-picker-title">{item.title}</span>
        <time className="projects-picker-date" dateTime={item.date}>
          {item.date}
        </time>
      </button>

      {isActive ? (
        <div className="projects-picker-meta">
          <div className="projects-picker-field">
            <span className="projects-picker-label">Role</span>
            <p className="projects-picker-value">{item.role}</p>
          </div>
          <div className="projects-picker-field">
            <span className="projects-picker-label">Contribution</span>
            <p className="projects-picker-value">{item.contribution}</p>
          </div>
          <div className="projects-picker-field">
            <span className="projects-picker-label">Skills</span>
            <ul className="projects-picker-skills">
              {item.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </li>
  );
}

function ProjectDetail({ item }: { item: ProjectItem }) {
  if (item.sections?.length) {
    return (
      <div className="projects-detail-anchor">
        <ProjectCaseStudy item={item} />
      </div>
    );
  }

  const eyebrow = `${item.tags.slice(0, 2).join(" · ").toUpperCase()} · ${item.status.toUpperCase()} ${item.date.split(" ").pop()}`;

  return (
    <div className="projects-detail-anchor">
      <section className="projects-detail" aria-labelledby={`project-detail-${item.id}`}>
        <p className="projects-detail-eyebrow">{eyebrow}</p>

        <h2 className="projects-detail-headline" id={`project-detail-${item.id}`}>
          {item.overviewTitle}
        </h2>

        <div className="projects-detail-lead-row">
          <p className="projects-detail-lead">{item.overview}</p>
          <ProjectGithubLink url={item.url} title={item.title} />
        </div>

        <div className="project-hero">
          {item.media ? (
            item.mediaType === "video" ? (
              <video
                key={item.media}
                src={item.media}
                className="project-hero-media"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label={item.title}
              />
            ) : (
              <img
                key={item.media}
                src={item.media}
                alt=""
                className="project-hero-media"
                loading="lazy"
              />
            )
          ) : (
            <div
              className="project-hero-media project-hero-media--placeholder"
              style={
                {
                  "--strip-color": `hsl(${item.hue}, 42%, 88%)`,
                  "--strip-color-dark": `hsl(${item.hue}, 32%, 28%)`,
                } as React.CSSProperties
              }
              aria-hidden="true"
            />
          )}
        </div>

        <div className="projects-detail-meta projects-detail-meta--mobile">
          <div className="projects-detail-field">
            <span className="projects-detail-label">Role</span>
            <p className="projects-detail-value">{item.role}</p>
          </div>
          <div className="projects-detail-field">
            <span className="projects-detail-label">Timeline</span>
            <p className="projects-detail-value">{item.timeline}</p>
          </div>
          <div className="projects-detail-field">
            <span className="projects-detail-label">Contribution</span>
            <p className="projects-detail-value">{item.contribution}</p>
          </div>
          <div className="projects-detail-field">
            <span className="projects-detail-label">Skills</span>
            <ul className="projects-detail-skills">
              {item.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function resolveProjectIdFromHash(hash: string): string | null {
  const id = hash.replace(/^#/, "");
  return visibleProjectItems.some((item) => item.id === id) ? id : null;
}

export default function ProjectsPage() {
  const location = useLocation();
  const [mobilePickerOpen, setMobilePickerOpen] = useState(false);
  const [activeId, setActiveId] = useState(() => {
    const fromHash = resolveProjectIdFromHash(window.location.hash);
    return fromHash ?? visibleProjectItems[0]?.id ?? "";
  });
  const activeItem =
    visibleProjectItems.find((item) => item.id === activeId) ?? visibleProjectItems[0];
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [activeId]);

  useEffect(() => {
    const fromHash = resolveProjectIdFromHash(location.hash);
    if (!fromHash) return;
    setActiveId(fromHash);
    setMobilePickerOpen(false);
  }, [location.hash]);

  const selectProject = (id: string) => {
    if (id === activeId) {
      setMobilePickerOpen(false);
      return;
    }
    setActiveId(id);
    setMobilePickerOpen(false);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <PageLayout className="page page-projects">
      <div className="projects-page">
        <header className="projects-page-header">
          <Link to="/" className="projects-page-back">
            ← back
          </Link>
          <h1 className="projects-page-title">projects</h1>
          <p className="projects-page-hint">experiments, systems, side builds, and hackathons</p>
        </header>

        <div className="projects-main">
          <aside className="projects-sidebar">
            <p className="projects-intro-lead">
              Building, learning, and figuring out as I go.
            </p>

            <nav className="projects-picker" aria-label="Projects">
              <ul className="projects-picker-list">
                {visibleProjectItems.map((item, index) => (
                  <ProjectPickerItem
                    key={item.id}
                    item={item}
                    index={index}
                    isActive={activeId === item.id}
                    onSelect={() => selectProject(item.id)}
                  />
                ))}
              </ul>
            </nav>
          </aside>

          <div className="projects-content" ref={contentRef}>
            <div className={`projects-mobile-picker${mobilePickerOpen ? " is-open" : ""}`}>
              <button
                type="button"
                className="projects-mobile-picker-toggle"
                aria-expanded={mobilePickerOpen}
                aria-controls="projects-mobile-picker-list"
                onClick={() => setMobilePickerOpen((open) => !open)}
              >
                <span className="projects-mobile-picker-label">View</span>
                <span className="projects-mobile-picker-title">{activeItem?.title}</span>
              </button>

              <div id="projects-mobile-picker-list" className="projects-mobile-picker-menu">
                {visibleProjectItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`projects-mobile-picker-option${item.id === activeId ? " is-active" : ""}`}
                    onClick={() => selectProject(item.id)}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            {activeItem ? <ProjectDetail key={activeItem.id} item={activeItem} /> : null}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
