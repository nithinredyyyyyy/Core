import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/">
      <img
        className="brand-wordmark"
        src="/images/core-wordmark-red.png"
        alt="CORE ESPORTS"
        width="64"
        height="70"
        fetchPriority="high"
      />
    </Link>
  );
}
