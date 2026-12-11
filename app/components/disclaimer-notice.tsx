import { Link } from "react-router";
import { AlertTriangle } from "lucide-react";

interface DisclaimerNoticeProps {
  summary?: string | null;
}

export function DisclaimerNotice({ summary }: DisclaimerNoticeProps) {
  if (!summary) return null;

  return (
    <div className="rounded-lg p-5 bg-secondary text-secondary-foreground border border-border">
      <div className="flex gap-4 text-left">
        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm leading-relaxed mb-2">{summary}</p>
          <Link
            to="/disclaimer"
            className="text-sm font-medium hover:underline"
          >
            Full disclaimer
          </Link>
        </div>
      </div>
    </div>
  );
}
