import { forwardRef } from "react";
import { StoryPoster, type StoryPosterProps } from "./StoryPoster";

export const StandingsStoryCard = forwardRef<HTMLDivElement, StoryPosterProps>(
  function StandingsStoryCard(props, ref) {
    return (
      <StoryPoster
        key={props.logoUrl ?? props.tournamentName}
        {...props}
        format="9:16"
        ref={ref}
      />
    );
  },
);
