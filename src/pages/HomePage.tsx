import starIcon from "../../star.png?url";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import LayoutIsland from "@social/utils/LayoutIsland";
import WeatherGif from "../components/WeatherGif";
import PageLayout from "../components/PageLayout";
import { projects } from "../data/projects";
import { learningTimeline } from "../data/learningTimeline";
import LearningVideo from "../components/LearningVideo";
import MonumentSketch from "../components/MonumentSketch";
import ExperienceList from "../components/ExperienceList";
import { getExperienceItems } from "../data/experienceItems";
import { Social } from "../framer-components";
import "./HomePage.css";

type RightPanelTab = "projects" | "work" | "more";
type HomeRatio = "mobile" | "mid" | "desktop";

/** Mid when the page is too narrow for the 3-col learning | weather row. */
const MID_MAX_WIDTH = 1360;
const MOBILE_MAX_WIDTH = 720;

function homeRatioFromWidth(width: number): HomeRatio {
  if (width <= MOBILE_MAX_WIDTH) return "mobile";
  if (width < MID_MAX_WIDTH) return "mid";
  return "desktop";
}

const skills = [
  "Agents",
  "Harness",
  "Evals",
  "Data Pipelines",
  "Backend",
  "Cloud Infra",
  "Applied ML",
  "UI/UX",
];

const desktopHomeProjects = projects.filter((project) => !project.hidden);

const desktopBio =
  "I work on AI products end to end: the agents, the evals, the data, cloud plumbing, and the interface people use. Right now making the infrastructure resilient, and the AI answer better.";

function DesktopProjectList() {
  return (
    <ul className="home-open-projects">
      {desktopHomeProjects.map((project) => {
        const opensOnProjectsPage = Boolean(project.projectPage);
        const content = (
          <>
            <p className="home-open-project-title">
              {project.title}
              {project.featured ? (
                <span className="home-project-winner">
                  <img src={starIcon} alt="" className="home-project-star" aria-hidden="true" />
                  <em>winner</em>
                </span>
              ) : null}
            </p>
            <p className="home-open-project-desc">{project.description}</p>
          </>
        );

        return (
          <li key={project.id}>
            {opensOnProjectsPage ? (
              <Link to={`/projects#${project.id}`} className="home-open-project">
                {content}
              </Link>
            ) : (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="home-open-project"
              >
                {content}
              </a>
            )}
          </li>
        );
      })}
      <li className="home-open-projects-foot">
        <Link to="/projects">view all projects</Link>
        {" · "}
        <a href="https://github.com/vellsneha" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </li>
    </ul>
  );
}

