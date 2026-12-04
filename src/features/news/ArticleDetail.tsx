import { useParams, Link } from "react-router-dom";
import { ChevronLeft, ArrowRight, Newspaper } from "lucide-react";
import { articles } from "../../data";
import { Card, SectionHeading, EmptyPage } from "../ui";

const storySections: Record<string, { heading: string; text: string }[]> = {
  "google-play-arena-launch": [
    {
      heading: "A new multi-game competition",
      text: "Google Play and NODWIN Gaming have introduced Google Play Arena, a multi-phase esports competition built around a range of mobile and casual titles. The programme is designed to give players a clear route from open participation into organized competition.",
    },
    {
      heading: "A team led by MS Dhoni",
      text: "The launch also introduced Mahi Clutchers, a grassroots team associated with MS Dhoni. Its presence gives the competition a recognizable face while keeping the focus on players and community participation.",
    },
    {
      heading: "Games and participation",
      text: "The announced lineup spans BGMI, Free Fire MAX, Real Cricket, Chess and EA SPORTS FC Mobile. Open registration lets players enter the relevant game pathways and compete through the tournament phases.",
    },
    {
      heading: "What to watch next",
      text: "The format connects community entry points with later stages of competition. Players can follow the in-app event calendar for the BGMI schedule and the tournament page for updates as details are announced.",
    },
  ],
  "bgmi-survivor-league": [
    {
      heading: "A month-long creator competition",
      text: "KRAFTON India's BGMI Survivor League is a 30-day programme running through November 17, 2026. It pairs participating creators with fans in a shared competition built around regular play and in-game objectives.",
    },
    {
      heading: "Fans influence the leaderboard",
      text: "Players join a creator and collect points through daily activity and missions. Those points contribute to the creator standings, giving fans a direct role in how the league develops over the month.",
    },
    {
      heading: "Prize pool and format",
      text: "The announced prize pool is ₹70 lakh. The league emphasizes consistent participation: progress is measured across the full run rather than a single match day.",
    },
    {
      heading: "Why it matters",
      text: "The format brings community participation closer to the competitive scene. It gives casual players a shared objective with creators and makes the leaderboard part of the experience.",
    },
  ],
  "bmic-international": [
    {
      heading: "Three regions on one stage",
      text: "The 2026 BGMI International Cup brought 16 teams from India, South Korea and Japan to Mumbai for a LAN competition. The international field gave domestic teams a chance to measure themselves against established regional opponents.",
    },
    {
      heading: "A ₹1 crore event with global stakes",
      text: "Alongside the ₹1 crore prize pool, qualification opportunities for the PUBG Mobile Global Championship added significance to the final standings. Each placement carried both a financial reward and a possible route to the season's global stage.",
    },
    {
      heading: "Nongshim Redforce take the title",
      text: "Nongshim Redforce finished first with 233 points. DRX placed second on 151, followed by Dplus on 149, completing a close chase for the remaining podium positions.",
    },
    {
      heading: "The season continues",
      text: "With the Mumbai event complete, attention turns to the remaining international calendar and the teams that will secure places at the year-end championship.",
    },
  ],
  "ewc-qualifiers-2027": [
    {
      heading: "A wider route into the 2027 season",
      text: "The Esports World Cup has announced a qualifier programme for 2027 that connects established competitive circuits with local organizers and community events.",
    },
    {
      heading: "Local events, global opportunity",
      text: "The Road to EWC structure is intended to broaden access to the global championship. Regional competitions can serve as entry points, while existing circuits retain a role in identifying top-level teams.",
    },
    {
      heading: "Building the calendar",
      text: "The programme is expected to involve hundreds of events and a large international player base. Individual game schedules and qualification rules will define how teams advance as the season approaches.",
    },
    {
      heading: "What teams should follow",
      text: "Teams and organizers can watch for title-specific rules, regional dates and qualification slots. Those details will turn the broad pathway into concrete routes for each competitive community.",
    },
  ],
  "soul-bmsd-champions": [
    {
      heading: "A comeback on finals day",
      text: "Team SouL closed the Battlegrounds Mobile India Showdown 2026 with 155 points after recovering from a 28-point deficit on the final day. The late surge put the team at the top of a tightly contested Grand Finals.",
    },
    {
      heading: "Gladiators and 8BIT complete the podium",
      text: "Gladiators Esports finished second with 141 points, while Team 8BIT took third on 140. The narrow gap between the final two podium places reflected how quickly the leaderboard shifted across the closing matches.",
    },
    {
      heading: "LEGIT earns Finals MVP",
      text: "SouL player LEGIT was named Finals MVP for his performance during the championship run. The individual award capped a strong team finish and highlighted the impact of the final-day push.",
    },
    {
      heading: "Global qualification secured",
      text: "The title also secured global qualification opportunities for Team SouL. The squad now carries its domestic form into the next stage of the international season.",
    },
  ],
};

export function ArticleDetail() {
  const { id = "" } = useParams();
  const article = articles.find((entry) => entry.id === id);
  if (!article)
    return (
      <EmptyPage
        title="Story not found"
        description="This article isn't available."
      />
    );
  const sections = storySections[article.id] ?? [];
  const related = articles
    .filter((entry) => entry.id !== article.id)
    .slice(0, 2);
  return (
    <div className="page-content article-detail">
      <Link to="/news" className="back-link">
        <ChevronLeft size={16} />
        All stories
      </Link>
      <span className="story-category">{article.category}</span>
      <h1>{article.title}</h1>
      <div className="story-meta">
        {article.date} <i /> {article.readTime}
      </div>
      <div className="article-cover">
        <Newspaper size={42} />
        <span>CORE ESPORTS · {article.category}</span>
      </div>
      <p className="article-lead">{article.summary}</p>
      <div className="article-body">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.text}</p>
          </section>
        ))}
      </div>
      <Card className="article-takeaway">
        <span className="card-overline">THE TAKEAWAY</span>
        <p>{article.summary}</p>
        <Link className="text-link" to="/tournaments">
          Explore tournaments <ArrowRight size={14} />
        </Link>
      </Card>
      <SectionHeading title="More stories" />
      <div className="news-grid">
        {related.map((entry) => (
          <Card key={entry.id} className="news-card-full">
            <span className="story-category">{entry.category}</span>
            <Link to={`/news/${entry.id}`}>
              <h3>{entry.title}</h3>
            </Link>
            <p>{entry.summary}</p>
            <Link className="text-link" to={`/news/${entry.id}`}>
              Read story <ArrowRight size={13} />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}