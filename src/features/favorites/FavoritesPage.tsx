import { tournaments } from "../../data";
import { PageHeader, EmptyPage, TournamentCard } from "../ui";

interface FavoritesPageProps {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

export function FavoritesPage({
  favorites,
  toggleFavorite,
}: FavoritesPageProps) {
  const saved = tournaments.filter((item) => favorites.includes(item.id));
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="YOUR COLLECTION"
        title="Favorites"
        description="The tournaments you're keeping an eye on."
      />
      {saved.length ? (
        <div className="tournament-grid">
          {saved.map((item) => (
            <TournamentCard
              key={item.id}
              item={item}
              favorite
              onFavorite={() => toggleFavorite(item.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyPage
          title="No favorites yet"
          description="Save a tournament with the heart icon and it'll be easy to find here."
        />
      )}
    </div>
  );
}