export default function HomePage() {
  const [rightPanel, setRightPanel] = useState<RightPanelTab>("projects");
  const pageRef = useRef<HTMLDivElement>(null);
  const projectsListRef = useRef<HTMLUListElement>(null);
  const [homeRatio, setHomeRatio] = useState<HomeRatio>(() =>
    typeof window !== "undefined" ? homeRatioFromWidth(window.innerWidth) : "desktop",
  );
  const ratioRef = useRef(homeRatio);
  const [visibleProjectCount, setVisibleProjectCount] = useState(desktopHomeProjects.length);
  const BLOG_LINK_VISIBLE = false;
  const PUBLICATIONS_LINK_VISIBLE = false;

  const visibleHomeProjects = useMemo(() => {
    // Mobile/mid scroll naturally — show every project. Desktop trims to fit.
    if (homeRatio !== "desktop") return desktopHomeProjects;
    return desktopHomeProjects.slice(0, visibleProjectCount);
  }, [visibleProjectCount, homeRatio]);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const apply = (ratio: HomeRatio) => {
      setHomeRatio(ratio);
      document.documentElement.dataset.homeRatio = ratio;
      if (ratioRef.current !== ratio) {
        ratioRef.current = ratio;
        setRightPanel("projects");
      }
    };

    const update = () => apply(homeRatioFromWidth(page.clientWidth || window.innerWidth));
    update();

    const observer = new ResizeObserver(update);
    observer.observe(page);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      delete document.documentElement.dataset.homeRatio;
    };
  }, [homeRatio]);

  // Desktop locked viewport: drop trailing projects until the list fits with no scrollbar.
  useLayoutEffect(() => {
    if (rightPanel !== "projects" || homeRatio !== "desktop") {
      setVisibleProjectCount(desktopHomeProjects.length);
      return;
    }

    const list = projectsListRef.current;
    const panel = list?.parentElement;
    if (!list || !panel) return;

    let lastHeight = -1;
    let lastWidth = -1;
    const fitToPanel = () => {
      const height = panel.clientHeight;
      const width = panel.clientWidth;
      if (height <= 0) return;
      if (height === lastHeight && width === lastWidth) return;
      lastHeight = height;
      lastWidth = width;

      flushSync(() => {
        setVisibleProjectCount(desktopHomeProjects.length);
      });

      let count = desktopHomeProjects.length;
      while (count > 1 && list.scrollHeight > list.clientHeight + 1) {
        count -= 1;
        flushSync(() => {
          setVisibleProjectCount(count);
        });
      }
    };

    fitToPanel();
    const observer = new ResizeObserver(fitToPanel);
    observer.observe(panel);
    window.addEventListener("resize", fitToPanel);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fitToPanel);
    };
  }, [rightPanel, homeRatio]);

  useLayoutEffect(() => {
    if (homeRatio !== "desktop") return;

    const skills = document.querySelector<HTMLElement>(".home-open-skills-heading");
    const right = document.querySelector<HTMLElement>(".home-open-right");
    const panel = document.querySelector<HTMLElement>(".home-open-panel");
    const frame = document.querySelector<HTMLElement>(".home-open-frame");
    if (!skills || !right || !panel || !frame) return;

    const align = () => {
      right.style.paddingTop = "0px";
      const delta = skills.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      right.style.paddingTop = `${Math.max(0, Math.round(delta))}px`;
    };

    align();
    const observer = new ResizeObserver(align);
    observer.observe(frame);
    window.addEventListener("resize", align);
    void document.fonts?.ready.then(align);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", align);
      right.style.paddingTop = "";
    };
  }, [homeRatio, rightPanel]);

  if (homeRatio === "desktop") {
    return (
      <PageLayout className="page page-home">
        <div className="home-page home-open" ref={pageRef} data-home-ratio="desktop">
          <span className="home-wash home-wash--green" aria-hidden="true" />
          <span className="home-wash home-wash--red" aria-hidden="true" />
          <div className="home-open-frame">
            <div className="home-open-left">
              <h1 className="home-open-kicker">I am Sneha Vellelath</h1>
              <p className="home-open-headline">
                <span>Building ai</span>
                <span>infra</span>
              </p>
              <a
                className="home-open-role"
                href="https://www.nightwave.ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  className="home-open-role-logo"
                  src="/nightwave-logo.png?v=2"
                  alt=""
                  width={20}
                  height={18}
                  decoding="async"
                  fetchPriority="high"
                />
                Founding engineer at Nightwave
              </a>
              <div className="home-open-skills">
                <p className="home-open-skills-heading">I like to work on</p>
                <div className="home-skill-tags">
                  {skills.map((skill) => (
                    <span key={skill} className="home-skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <MonumentSketch />
              <div className="home-open-links">
                <Link to="/designs" className="home-open-link">
                  Designs <em>for users</em>
                </Link>
                <Link to="/gallery" className="home-open-link">
                  Gallery <em>of memories</em>
                </Link>
                <Link to="/places" className="home-open-link">
                  Places <em>i&apos;ve been to</em>
                </Link>
                <div className="home-open-social home-social-row framer-section">
                  <LayoutIsland>
                    <Social />
                  </LayoutIsland>
                </div>
              </div>
            </div>

            <div className="home-open-right">
              <div className="home-open-panel" role="tabpanel">
                {rightPanel === "projects" ? (
                  <DesktopProjectList />
                ) : (
                  <ExperienceList items={getExperienceItems(rightPanel)} layout="split" />
                )}
              </div>
              <div className="home-open-tabs" role="tablist" aria-label="Projects, experience, and community">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "projects"}
                  className={`home-open-tab${rightPanel === "projects" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("projects")}
                >
                  Projects
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "work"}
                  className={`home-open-tab${rightPanel === "work" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("work")}
                >
                  Experience
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "more"}
                  className={`home-open-tab${rightPanel === "more" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("more")}
                >
                  Community
                </button>
              </div>
              <p className="home-open-bio">{desktopBio}</p>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout className="page page-home">
      <div className="home-page" ref={pageRef} data-home-ratio={homeRatio}>
        <div className="home-shell">
          <main className="home-grid">
            <div className="home-cluster-left">
              <div className="home-cluster-top">
                <aside className="home-col home-col-left">
              <div className="home-profile-block">
                <div className="home-profile-row">
                  <div className="home-profile-text">
                    <h1 className="home-greeting">
                      I am Sneha Vellelath
                    </h1>
                    <p className="home-role">
                      <span>Building ai</span>
                      <span>infra</span>
                    </p>

                    <a
                      className="home-position"
                      href="https://www.nightwave.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        className="home-position-logo"
                        src="/nightwave-logo.png?v=2"
                        alt=""
                        width={20}
                        height={18}
                        decoding="async"
                        fetchPriority="high"
                      />
                      <span>
                        Founding engineer at <strong>Nightwave</strong>
                      </span>
                    </a>

                    <p className="home-bio home-bio--profile">
                      {desktopBio}
                    </p>

                    <div className="home-skillset home-skillset--profile">
                      <p className="home-skillset-heading">I like to work on</p>
                      <div className="home-skill-tags">
                        {skills.map((skill) => (
                          <span key={skill} className="home-skill-tag">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="home-profile-banners">
                      <Link to="/designs" className="home-card home-card-banner home-card-uiux">
                        <span className="home-banner-label">
                          Designs <em className="home-banner-label-sub">for users</em>
                        </span>
                      </Link>
                      <Link to="/gallery" className="home-card home-card-banner home-card-gallery">
                        <span className="home-banner-label">
                          Gallery <em className="home-banner-label-sub">of memories</em>
                        </span>
                      </Link>
                      <Link to="/places" className="home-card home-card-banner home-card-gallery">
                        <span className="home-banner-label">
                          Places <em className="home-banner-label-sub">i&apos;ve been to</em>
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <nav className="home-links">
                <Link
                  to="/blogs"
                  className={`home-links-item${BLOG_LINK_VISIBLE ? "" : " home-links-item--hidden"}`}
                >
                  <span>Blogs</span>
                  <span className="home-links-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
                <p
                  className={`home-links-item${PUBLICATIONS_LINK_VISIBLE ? "" : " home-links-item--hidden"}`}
                >
                  <span>Publications</span>
                  <span className="home-links-arrow" aria-hidden="true">
                    ↗
                  </span>
                </p>
              </nav>

              <div className="home-social-block home-social-block--desktop">
                <p className="home-open-to-work">
                  Open to startups, full-time roles and good ideas.
                </p>
                <div className="home-social-find">
                  <div className="home-social-row framer-section">
                    <LayoutIsland>
                      <Social />
                    </LayoutIsland>
                  </div>
                </div>
              </div>
            </aside>

                <section className="home-col home-col-center">
                  <div className="home-center-zone">
                    <div className="home-center-top">
                      <p className="home-bio home-bio--center">
                        {desktopBio}
                      </p>

                      <div className="home-skillset home-skillset--center">
                        <p className="home-skillset-heading">I like to work on</p>
                        <div className="home-skill-tags">
                          {skills.map((skill) => (
                            <span key={skill} className="home-skill-tag">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="home-col2-lower">
                      <div className="home-card-large home-placeholder-stack">
                        {learningTimeline.map((entry) => (
                          <Link
                            key={entry.id}
                            to={`/projects#${entry.id}`}
                            className="home-placeholder-item home-placeholder-link"
                            data-learning-id={entry.id}
                          >
                            <LearningVideo
                              src={entry.media}
                              title={entry.title}
                              mediaType={entry.mediaType}
                            />
                            <div className="home-placeholder-meta">
                              <span className="home-placeholder-title">{entry.title}</span>
                              <span className="home-placeholder-date">{entry.period}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="home-side-column">
                      <div className="home-weather-block home-weather-block--desktop">
                        <div className="home-gif-wrap">
                          <WeatherGif />
                        </div>
                      </div>
                      <div className="home-side-stack">
                        <Link to="/designs" className="home-card home-card-banner home-card-uiux">
                          <span className="home-banner-label">
                            Designs <em className="home-banner-label-sub">for users</em>
                          </span>
                        </Link>
                        <Link to="/gallery" className="home-card home-card-banner home-card-gallery">
                          <span className="home-banner-label">
                            Gallery <em className="home-banner-label-sub">of memories</em>
                          </span>
                        </Link>
                        <Link to="/places" className="home-card home-card-banner home-card-gallery">
                          <span className="home-banner-label">
                            Places <em className="home-banner-label-sub">i&apos;ve been to</em>
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <aside className="home-col home-col-right">
              <div className="home-right-tabs" role="tablist" aria-label="Projects, experience, and community">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "projects"}
                  data-label="Projects"
                  className={`home-right-tab${rightPanel === "projects" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("projects")}
                >
                  <span className="home-right-tab-label">Projects</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "work"}
                  data-label="Experience"
                  className={`home-right-tab${rightPanel === "work" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("work")}
                >
                  <span className="home-right-tab-label">Experience</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightPanel === "more"}
                  data-label="Community"
                  className={`home-right-tab${rightPanel === "more" ? " is-active" : ""}`}
                  onClick={() => setRightPanel("more")}
                >
                  <span className="home-right-tab-label">Community</span>
                </button>
              </div>

              <div className="home-right-panel" role="tabpanel">
                {rightPanel === "projects" ? (
                  <ul className="home-projects-list" ref={projectsListRef}>
                    {visibleHomeProjects.map((project) => {
                      const opensOnProjectsPage = Boolean(project.projectPage);
                      const content = (
                        <div>
                          <p className="home-project-title">
                            {project.title}
                            {project.featured ? (
                              <span className="home-project-winner">
                                <img
                                  src={starIcon}
                                  alt=""
                                  className="home-project-star"
                                  aria-hidden="true"
                                />
                                <em>winner</em>
                              </span>
                            ) : null}
                          </p>
                          <p className="home-project-desc">{project.description}</p>
                        </div>
                      );

                      return (
                        <li key={project.id}>
                          {opensOnProjectsPage ? (
                            <Link to={`/projects#${project.id}`} className="home-project-item">
                              {content}
                            </Link>
                          ) : (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="home-project-item"
                            >
                              {content}
                            </a>
                          )}
                        </li>
                      );
                    })}
                    <li className="home-projects-footnote">
                      <p>
                        <Link to="/projects" className="home-projects-footnote-link home-projects-footnote-link--page">
                          view all projects
                        </Link>
                        {" · "}
                        <a
                          href="https://github.com/vellsneha"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="home-projects-footnote-link"
                        >
                          GitHub
                        </a>
                      </p>
                    </li>
                  </ul>
                ) : (
                  <ExperienceList items={getExperienceItems(rightPanel)} layout="split" />
                )}
              </div>

              <div className="home-right-banners">
                <Link to="/designs" className="home-card home-card-banner home-card-uiux">
                  <span className="home-banner-label">
                    Designs <em className="home-banner-label-sub">for users</em>
                  </span>
                </Link>
                <Link to="/gallery" className="home-card home-card-banner home-card-gallery">
                  <span className="home-banner-label">
                    Gallery <em className="home-banner-label-sub">of memories</em>
                  </span>
                </Link>
                <Link to="/places" className="home-card home-card-banner home-card-gallery">
                  <span className="home-banner-label">
                    Places <em className="home-banner-label-sub">i&apos;ve been to</em>
                  </span>
                </Link>
              </div>

            </aside>

            <div className="home-weather-block home-weather-block--mobile">
              <div className="home-gif-wrap">
                <WeatherGif />
              </div>
            </div>

            <div className="home-social-block home-social-block--mobile">
              <p className="home-open-to-work">
                Open to startups, full-time roles and good ideas.
              </p>
              <div className="home-social-find">
                <div className="home-social-row framer-section">
                  <LayoutIsland>
                    <Social />
                  </LayoutIsland>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageLayout>
  );
}
