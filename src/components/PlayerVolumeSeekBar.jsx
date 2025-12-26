import { usePlayerStore } from '../store/usePlayerStore.jsx';
import { useEffect, useRef, useCallback } from 'react';

const VolumeSeekBar = () => {
	const volume = usePlayerStore((state) => state.volume);
	const isMuted = usePlayerStore((state) => state.isMuted);
	const audio = usePlayerStore((state) => state.audioRef);
	const volumeBarRef = useRef(null);
	const isDraggingRef = useRef(false);

	const setVolumeByEvent = useCallback((event) => {
		const volumeBarBounds = volumeBarRef.current.getBoundingClientRect();
		const barLeft = volumeBarBounds.left;
		const barWidth = volumeBarBounds.width;
		audio.volume = Math.min(Math.max((event.clientX - barLeft) / barWidth, 0), 1);
	}, [audio]);

	const handleOnMouseDown = useCallback((event) => {
		event.preventDefault();
		if (event.button !== 0) return;
		isDraggingRef.current = true;
		setVolumeByEvent(event);
	}, [setVolumeByEvent]);

	const handleOnMouseMove = useCallback((event) => {
		if (!isDraggingRef.current) return;
		setVolumeByEvent(event);
	}, [setVolumeByEvent]);

	const handleOnMouseUp = useCallback(() => {
		isDraggingRef.current = false;
	}, []);

	useEffect(() => {
		if(isDraggingRef.current) return;

		document.addEventListener('mousemove', handleOnMouseMove);
		document.addEventListener('mouseup', handleOnMouseUp);
		return () => {
			document.removeEventListener('mousemove', handleOnMouseMove);
			document.removeEventListener('mouseup', handleOnMouseUp);
		};
	}, [handleOnMouseMove, handleOnMouseUp]);

	return (
		<div ref={volumeBarRef} className="wpsap-volume-bar" onMouseDown={handleOnMouseDown} >
			<div className="wpsap-volume-level" style={{ width: isMuted ? 0 : `${volume * 100}%` }} />
		</div>
	);
};

export default VolumeSeekBar;