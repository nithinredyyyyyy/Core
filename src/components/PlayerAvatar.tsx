import { useState } from "react";
import { getPlayerImage } from "../utils/playerImage";

type PlayerAvatarProps = {
  name: string;
  size?: "small" | "medium" | "large";
  className?: string;
};

export function PlayerAvatar({
  name,
  size = "medium",
  className = "",
}: PlayerAvatarProps) {
  const image = getPlayerImage(name);
  const [imageFailed, setImageFailed] = useState(false);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

  return (
    <span
      className={`player-portrait player-portrait--${size}${className ? ` ${className}` : ""}`}
      role={image && !imageFailed ? "img" : undefined}
      aria-label={image && !imageFailed ? `${name} portrait` : undefined}
      aria-hidden={image && !imageFailed ? undefined : true}
    >
      {image && !imageFailed ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}
