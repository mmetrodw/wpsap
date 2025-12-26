const wpsapSettings = {
	skin: 'horizontal',
	theme: 'custom',
	rounded: false,
	showCover: true,
	showRepeatButton: true,
	showShuffleButton: true,
	showPlaylist: true,
	enablePlaylistScroll: true,
	scrollThresholdTracks: 5,
	volume: .75,
	style: {
		player: {
			background: '#F4FAFF',
			trackTitle: '#191716',
			seekBar: {
				track: '#191716',
				buffered: '#2B2827',
				progress: '#86AD34',
				timestamps: '#F4FAFF',
			},
			button: {
				ripple: '#86AD34',
				default: '#191716',
				hover: '#9DC743',
				pressed: '#86AD34',
			},
			volumeBar: {
				track: '#191716',
				level: '#86AD34',
			},
			loader: {
				background: '#191716',
				color: '#9DC743',
			},
		},
		playlist: {
			default: {
				background: '#191716',
				color: '#F4FAFF',
				divider: '#2B2827'
			},
			hover: {
				background: '#363230',
				color: '#F4FAFF',
				divider: '#413C3A'
			},
			current: {
				background: '#2B2827',
				color: '#9DC743',
				divider: '#9DC743'
			},
			scrollbar: {
				track: '#161412',
				thumb: '#F4FAFF'
			},
		},
	},
};