import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';

interface TimedModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  tone?: 'neutral' | 'success' | 'error' | 'hint';
  testId?: string;
  onDismiss?: () => void;
}

export const TimedModal: React.FC<TimedModalProps> = ({
  visible,
  title,
  subtitle,
  tone = 'neutral',
  testId,
  onDismiss,
}) => {
  if (!visible) return null;

  const accentBar =
    tone === 'success'
      ? 'text-[#2b7a52]'
      : tone === 'error'
        ? 'text-[#b53f34]'
        : 'text-[#8c6320]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06161a]/65 px-6"
      role="status"
      aria-live="assertive"
      data-testid={testId}
      onClick={onDismiss}
    >
      <div className="parchment-card animate-pop-in w-full max-w-[300px] -rotate-[2deg] rounded-2xl p-2.5 text-center">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-[#b59f75]/80 px-5 py-6">
          {tone === 'success' && (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2b7a52] text-[#f6eedb]">
              <Check className="h-6 w-6" strokeWidth={2.75} />
            </span>
          )}
          {tone === 'error' && (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b53f34] text-[#f6eedb]">
              <X className="h-6 w-6" strokeWidth={2.75} />
            </span>
          )}
          {tone === 'hint' && (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#12363e] text-[#f6eedb]">
              <ArrowRight className="h-6 w-6" strokeWidth={2.4} />
            </span>
          )}
          <h2 className={`font-display text-2xl font-bold leading-tight text-balance ${accentBar === 'text-[#8c6320]' ? 'text-[#1e2420]' : accentBar}`}>
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm font-medium text-[#4b524b] text-balance">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface SpeechBubbleProps {
  visible: boolean;
  text: string;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ visible, text }) => {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute -top-5 left-1/2 z-30 -translate-x-1/2"
      role="status"
      aria-live="assertive"
    >
      <div className="animate-pop-in relative rounded-2xl border-2 border-[#b53f34] bg-[#fdf6e7] px-5 py-2 shadow-lg">
        <span className="font-display text-lg font-bold text-[#b53f34] whitespace-nowrap">
          {text}
        </span>
        <span
          className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#b53f34] bg-[#fdf6e7]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

interface IntroRulesModalProps {
  title: string;
  rule: string;
  durationMs?: number;
}

export const IntroRulesModal: React.FC<IntroRulesModalProps> = ({
  title,
  rule,
  durationMs = 2000,
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(() => setVisible(false), durationMs);
    return () => window.clearTimeout(id);
  }, [durationMs]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06161a]/65 px-6"
      role="status"
      aria-live="assertive"
      data-testid="game-intro-modal"
      onClick={() => setVisible(false)}
    >
      <div className="parchment-card animate-pop-in w-full max-w-[300px] -rotate-[1.5deg] rounded-2xl p-2.5 text-center">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-[#b59f75]/80 px-5 py-6">
          <h2 className="font-display text-2xl font-bold leading-tight text-[#1e2420] text-balance">
            {title}
          </h2>
          <p className="text-sm font-medium text-[#4b524b] text-balance">
            {rule}
          </p>
        </div>
      </div>
    </div>
  );
};
