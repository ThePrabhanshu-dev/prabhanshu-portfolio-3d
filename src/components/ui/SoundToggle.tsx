import { setSoundEnabled } from '../../lib/audio';
import { useSoundEnabled } from '../../hooks/useMedia';

/** Small equaliser-style switch in the nav. Muted until pressed. */
export function SoundToggle({ className = '' }: { className?: string }) {
  const enabled = useSoundEnabled();
  return (
    <button
      type="button"
      className={`sound-toggle ${className}`.trim()}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn interface sound off' : 'Turn interface sound on'}
      data-cursor={enabled ? 'MUTE' : 'SOUND'}
      onClick={() => setSoundEnabled(!enabled)}
    >
      <span className="sound-toggle__bars" data-on={enabled}>
        <i />
        <i />
        <i />
      </span>
      <span className="sound-toggle__text">Sound {enabled ? 'on' : 'off'}</span>
    </button>
  );
}
