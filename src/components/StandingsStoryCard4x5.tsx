import { forwardRef } from "react";
import { StoryPoster, type StoryPosterProps } from "./StoryPoster";

export const StandingsStoryCard4x5 = forwardRef<
  HTMLDivElement,
  StoryPosterProps
>(function StandingsStoryCard4x5(props, ref) {
  return (
    <StoryPoster
      key={props.logoUrl ?? props.tournamentName}
      {...props}
      format="4:5"
      ref={ref}
    />
  );
});
