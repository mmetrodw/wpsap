import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/index.css'
import SAPWPAPP from '@/components/PlayerApp'

const settingsFromDB = {
	skin: 'horizontal',
	theme: 'custom',
	rounded: false,
	showCover: true,
	showRepeatButton: true,
	showShuffleButton: true,
	showPlaylist: true,
	enablePlaylistScroll: false,
	scrollThresholdTracks: 5,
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
			buttons: {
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

const userCustomSettings = {
	skin: 'horizontal',
	rounded: false,
	enablePlaylistScroll: true,
	scrollThresholdTracks: 5,
};

createRoot(document.getElementById('app')).render(
  <StrictMode>
    <SAPWPAPP settings={settingsFromDB} playlistId={1} userCustomSettings={userCustomSettings} />
  </StrictMode>,
);