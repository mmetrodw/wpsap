import { useState, useCallback } from 'react';
import { usePlayerStore } from '../store/usePlayerStore.jsx';
import { audioController } from "../audio/audioController.js";
import classNames from '../utils/classNames.js';
import getShuffledPlaylistOrder from "../utils/getShuffledPlaylistOrder.js";
import {
	PlayIcon,
	PauseIcon,
	PrevIcon,
	RepeatIcon,
	NextIcon,
	ShuffleIcon,
	VolumeIcon,
	MutedIcon,
	PlaylistIcon,
	CloseIcon,
	DownloadIcon,
	BuyIcon
} from './PlayerIcons.jsx';

const PlayerButton = ({ 
	onClick, 
	isActive = false, 
	className = '', 
	children 
}) => {
	const [click, setClick] = useState(false);

	const handleClick = useCallback(() => {
		setClick(true);
		onClick?.();
	}, [onClick]);

	const handleAnimationEnd = useCallback(() => {
		setClick(false);
	}, []);

	return (
		<button
			className={classNames(['wpsap-player-button', className], { 'wpsap-active': isActive })}
			onClick={handleClick}
		>
			<div
				className={classNames("wpsap-player-button-ripple", { "wpsap-click": click })}
				onAnimationEnd={handleAnimationEnd}
			/>
			{children}
		</button>
	);
};

const useRounded = () => usePlayerStore(state => state.rounded);

export const PlaybackButton = () => {
	const isPlaying = usePlayerStore(state => state.isPlaying);
	const rounded = useRounded();

	const handleClick = useCallback(() => {
		if (isPlaying) {
			audioController.pause();
		} else {
			audioController.play();
		}
	}, [isPlaying]);

	return (
		<PlayerButton 
			onClick={handleClick} 
			isActive={isPlaying}
			className="wpsap-playback-button"
		>
			{isPlaying ? <PauseIcon rounded={rounded} /> : <PlayIcon rounded={rounded} />}
		</PlayerButton>
	);
};

export const PrevButton = () => {
	const rounded = useRounded();

	return (
		<PlayerButton 
			onClick={audioController.prev}
			className="wpsap-prev-button"
		>
			<PrevIcon rounded={rounded} />
		</PlayerButton>
	);
};

export const RepeatButton = () => {
	const isRepeatMode = usePlayerStore(state => state.isRepeatMode);
	const setRepeatMode = usePlayerStore(state => state.setRepeatMode);
	const rounded = useRounded();

	const handleClick = useCallback(() => {
		setRepeatMode(!isRepeatMode);
	}, [isRepeatMode, setRepeatMode]);

	return (
		<PlayerButton 
			onClick={handleClick}
			isActive={isRepeatMode}
			className="wpsap-repeat-button"
		>
			<RepeatIcon rounded={rounded} />
		</PlayerButton>
	);
};

export const NextButton = () => {
	const rounded = useRounded();

	return (
		<PlayerButton 
			onClick={audioController.next}
			className="wpsap-next-button"
		>
			<NextIcon rounded={rounded} />
		</PlayerButton>
	);
};

export const ShuffleButton = () => {
	const isShuffleMode = usePlayerStore(state => state.isShuffleMode);
	const rounded = useRounded();

	const handleClick = useCallback(() => {
		const { 
			playlist, 
			currentTrackIndex, 
			setShuffleMode, 
			setPlaylistOrderList 
		} = usePlayerStore.getState();
		
		const newShuffleMode = !isShuffleMode;
		setShuffleMode(newShuffleMode);

		if (newShuffleMode) {
			const shuffled = getShuffledPlaylistOrder(playlist, currentTrackIndex);
			setPlaylistOrderList(shuffled);
		} else {
			setPlaylistOrderList([]);
		}
	}, [isShuffleMode]);

	return (
		<PlayerButton 
			onClick={handleClick}
			isActive={isShuffleMode}
			className="wpsap-shuffle-button"
		>
			<ShuffleIcon rounded={rounded} />
		</PlayerButton>
	);
};

export const VolumeButton = () => {
	const audioRef = usePlayerStore(state => state.audioRef);
	const isMuted = usePlayerStore(state => state.isMuted);
	const setMuted = usePlayerStore(state => state.setMuted);
	const rounded = useRounded();

	const handleClick = useCallback(() => {
		audioRef.muted = !isMuted;
		setMuted(!isMuted);
	}, [isMuted, setMuted]);

	return (
		<PlayerButton 
			onClick={handleClick}
			isActive={isMuted}
		>
			{isMuted ? <MutedIcon rounded={rounded} /> : <VolumeIcon rounded={rounded} />}
		</PlayerButton>
	);
};

export const PlaylistButton = () => {
	const isPlaylistOpen = usePlayerStore(state => state.isPlaylistOpen);
	const setPlaylistOpen = usePlayerStore(state => state.setPlaylistOpen);
	const rounded = useRounded();

	const handleClick = useCallback(() => {
		setPlaylistOpen(!isPlaylistOpen);
	}, [isPlaylistOpen, setPlaylistOpen]);

	return (
		<PlayerButton 
			onClick={handleClick}
			isActive={isPlaylistOpen}
		>
			{isPlaylistOpen ? <CloseIcon rounded={rounded} /> : <PlaylistIcon rounded={rounded} />}
		</PlayerButton>
	);
};

export const DownloadButton = ({ link }) => {
	const rounded = useRounded();

	return (
		<a href={link} download className='wpsap-player-button' title='Download'>
			<DownloadIcon rounded={rounded} />
		</a>
	);
};
export const BuyButton = ({ link }) => {
	const rounded = useRounded();

	return (
		<a href={link} target='_blank' className='wpsap-player-button' title='Buy'>
			<BuyIcon rounded={rounded} />
		</a>
	);
};