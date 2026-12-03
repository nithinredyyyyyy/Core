import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Send, X } from "lucide-react";
import { StandingsStoryCard } from "./StandingsStoryCard";

type Standing = {
  rank: number;
  name: string;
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

export function StoryExportModal({
  isOpen,
  onClose,
  tournamentId,
  tournamentName,
  stages,
  logoUrl,
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");
  const cardRef = useRef<HTMLDivElement>(null);

  const latestIndex = stages.length - 1;

  const handleEsc = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleEsc, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (stages.length === 0) {
    return (
      <div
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
              <p>Story export will be available once match results are published.</p>
            </div>
          </div>
          <div className="story-modal-footer">
            <button
              className="story-btn story-btn-share"
              onClick={onClose}
              disabled
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentStage = stages[selectedIndex];
  const prevStage = selectedIndex > 0 ? stages[selectedIndex - 1] : undefined;

  const handleExport = async (type: "share" | "download" | "copy") => {
    if (!cardRef.current || isExporting) return;
    setIsExporting(true);

    try {
      const dataUrl = await toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        cacheBust: true,
      });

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
        link.download = `core-esports-${safeName}-standings.png`;
        link.href = dataUrl;
        link.click();
      } else if (type === "share") {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], `core-esports-${tournamentId.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-standings.png`, { type: blob.type });
        if (navigator.share) {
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
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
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
          <div className="story-control-row">
            <label className="story-control-label">Standings up to</label>
            <select
              className="story-control-select"
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
            >
              {stages.map((s, i) => (
                <option key={i} value={i}>
                  {i === latestIndex ? "Latest match" : s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="story-preview-wrap">
            <div className="story-preview-backdrop">
              <div className="story-preview-card-container">
                <StandingsStoryCard
                  ref={cardRef}
                  standings={currentStage.standings}
                  tournamentName={tournamentName}
                  groupTitle={currentStage.label}
                  stageLabel={
                    selectedIndex === latestIndex
                      ? "Final standings"
                      : `Match ${selectedIndex + 1}`
                  }
                  logoUrl={logoUrl}
                  previousStandings={prevStage?.standings}
                />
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
            {isExporting ? "Sharing…" : <><Send size={18} /> Share</>}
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
      </div>
    </div>
  );
}
