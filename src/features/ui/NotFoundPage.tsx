import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "./PageHeader";

export function NotFoundPage() {
  return (
    <div className="page-content not-found-page">
      <div className="not-found-code">404</div>
      <PageHeader
        eyebrow="PAGE NOT FOUND"
        title="We can't find that page"
        description="The address may be out of date, or the page may have moved."
      />
      <div className="not-found-actions">
        <Link className="button button-primary" to="/">
          Back to home
          <ArrowRight size={15} />
        </Link>
        <Link className="button button-secondary" to="/tournaments">
          Browse tournaments
        </Link>
      </div>
    </div>
  );
}
