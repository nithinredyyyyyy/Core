import { Sparkles } from "lucide-react";
import { dataCheckedAt } from "../../data";

export function DataNotice() {
  return (
    <div className="data-notice">
      <Sparkles size={14} />
      <span>Season data last reviewed {dataCheckedAt}</span>
    </div>
  );
}
