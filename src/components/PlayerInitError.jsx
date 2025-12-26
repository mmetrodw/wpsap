import { usePlayerStore } from '../store/usePlayerStore';
import classNames from '../utils/classNames';
import generateCssVariables from '../utils/generateCssVariables';
import { CloseIcon } from './PlayerIcons';

const PlayerInitError = () => {
	const isMobile = usePlayerStore(state => state.isMobile);
	const skin = usePlayerStore(state => state.skin);
	const rounded = usePlayerStore(state => state.rounded);
	const style = usePlayerStore(state => state.style);
	const setError = usePlayerStore(state => state.setError);
	const errorText = usePlayerStore(state => state.errorText);
	const setErrorText = usePlayerStore(state => state.setErrorText);
	const isErrorDismissible = usePlayerStore(state => state.isErrorDismissible);
	const setErrorDismissible = usePlayerStore(state => state.setErrorDismissible);

	const handleCloseError = () => {
		setError(false);
		setErrorText({ heading: '', subheading: '' });
		setErrorDismissible(false);
	}

	return (
		<div
			className={ classNames(
				['wpsap-wrapper', 'wpsap-error-wrapper', isMobile ? `wpsap-vertical-skin` : `wpsap-${skin}-skin`],
				{ 'wpsap-rounded-skin': rounded }) }
			style={generateCssVariables(style)}
		>
			{isErrorDismissible && <button className="wpsap-player-button wpsap-player-button-error-close" onClick={handleCloseError}><CloseIcon /></button>}
			<div className="wpsap-error-heading">{errorText.heading}</div>
			<div className="wpsap-error-subheading">{errorText.subheading}</div>
		</div>
	);
};

export default PlayerInitError;