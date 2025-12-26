import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePlayerStore } from '../store/usePlayerStore.jsx';
import formatTime from '../utils/formatTime';
import classNames from '../utils/classNames.js';

const OFFSET = 4;

const PlayerSeekBar = () => {
	// Store selectors
	const isLoading = usePlayerStore((s) => s.isLoading);
	const isSeeking = usePlayerStore((s) => s.isSeeking);
	const setSeeking = usePlayerStore((s) => s.setSeeking);
	const allowSeeking = usePlayerStore((s) => s.allowSeeking);
	const currentTime = usePlayerStore((s) => s.currentTime);
	const setCurrentTime = usePlayerStore((s) => s.setCurrentTime);
	const duration = usePlayerStore((s) => s.duration);
	const buffered = usePlayerStore((s) => s.buffered);
	const audio = usePlayerStore((s) => s.audioRef);

	// Refs
	const seekBarRef = useRef(null);
	const currentTimeRef = useRef(null);
	const durationRef = useRef(null);
	
	// Local state
	const [localTime, setLocalTime] = useState(0);
	const [positions, setPositions] = useState({ current: OFFSET, duration: OFFSET });
	const [withTransition, setWithTransition] = useState(false);

	// Calculate seek position from event
	const calculateSeekPosition = useCallback((event) => {
		const e = event.touches?.[0] || event;
		const seekBar = seekBarRef.current;
		const currentTimeEl = currentTimeRef.current;
		const durationEl = durationRef.current;

		if (!seekBar || !duration || !currentTimeEl || !durationEl) return null;

		const { left, width } = seekBar.getBoundingClientRect();
		const offset = e.clientX - left;
		const ratio = Math.min(Math.max(offset / width, 0), 1);

		return {
			time: ratio * duration,
			positions: ratio > 0 && ratio < 1 ? {
				current: offset - currentTimeEl.offsetWidth - OFFSET,
				duration: width - offset - durationEl.offsetWidth - OFFSET
			} : { current: OFFSET, duration: OFFSET }
		};
	}, [duration]);

	// Update seek position
	const updateSeekPosition = useCallback((event) => {
		const result = calculateSeekPosition(event);
		if (result) {
			setLocalTime(result.time);
			setPositions(result.positions);
		}
	}, [calculateSeekPosition]);

	// Finalize seeking
	const finalizeSeeking = useCallback(() => {
		if (audio) audio.currentTime = localTime;
		setCurrentTime(localTime);
		setSeeking(false);
		setWithTransition(true);
		setPositions({ current: OFFSET, duration: OFFSET });
	}, [audio, localTime, setCurrentTime, setSeeking]);

	// Mouse handlers
	const handleMouseDown = useCallback((event) => {
		if (event.button !== 0 || !allowSeeking) return;
		event.preventDefault();
		setSeeking(true);
		updateSeekPosition(event);
	}, [allowSeeking, setSeeking, updateSeekPosition]);

	const handleMouseMove = useCallback((event) => {
		if (isSeeking) updateSeekPosition(event);
	}, [isSeeking, updateSeekPosition]);

	// Touch handlers
	const handleTouchStart = useCallback((event) => {
		if (!allowSeeking) return;
		event.preventDefault();
		setSeeking(true);
		updateSeekPosition(event);
	}, [allowSeeking, setSeeking, updateSeekPosition]);

	const handleTouchMove = useCallback((event) => {
		if (isSeeking) updateSeekPosition(event);
	}, [isSeeking, updateSeekPosition]);

	const handleTransitionEnd = useCallback(() => {
		setWithTransition(false);
	}, []);

	// Event listeners for seeking
	useEffect(() => {
		if (!isSeeking) return;

		const handleMouseUp = finalizeSeeking;
		const handleTouchEnd = finalizeSeeking;

		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
		document.addEventListener('touchmove', handleTouchMove, { passive: false });
		document.addEventListener('touchend', handleTouchEnd);
		
		return () => {
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
			document.removeEventListener('touchmove', handleTouchMove);
			document.removeEventListener('touchend', handleTouchEnd);
		};
	}, [isSeeking, handleMouseMove, handleTouchMove, finalizeSeeking]);

	// Computed values
	const displayTime = isSeeking ? localTime : currentTime;
	const progressWidth = duration ? (displayTime / duration) * 100 : 0;
	const bufferedWidth = duration ? (buffered / duration) * 100 : 0;
	const hideOffset = isLoading ? '100%' : '0%';
	
	const styles = useMemo(() => ({
		loader: { opacity: isLoading ? 1 : 0 },
		buffer: { width: `${bufferedWidth}%`, opacity: bufferedWidth < 100 ? 1 : 0 },
		progress: { width: `${progressWidth}%` },
		currentTime: { transform: `translateX(-${hideOffset})`, left: `${positions.current}px` },
		duration: { transform: `translateX(${hideOffset})`, right: `${positions.duration}px` }
	}), [isLoading, bufferedWidth, progressWidth, hideOffset, positions]);

	const timestampClass = classNames("wpsap-player-seek-bar-current-time", { 
		'wpsap-player-timestamps-with-transition': withTransition 
	});

	const durationClass = classNames("wpsap-player-seek-bar-duration", { 
		'wpsap-player-timestamps-with-transition': withTransition 
	});

	return (
		<div 
			className="wpsap-player-seek-bar" 
			ref={seekBarRef} 
			onMouseDown={handleMouseDown} 
			onTouchStart={handleTouchStart}
			style={{ pointerEvents: allowSeeking ? 'auto' : 'none' }}
		>
			<div className="wpsap-player-buffered" style={styles.buffer} />
			<div className="wpsap-player-progress" style={styles.progress} />
			<div
				ref={currentTimeRef}
				className={timestampClass}
				style={styles.currentTime}
				onTransitionEnd={handleTransitionEnd}
			>
				{formatTime(displayTime)}
			</div>
			<div
				ref={durationRef}
				className={durationClass}
				style={styles.duration}
				onTransitionEnd={handleTransitionEnd}
			>
				{formatTime(duration)}
			</div>
			<div className="wpsap-player-loader" style={styles.loader}>
				<div className="wpsap-loader-dot" />
				<div className="wpsap-loader-dot" />
				<div className="wpsap-loader-dot" />
			</div>
		</div>
	);
};

export default PlayerSeekBar;