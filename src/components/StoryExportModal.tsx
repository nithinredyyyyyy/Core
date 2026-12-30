import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Layout, Send, X } from "lucide-react";
import { StandingsStoryCard } from "./StandingsStoryCard";
import { StandingsStoryCard4x5 } from "./StandingsStoryCard4x5";
import { posterQualification } from "./posterQualification";
import {
  posterThemes,
  resolvePosterTheme,
  type PosterThemeId,
} from "./storyPosterThemes";

type Standing = {
  rank: number;
  name: string;
  logoUrl?: string;
  points?: number;
  wins?: number;
  placementPoints?: number;
  eliminations?: number;
  matchesPlayed?: number;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  tournamentName: string;
  stages: Array<{ label: string; standings: Standing[] }>;
  logoUrl?: string;
};

type LayoutType = "9:16" | "4:5";

export function StoryExportModal({
  isOpen,
  onClose,
  tournamentId,
  tournamentName,
  stages,
  logoUrl,
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(() =>
    Math.max(0, stages.length - 1),
  );
  const [layout, setLayout] = useState<LayoutType>("9:16");
  const [themeChoice, setThemeChoice] = useState<"auto" | PosterThemeId>(
    "auto",
  );
  const automaticTheme = resolvePosterTheme(tournamentName, tournamentId);
  const activeTheme = themeChoice === "auto" ? automaticTheme : themeChoice;
  const [pageIndex, setPageIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");
  const [exportError, setExportError] = useState<string | null>(null);
  const card916Ref = useRef<HTMLDivElement>(null);
  const card4x5Ref = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(0.1);

  const latestIndex = stages.length - 1;
  const cardRef = layout === "9:16" ? card916Ref : card4x5Ref;

  useEffect(() => {
    if (!isOpen || !previewRef.current) return;
    const node = previewRef.current;
    const measure = () => {
      const width = layout === "9:16" ? 1080 : 1080;
      const height = layout === "9:16" ? 1920 : 1350;
      setPreviewScale(
        Math.min(node.clientWidth / width, node.clientHeight / height),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, [isOpen, layout]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current
      ?.querySelector<HTMLButtonElement>(".story-modal-close")
      ?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
    };
  }, [isOpen]);
  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const controls = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:enabled, select:enabled, input:enabled, a[href], [tabindex="0"]',
        ),
      ).filter((control) => control.getClientRects().length);
      const first = controls[0],
        last = controls.at(-1);
      if (!first || !last) return;
      if (
        !dialogRef.current.contains(document.activeElement) ||
        document.activeElement === (e.shiftKey ? first : last)
      ) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, handleEsc, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleExport = async (type: "share" | "download" | "copy") => {
    const card = cardRef.current;
    if (!card || isExporting) return;
    setIsExporting(true);
    setExportError(null);

    try {
      if ("fonts" in document) await document.fonts.ready;
      await Promise.all(
        Array.from(card.querySelectorAll("img")).map((image) =>
          new Promise<void>((resolve) => {
            if (image.complete) {
              resolve();
              return;
            }
            const finish = () => {
              window.clearTimeout(timeoutId);
              image.removeEventListener("load", finish);
              image.removeEventListener("error", finish);
              resolve();
            };
            const timeoutId = window.setTimeout(finish, 10000);
            image.addEventListener("load", finish, { once: true });
            image.addEventListener("error", finish, { once: true });
          }).then(async () => {
            if (image instanceof HTMLImageElement && image.naturalWidth > 0) {
              await image.decode().catch(() => undefined);
            }
          }),
        ),
      );
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      const width = layout === "9:16" ? 1080 : 1080;
      const height = layout === "9:16" ? 1920 : 1350;
      const originalTransform = card.style.transform;
      const originalOpacity = card.style.opacity;
      card.style.transform = "none";
      card.style.opacity = "1";
      let dataUrl: string;
      try {
        dataUrl = await toPng(card, {
          cacheBust: true,
          width,
          height,
          pixelRatio: 1,
          style: {
            transform: "none",
            transformOrigin: "top left",
            opacity: "1",
          },
        });
      } finally {
        card.style.transform = originalTransform;
        card.style.opacity = originalOpacity;
      }

      if (type === "copy") {
        const blob = await (await fetch(dataUrl)).blob();
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob }),
        ]);
        setCopyStatus("copied");
        setTimeout(() => setCopyStatus("idle"), 2000);
      } else if (type === "download") {
        const link = document.createElement("a");
        const safeName = tournamentId.replace(/[^a-z0-9]/gi, "-").toLowerCase();
        const layoutTag =
          (layout === "9:16" ? "story" : "post") +
          (pageCount > 1 ? `-page-${activePage + 1}` : "");
        link.download = `core-esports-${safeName}-${layoutTag}.png`;
        link.href = dataUrl;
        link.click();
      } else if (type === "share") {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File(
          [blob],
          `core-esports-${tournamentId.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-standings.png`,
          { type: blob.type },
        );
        if (
          navigator.share &&
          (!navigator.canShare || navigator.canShare({ files: [file] }))
        ) {
          await navigator.share({
            title: `${tournamentName} – Standings`,
            text: `Check out the ${tournamentName} standings story.`,
            files: [file],
          });
        } else {
          const link = document.createElement("a");
          link.download = `core-esports-${tournamentId.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-standings.png`;
          link.href = dataUrl;
          link.click();
        }
      }
    } catch (err) {
      console.error("Export failed:", err);
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setExportError(
          "The image could not be exported. Try Download again or switch layouts.",
        );
      }
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  const activeIndex = Math.max(0, Math.min(selectedIndex, latestIndex));
  const currentStage = stages[activeIndex];
  const pageCount = Math.max(
    1,
    Math.ceil((currentStage?.standings.length ?? 0) / 16),
  );
  const activePage = Math.min(pageIndex, pageCount - 1);
  const qualification = currentStage
    ? posterQualification(
        tournamentId,
        currentStage.label,
        currentStage.standings,
      )
    : undefined;
  const pageRows =
    currentStage?.standings
      .slice(activePage * 16, (activePage + 1) * 16)
      .map((row, index) => ({
        ...row,
        qualification: qualification?.markers[activePage * 16 + index],
      })) ?? [];
  const pageLabel =
    pageCount > 1 ? `Page ${activePage + 1} of ${pageCount}` : undefined;
  const matches = new Set(
    currentStage?.standings.map((row) => row.matchesPlayed) ?? [],
  );
  const matchCount = matches.size === 1 ? [...matches][0] : undefined;
  const stageCaption =
    matchCount === undefined
      ? "Standings"
      : `${matchCount} ${matchCount === 1 ? "match" : "matches"} played`;

  if (stages.length === 0) {
    return (
      <div
        ref={dialogRef}
        className="story-modal-backdrop"
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label="Story export"
      >
        <div className="story-modal">
          <div className="story-modal-header">
            <div className="story-modal-title-row">
              <Send size={20} className="story-modal-icon" />
              <h2 className="story-modal-title">Story export</h2>
            </div>
            <button
              className="story-modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
          <div className="story-modal-divider"></div>
          <div className="story-modal-body">
            <div className="story-empty-state">
              <p>No stage standings data available for this tournament.</p>
              <p>
                Story export will be available once match results are published.
              </p>
            </div>
          </div>
          <div className="story-modal-footer">
            <button className="story-btn story-btn-share" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={dialogRef}
      className="story-modal-backdrop"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Story export"
    >
      <div className="story-modal">
        <div className="story-modal-header">
          <div className="story-modal-title-row">
            <Layout size={20} className="story-modal-icon" />
            <h2 className="story-modal-title">Story export</h2>
          </div>
          <button
            className="story-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="story-modal-divider"></div>

        <div className="story-modal-body">
          <div className="story-control-row">
            <label htmlFor="story-stage" className="story-control-label">
              Standings up to
            </label>
            <select
              id="story-stage"
              className="story-control-select"
              value={activeIndex}
              onChange={(e) => {
                setSelectedIndex(Number(e.target.value));
                setPageIndex(0);
              }}
            >
              {stages.map((s, i) => (
                <option key={i} value={i}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="story-control-row story-layout-row">
            <label className="story-control-label">Layout</label>
            <div className="story-layout-selector">
              <button
                className={`story-layout-btn ${layout === "9:16" ? "story-layout-active" : ""}`}
                onClick={() => setLayout("9:16")}
                title="9:16 Story"
              >
                9:16
              </button>
              <button
                className={`story-layout-btn ${layout === "4:5" ? "story-layout-active" : ""}`}
                onClick={() => setLayout("4:5")}
                title="4:5 Post"
              >
                4:5
              </button>
            </div>
          </div>

          <div className="story-control-row story-theme-row">
            <label htmlFor="story-theme" className="story-control-label">
              Theme
            </label>
            <select
              id="story-theme"
              className="story-control-select"
              value={themeChoice}
              disabled={isExporting}
              onChange={(e) =>
                setThemeChoice(e.target.value as "auto" | PosterThemeId)
              }
            >
              <option value="auto">
                Automatic · {posterThemes[automaticTheme].label}
              </option>
              {Object.entries(posterThemes).map(([id, theme]) => (
                <option key={id} value={id}>
                  {theme.label}
                </option>
              ))}
            </select>
          </div>

          {pageCount > 1 && (
            <div className="story-control-row">
              <label htmlFor="story-page" className="story-control-label">
                Poster page
              </label>
              <select
                id="story-page"
                className="story-control-select"
                value={activePage}
                onChange={(e) => setPageIndex(Number(e.target.value))}
              >
                {Array.from({ length: pageCount }, (_, index) => (
                  <option key={index} value={index}>
                    Page {index + 1} of {pageCount}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="story-preview-wrap">
            <div
              className={`story-preview-backdrop ${layout === "9:16" ? "preview-story" : "preview-post"}`}
            >
              <div
                ref={previewRef}
                className="story-preview-card-container"
                style={
                  {
                    "--story-preview-scale": previewScale,
                  } as React.CSSProperties
                }
              >
                {layout === "9:16" ? (
                  <StandingsStoryCard
                    ref={card916Ref}
                    standings={pageRows}
                    tournamentName={tournamentName}
                    groupTitle={currentStage.label}
                    stageLabel={stageCaption}
                    pageLabel={pageLabel}
                    qualification={qualification}
                    themeId={activeTheme}
                    logoUrl={logoUrl}
                  />
                ) : (
                  <StandingsStoryCard4x5
                    ref={card4x5Ref}
                    standings={pageRows}
                    tournamentName={tournamentName}
                    groupTitle={currentStage.label}
                    stageLabel={stageCaption}
                    pageLabel={pageLabel}
                    qualification={qualification}
                    themeId={activeTheme}
                    logoUrl={logoUrl}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="story-modal-footer">
          <button
            className="story-btn story-btn-share"
            onClick={() => handleExport("share")}
            disabled={isExporting}
          >
            {isExporting ? (
              "Sharing…"
            ) : (
              <>
                <Send size={18} /> Share
              </>
            )}
          </button>
          <button
            className="story-btn story-btn-download"
            onClick={() => handleExport("download")}
            disabled={isExporting}
          >
            <Download size={18} /> Download
          </button>
          <button
            className="story-btn story-btn-copy"
            onClick={() => handleExport("copy")}
            disabled={isExporting || copyStatus === "copied"}
          >
            {copyStatus === "copied" ? "Copied" : <span>Copy</span>}
          </button>
        </div>
        {exportError && (
          <p className="story-export-error" role="alert">
            {exportError}
          </p>
        )}
      </div>
    </div>
  );
}
