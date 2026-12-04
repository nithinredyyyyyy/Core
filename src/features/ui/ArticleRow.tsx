import { Link } from "react-router-dom";
import { Newspaper, ArrowUpRight } from "lucide-react";
import { type Article } from "../../data";

interface ArticleRowProps {
  article: Article;
  featured?: boolean;
}

export function ArticleRow({ article, featured = false }: ArticleRowProps) {
  return (
    <Link
      className={`article-row${featured ? " article-featured" : ""}`}
      to={`/news/${article.id}`}
    >
      <span className="article-thumb">
        <Newspaper size={20} />
      </span>
      <span className="article-copy">
        <small>{article.category}</small>
        <b>{article.title}</b>
        <span>
          {article.date} · {article.readTime}
        </span>
      </span>
      <ArrowUpRight size={15} className="article-arrow" />
    </Link>
  );
}