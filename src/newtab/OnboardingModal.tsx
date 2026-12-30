import { createPortal } from 'react-dom';
import { Command, Highlighter, Layers, Sparkles, X } from 'lucide-react';
import { useRef } from 'react';

import { useModalFocusTrap } from '../components/useModalFocusTrap';
import type { NewTabMessages } from '../i18n';

interface OnboardingModalProps {
  copy: NewTabMessages;
  onClose: () => void;
}

/** First-run tour explaining the three core Tabloom workflows. */
export function OnboardingModal({
  copy,
  onClose,
}: OnboardingModalProps): React.JSX.Element {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useModalFocusTrap(backdropRef, dialogRef, onClose);

  const steps = [
    {
      icon: <Command aria-hidden="true" />,
      title: copy.onboardingStep1Title,
      description: copy.onboardingStep1Desc,
    },
    {
      icon: <Layers aria-hidden="true" />,
      title: copy.onboardingStep2Title,
      description: copy.onboardingStep2Desc,
    },
    {
      icon: <Highlighter aria-hidden="true" />,
      title: copy.onboardingStep3Title,
      description: copy.onboardingStep3Desc,
    },
  ];

  return createPortal(
    <div
      ref={backdropRef}
      className="quick-links-backdrop onboarding-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="quick-links-dialog onboarding-dialog"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <button
          className="quick-links-close"
          type="button"
          title={copy.onboardingClose}
          aria-label={copy.onboardingClose}
          onClick={onClose}
        >
          <X />
        </button>
        <div className="onboarding-heading">
          <span className="onboarding-badge" aria-hidden="true">
            <Sparkles />
          </span>
          <div>
            <span className="eyebrow">{copy.appName}</span>
            <h2 id="onboarding-title">{copy.onboardingTitle}</h2>
            <p>{copy.onboardingSubtitle}</p>
          </div>
        </div>
        <ol className="onboarding-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="onboarding-step-icon" aria-hidden="true">
                {step.icon}
              </span>
              <div>
                <strong>
                  <span className="onboarding-step-number">{index + 1}</span>
                  {step.title}
                </strong>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="onboarding-actions">
          <button
            className="onboarding-primary"
            type="button"
            onClick={onClose}
          >
            {copy.onboardingStart}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}