import { useEffect, useState } from "react";
import { usePlayerStore } from "../store/usePlayerStore";
import { audioController } from "../audio/audioController";
import PlaylistScrollbar from "./PlaylistScrollbar";
import {
	DownloadButton,
	BuyButton
} from './PlayerButtons';

import classNames from "../utils/classNames";

const PLAYLIST_ITEM_HEIGHT = 32;

const Playlist = () => {
	const playlist = usePlayerStore((state) => state.playlist);
	const currentTrackIndex = usePlayerStore((state) => state.currentTrackIndex);
	const setCurrentTrackIndex = usePlayerStore((state) => state.setCurrentTrackIndex);
	const isLoading = usePlayerStore(state => state.isLoading);
	const isPlaying = usePlayerStore((state) => state.isPlaying);
	const isPlaylistOpen = usePlayerStore((state) => state.isPlaylistOpen);
	const enablePlaylistScroll = usePlayerStore((state) => state.enablePlaylistScroll);
	const scrollThresholdTracks = usePlayerStore((state) => state.scrollThresholdTracks);
	const [playlistHeight, setPlaylistHeight] = useState(0);

	const handleTrackClick = (index) => {
		setCurrentTrackIndex(index);
		audioController.load();
		audioController.play();
	};

	useEffect(() => {
		if(isPlaylistOpen) {
			if(enablePlaylistScroll && playlist.length > scrollThresholdTracks) {
				setPlaylistHeight(scrollThresholdTracks * PLAYLIST_ITEM_HEIGHT);
			} else {
				setPlaylistHeight(playlist.length * PLAYLIST_ITEM_HEIGHT);
			}
		} else {
			setPlaylistHeight(0);
		}
	}, [isPlaylistOpen]);

	const PlaylistContent = (
		<div className="wpsap-playlist">
			{playlist.map((track, index) => (
				<div
					key={index}
					className={classNames("wpsap-playlist-item", {
						"wpsap-current": currentTrackIndex === index,
						"wpsap-playing": isPlaying && currentTrackIndex === index,
						"wpsap-loading": isLoading && currentTrackIndex === index,
					})}
					onClick={() => handleTrackClick(index)}
				>
					<div className="wpsap-playlist-item-status">
						<div className="wpsap-playlist-item-status-bar"></div>
						<div className="wpsap-playlist-item-status-bar"></div>
						<div className="wpsap-playlist-item-status-bar"></div>
					</div>
					<div className="wpsap-playlist-item-track" title={`${track.artist} - ${track.title}`}>
						<b>{track.artist}</b> - {track.title}
					</div>
					{(track.dwn || track.buy) && (
						<div className="wpsap-playlist-item-options" onClick={(e) => e.stopPropagation()}>
							{track.dwn && <DownloadButton link={track.dwn} />}
							{track.buy && <BuyButton link={track.buy} />}
						</div>
					)}
				</div>
			))}
		</div>
	);

	return (
		<div className={classNames(
				"wpsap-playlist-wrapper", 
				{ "wpsap-playlist-with-scrollbar": enablePlaylistScroll && playlist.length > scrollThresholdTracks }
			)}
			style={{ height: `${playlistHeight}px` }}
			>
			{enablePlaylistScroll && playlist.length > scrollThresholdTracks ? (
				<PlaylistScrollbar currentTrackIndex={currentTrackIndex} trackHeight={PLAYLIST_ITEM_HEIGHT}>{PlaylistContent}</PlaylistScrollbar>
			) : (
				PlaylistContent
			)}
		</div>
	)
};

export default Playlist;