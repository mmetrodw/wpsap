import { create } from 'zustand';
import isMobileDevice from '../utils/isMobileDevice';

export const usePlayerStore = create((set, get) => ({
	skin: 'horizontal',
	theme: 'custom',
	rounded: false,
	showCover: true,
	showRepeatButton: true,
	showShuffleButton: true,
	showPlaylist: true,
	enablePlaylistScroll: false,
	scrollThresholdTracks: 5,
	volume: 1,
	preload: 'metadata',
	style: {
		player: {
			background: '#F3F4FE',
			trackTitle: '#363849',
			seekBar: {
				track: '#363849',
				buffered: 'rgba(255,255,255,0.15)',
				progress: '#5a66cb',
				timestamps: '#F3F4FE',
			},
			buttons: {
				ripple: '#5a66cb',
				default: '#363849',
				hover: '#5a66cb',
				pressed: '#5a66cb',
			},
			volumeBar: {
				track: '#363849',
				level: '#5a66cb',
			},
			loader: {
				background: '#363849',
				color: '#F3F4FE',
			},
		},
		playlist: {
			default: { background: '#363849', color: '#F3F4FE', divider: 'rgba(255,255,255,0.25)' },
			hover: { background: '#5a66cb', color: '#F3F4FE', divider: 'rgba(255,255,255,0.25)' },
			current: { background: '#5a66cb', color: '#F3F4FE', divider: 'rgba(255,255,255,0.25)' },
			scrollbar: { track: '#363849', thumb: '#F3F4FE' },
		},
	},

	audioRef: new Audio,
	playlist: [],
	playlistOrderList: [],
	currentTrackIndex: 0,
	currentTime: 0,
	duration: 0,
	buffered: 0,

	isLoading: true,
	isMobile: isMobileDevice(),
	isAutoPlay: false,
	isPlaying: false,
	isRepeatMode: false,
	isShuffleMode: false,
	isPlaylistOpen: true,
	isMuted: false,
	isSeeking: false,
	isError: false,
	isErrorDismissible: false,
	errorText: {heading: '', subheading: ''},
	allowSeeking: false,

	updateSettings: (settings) => {
		const simpleFields = [
			'skin', 'theme', 'rounded', 'showCover', 'showRepeatButton', 'showShuffleButton',
			'showPlaylist', 'enablePlaylistScroll', 'scrollThresholdTracks', 'volume', 'preload'
		];

		set((state) => {
			const newState = {};

			simpleFields.forEach((key) => {
				if (key in settings) newState[key] = settings[key];
			});

			if (settings?.style && typeof settings.style === 'object') {
				newState.style = deepMerge({ ...state.style }, settings.style);
			}

			return newState;
		});
	},

	setAudioRef: (audioRef) => set({ audioRef }),
	setPlaylist: (playlist) => set({ playlist }),
	setPlaylistOrderList: (playlistOrderList) => set({ playlistOrderList }),
	setCurrentTrackIndex: (currentTrackIndex) => set({ currentTrackIndex }),
	setCurrentTime: (currentTime) => set({ currentTime }),
	setDuration: (duration) => set({ duration }),
	setBuffered: (buffered) => set({ buffered }),

	setLoading: (isLoading) => set({ isLoading }),
	setMobile: (isMobile) => set({ isMobile }),
	setAutoPlay: (isAutoPlay) => set({ isAutoPlay }),
	setPlaying: (isPlaying) => set({ isPlaying }),
	setRepeatMode: (isRepeatMode) => set({ isRepeatMode }),
	setShuffleMode: (isShuffleMode) => set({ isShuffleMode }),
	setPlaylistOpen: (isPlaylistOpen) => set({ isPlaylistOpen }),
	setMuted: (isMuted) => set({ isMuted }),
	setSeeking: (isSeeking) => set({ isSeeking }),
	setError: (isError) => set({ isError }),
	setErrorDismissible: (isErrorDismissible) => set({ isErrorDismissible }),
	setErrorText: (errorText) => set({ errorText }),
	setAllowSeeking: (allowSeeking) => set({ allowSeeking }),
}));

function deepMerge(target, source) {
  for (const key in source) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key])
    ) {
      target[key] = deepMerge(target[key] ? { ...target[key] } : {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}