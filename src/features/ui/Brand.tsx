import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="brand-mark">
        <img
          src="/images/core-logo.svg"
          alt="CORE ESPORTS logo"
          width="32"
          height="32"
        />
      </span>
      <span>
        <b>CORE</b>
        <small>ESPORTS</small>
      </span>
    </Link>
  );
}
