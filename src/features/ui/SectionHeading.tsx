import { type ReactNode } from "react";

export function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <h2>
        <i />
        {title}
      </h2>
      {action}
    </div>
  );
}
