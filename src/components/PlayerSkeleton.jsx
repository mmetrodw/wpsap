import { usePlayerStore } from '../store/usePlayerStore';

import classNames from '../utils/classNames';
import generateCssVariables from '../utils/generateCssVariables';

const PlayerSkeleton = () => {
	const isMobile = usePlayerStore(state => state.isMobile);
	const skin = usePlayerStore(state => state.skin);
	const rounded = usePlayerStore(state => state.rounded);
	const style = usePlayerStore(state => state.style);

	return (
		<div
			className={ classNames(
				['wpsap-wrapper', 'wpsap-skeleton-wrapper', isMobile ? `wpsap-vertical-skin` : `wpsap-${skin}-skin`],
				{ 'wpsap-rounded-skin': rounded }) }
			style={generateCssVariables(style)}
		>
			<div className="wpsap-player-wrapper">
				<div className="wpsap-cover-wrapper"></div>
				<div className="wpsap-player-controls">
					<div className="wpsap-player-header">
						<div className="wpsap-player-current-track"></div>
					</div>
					<div className="wpsap-player-body">
						<div className="wpsap-player-button wpsap-playback-button"></div>
						<div className="wpsap-player-seek-bar"></div>
						<div className="wpsap-player-button wpsap-prev-button"></div>
						<div className="wpsap-player-button wpsap-repeat-button"></div>
						<div className="wpsap-player-button wpsap-next-button"></div>
						<div className="wpsap-player-button wpsap-shuffle-button"></div>
					</div>
					<div className="wpsap-player-footer">
						<div className="wpsap-player-button"></div>
						<div className="wpsap-player-button"></div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PlayerSkeleton;