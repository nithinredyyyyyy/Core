import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/">
      <img
        className="brand-wordmark core-brand-light"
        src="/images/core-wordmark-red.png"
        alt="CORE ESPORTS"
        width="64"
        height="70"
        fetchPriority="high"
      />
      <img
        className="brand-wordmark core-brand-dark"
        src="/images/core-wordmark-red-dark.png"
        alt="CORE ESPORTS"
        width="64"
        height="70"
      />
    </Link>
  );
}
