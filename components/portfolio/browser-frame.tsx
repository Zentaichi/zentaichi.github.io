import type { Project } from "@/components/portfolio/data";

function hostPath(url?: string) {
  if (!url) return "localhost";
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function BrowserFrame({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <figure className={`browser${compact ? " browser-compact" : ""}`}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dots"><i /><i /><i /></span>
        <span className="browser-url">{hostPath(project.href ?? project.github)}</span>
      </div>
      <div className="browser-view">
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.image} alt={project.imageAlt ?? `${project.title} screenshot`} loading="lazy" />
        ) : (
          <div className="browser-empty">
            <span>Screenshot coming soon</span>
          </div>
        )}
      </div>
    </figure>
  );
}
