import { Info } from 'lucide-react';

interface DraftNoticeProps {
  prefix: string;
  text: string;
  className?: string;
}

export default function DraftNotice({ prefix, text, className = '' }: DraftNoticeProps) {
  return (
    <div role="note" className={`draft-notice ${className}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-earth-700" aria-hidden="true" />
      <p>
        <strong className="font-semibold text-earth-950">{prefix}</strong> {text}
      </p>
    </div>
  );
}
