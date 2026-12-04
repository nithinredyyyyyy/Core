import { Link } from "react-router-dom";
import { ArrowRight, Crown } from "lucide-react";
import { Card } from "./Card";

export function EmptyPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="empty-state">
      <span className="empty-icon">
        <Crown size={22} />
      </span>
      <b>{title}</b>
      <p>{description}</p>
      <Link className="button button-primary" to="/">
        Back to home
        <ArrowRight size={15} />
      </Link>
    </Card>
  );
}
