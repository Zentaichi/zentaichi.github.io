import type { Status } from "@/components/portfolio/data";

const tone: Record<Status, string> = {
  Production: "live",
  Active: "live",
  "In development": "build",
  WIP: "build",
  Archived: "rest",
};

export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className={`status status-${tone[status]}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}
