import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isMuted, subscribeMute, toggleMute } from '../utils/soundManager';

export function MuteButton() {
  const [muted, setMuted] = useState(isMuted);

  useEffect(() => {
    return subscribeMute(setMuted);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setMuted(toggleMute())}
      aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
      aria-pressed={muted}
      title={muted ? 'Unmute sounds' : 'Mute sounds'}
      className="neon-flash-btn fixed right-5 bottom-5 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/90 text-fg/85 backdrop-blur-sm hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      {muted ? (
        <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.75} />
      ) : (
        <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
      )}
    </button>
  );
}
