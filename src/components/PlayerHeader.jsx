import { useEffect, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore.jsx';

const ANIMATION_SPEED = 7;

const animateText = (from, to) => {
  const diff = from.length - to.length;
  if (diff > 0) return from.slice(0, -1);
  if (diff < 0) return to.slice(0, from.length + 1);
  return to;
};

const PlayerHeader = () => {
  const currentTrack = usePlayerStore(s => s.playlist[s.currentTrackIndex]);
  const { artist = '', title = '' } = currentTrack || {};

  const [displayArtist, setDisplayArtist] = useState('');
  const [displayTitle, setDisplayTitle] = useState('');

  const prevRef = useRef({ artist: '', title: '' });
  const intervalRef = useRef(null);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const prev = prevRef.current;

    const updateText = () => {
      prev.artist = animateText(prev.artist, artist);
      prev.title = animateText(prev.title, title);

      setDisplayArtist(prev.artist);
      setDisplayTitle(prev.title);

      if (prev.artist === artist && prev.title === title) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    intervalRef.current = setInterval(updateText, ANIMATION_SPEED);

    return () => clearInterval(intervalRef.current);
  }, [artist, title]);

  return (
    <div className="wpsap-player-header">
      <div className="wpsap-player-current-track" title={`${artist} - ${title}`}>
        <span>
					<b>{displayArtist}</b> - {displayTitle}
        </span>
      </div>
    </div>
  );
};

export default PlayerHeader;