import { useEffect, useLayoutEffect, useState } from 'react';

import { usePlayerStore } from '../store/usePlayerStore';
import { bindAudioEvents } from "../audio/audioEvents";
import { audioController } from "../audio/audioController";

import PlayerSkeleton from './PlayerSkeleton';
import PlayerInitError from './PlayerInitError';
import Player from './Player'
import Playlist from './Playlist';

import PlayerStoreDebugger from './PlayerStoreDebugger'
import isMobileDevice from '../utils/isMobileDevice';
import classNames from '../utils/classNames';
import generateCssVariables from '../utils/generateCssVariables';

import '../styles/App.css'
import '../styles/Skin.css'

const SAPWPAPP = ({ settings = null, playlistId = null, userCustomSettings = null }) => {
	const playlist = usePlayerStore(state => state.playlist);
	const setPlaylist = usePlayerStore((state) => state.setPlaylist);
	const updateSettings = usePlayerStore((state) => state.updateSettings);
	const isMobile = usePlayerStore(state => state.isMobile);
	const setIsMobile = usePlayerStore(state => state.setMobile);
	const setPlaylistOpen = usePlayerStore(state => state.setPlaylistOpen);
	const audioRef = usePlayerStore(state => state.audioRef);
	const skin = usePlayerStore(state => state.skin);
	const rounded = usePlayerStore(state => state.rounded);
	const style = usePlayerStore(state => state.style);
	const isError = usePlayerStore(state => state.isError);
	const setError = usePlayerStore(state => state.setError);
	const setErrorText = usePlayerStore(state => state.setErrorText);
	const setErrorDismissible = usePlayerStore(state => state.setErrorDismissible);

	const [isInitialized, setInitialized] = useState(false);

	useLayoutEffect(() => {
		const mergedSettings = {
			...(settings || {}),
			...(userCustomSettings || {})
		};

		updateSettings(mergedSettings);
		setIsMobile(isMobileDevice());
		setPlaylistOpen(
			userCustomSettings?.showPlaylist ?? settings.showPlaylist
		);
	}, [settings, userCustomSettings]);

	const normalizePlaylist = (playlist) => {
		const defaultArtist = 'Unknown Artist';
		const defaultTitle = 'Untitled Track';

		try {
			return playlist.map((item, index) => {
				const { audio, artist, title, cover, ...rest } = item;

				if (!audio || !audio.trim()) {
					throw new Error(`Track #${index + 1} "${title?.trim() || defaultTitle}" has no valid audio`);
				}

				return {
					...rest,
					audio,
					artist: artist?.trim() || defaultArtist,
					title: title?.trim() || defaultTitle,
					cover: cover?.trim() || null,
				};
			});
		} catch (err) {
			setError(true);
			setErrorText({ heading: 'Playlist Error', subheading: err.message });
			setErrorDismissible(false);
			setInitialized(true);
			return null;
		}
	};

	useEffect(() => {
		if (!playlistId) {
			setError(true);
			setErrorText({ heading: "No playlist selected.", subheading: "Select a playlist to continue." });
			setErrorDismissible(false);
			setInitialized(true);
			return;
		}

		const fetchData = async () => {
			try {
				const response = await fetch(`http://192.168.0.248/wordpress/wp-json/sap-api/v1/playlist/${playlistId}`);
				if (!response.ok) throw new Error("Failed to fetch player data");

				const data = await response.json();

				if (!data?.items?.length) {
					setError(true);
					setErrorText({ heading: "No playlist found", subheading: "We couldn't locate a playlist. Check your selection and try again." });
					setErrorDismissible(false);
					setInitialized(true);
					return;
				}

				const normalizedPlaylist = normalizePlaylist(data.items);
				if (!normalizedPlaylist) return;

				setPlaylist(normalizedPlaylist);
				bindAudioEvents(audioRef);

				audioRef.volume = usePlayerStore.getState().volume;
				audioRef.preload = usePlayerStore.getState().preload;
				audioController.load();
				setInitialized(true);
			} catch (err) {
				setError(true);
				setErrorText({ heading: "Failed to fetch player data", subheading: "Please try again later." });
				setErrorDismissible(false);
				setInitialized(true);
			}
		};

		fetchData();
	}, [playlistId]);
	if (!isInitialized) return <PlayerSkeleton />;
	if (isError) return <PlayerInitError />;

	return (
		<>
			<div
				className={ classNames(
					['wpsap-wrapper', isMobile ? `wpsap-vertical-skin` : `wpsap-${skin}-skin`],
					{ 'wpsap-rounded-skin': rounded }) }
				style={generateCssVariables(style)}
			>
				<Player />
				{playlist?.length > 1 && <Playlist />}
			</div>
			ЗАБУВ ДОДАТИ КОНПКИ СКАЧАТИ ТА КУПИТИ ДЛЯ ВИПАДКУ КОЛИ У НАС ЛИШЕ ОДИН ТРЕК!
			налаштування передаємо одразу в плеєр через гет опшен localize_script , потім кастомні, і це все оновлюємо, потім заносимо в стор, так ми отримаємо кольори і ввсе що необхідно. потім скелетон і фетчимо плейліст.
			подумати над скелетоном при ініциалізації, позбутися album.artist\ccover з налаштувань, це має бути при створені плейліста, подумати як.
			що буде якщо трек з плейліста видалили? не робити в створені плейліста клонування.
			<PlayerStoreDebugger />
		</>
	);
};

export default SAPWPAPP;