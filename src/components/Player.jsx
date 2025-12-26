import { usePlayerStore } from '../store/usePlayerStore';

import PlayerCover from './PlayerCover';
import PlayerHeader from './PlayerHeader';
import {
	PlaybackButton,
	PrevButton,
	RepeatButton,
	NextButton,
	ShuffleButton,
	VolumeButton,
	PlaylistButton,
	DownloadButton,
	BuyButton
} from './PlayerButtons';

import PlayerSeekBar from './PlayerSeekBar';
import VolumeSeekBar from './PlayerVolumeSeekBar';

const Player = () => {
	const showRepeatButton = usePlayerStore(state => state.showRepeatButton);
	const showShuffleButton = usePlayerStore(state => state.showShuffleButton);
	const isMobile = usePlayerStore(state => state.isMobile);
	const playlist = usePlayerStore(state => state.playlist);

	return (
		<div className="wpsap-player-wrapper">
			<PlayerCover />
			<div className="wpsap-player-controls">
				<PlayerHeader />
				<div className="wpsap-player-body">
					<PlaybackButton />
					<PlayerSeekBar />
					{playlist?.length > 1 && <PrevButton />}
					{showRepeatButton  && playlist.length > 1 &&  <RepeatButton />}
					{playlist?.length > 1 && <NextButton />}
					{showShuffleButton && playlist.length > 2 && <ShuffleButton />}
				</div>
				<div className="wpsap-player-footer">
					{!isMobile && (
						<div className="wpsap-volume-panel">
							<VolumeButton />
							<VolumeSeekBar />
						</div>
					)}
					{playlist?.length > 1 && <PlaylistButton />}
				</div>
			</div>
		</div>
	);
};

export default Player;