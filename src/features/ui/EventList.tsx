import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { type Event } from "../../data";
import { Card } from "./Card";

interface EventListProps {
  items: Event[];
}

export function EventList({ items }: EventListProps) {
  return (
    <Card className="event-list">
      {items.map((event) => (
        <Link
          to={`/tournaments/${event.id}`}
          className="event-row-main event-row"
          key={event.id + event.title + event.day + event.month}
        >
          <div className="event-date">
            <b>{event.day}</b>
            <span>{event.month}</span>
          </div>
          <div className="event-copy">
            <b>{event.title}</b>
            <span>{event.meta}</span>
          </div>
          <span className="event-type">Tournament</span>
          <ChevronRight size={17} />
        </Link>
      ))}
    </Card>
  );
}