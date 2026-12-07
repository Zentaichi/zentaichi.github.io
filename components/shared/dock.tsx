import { FileText, Github, Linkedin, Mail } from "lucide-react";
import { socials } from "@/components/portfolio/data";

export function Dock() {
  return (
    <nav className="dock" aria-label="Contact">
      <a className="dock-item dock-primary" href={socials.email}>
        <Mail size={18} strokeWidth={2.2} aria-hidden="true" />
        <span>Email me</span>
      </a>
      <a className="dock-item" href={socials.linkedin} target="_blank" rel="noopener noreferrer">
        <Linkedin size={18} strokeWidth={2} aria-hidden="true" />
        <span>LinkedIn</span>
      </a>
      <a className="dock-item" href={socials.github} target="_blank" rel="noopener noreferrer">
        <Github size={18} strokeWidth={2} aria-hidden="true" />
        <span>GitHub</span>
      </a>
      <a className="dock-item" href="/resume.pdf" download="Ernest-Endrino-Resume.pdf">
        <FileText size={18} strokeWidth={2} aria-hidden="true" />
        <span>Resume</span>
      </a>
    </nav>
  );
}
