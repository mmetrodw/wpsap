import { usePlayerStore } from "../store/usePlayerStore";
import { audioController } from "./audioController";

const isConsole = false;

export function bindAudioEvents(audio) {

	audio.onabort = () => {
		if(isConsole) console.log("[AUDIO] onabort");
		usePlayerStore.setState({
			isLoading: false,
			isPlaying: false,
			allowSeeking: false
		});
	};

	audio.oncanplay = () => {
		if(isConsole) console.log("[AUDIO] oncanplay");
		usePlayerStore.setState({
			isLoading: false,
			allowSeeking: true
		});
	};

	audio.oncanplaythrough = () => {
		if(isConsole) console.log("[AUDIO] oncanplaythrough");
		const isAutoPlay = usePlayerStore.getState().isAutoPlay;

		usePlayerStore.setState({
			isLoading: false,
			allowSeeking: true
		});

		// Start Playing if autoplay is enabled
		if (isAutoPlay) {
			if(isConsole) console.log("[AUDIO] autoplay triggered");
			audioController.play();
		}
	};

	audio.ondurationchange = () => {
		if(isConsole) console.log("[AUDIO] ondurationchange", audio.duration);
		usePlayerStore.setState({
			duration: audio.duration,
			allowSeeking: true
		});
	};

	audio.onemptied = () => {
		if(isConsole) console.log("[AUDIO] onemptied");
		usePlayerStore.setState({
			allowSeeking: false
		});
	};

	audio.onended = () => {
		if(isConsole) console.log("[AUDIO] onended");
		audioController.next();
	};

	audio.onerror = (e) => {
		console.error("[AUDIO] onerror", e);
		// Define error messages for different error codes
		const errorCodes = {
			1: 'The user canceled the audio.',
			2: 'A network error occurred while fetching the audio.',
			3: 'An error occurred while decoding the audio.',
			4: 'The audio is missing or is in a format not supported by your browser.',
			default: 'An unknown error occurred.'
		};
		
		const errorCode = errorCodes[audio.error.code] || errorCodes['default'];

		usePlayerStore.setState({
			allowSeeking: false,
			isLoading: false,
			isPlaying: false,
			isAutoPlay: false
		});

		usePlayerStore.setState({
			isError: true,
			isErrorDismissible: true,
			errorText: {
				heading: 'Audio Error',
				subheading: errorCode
			}
		});
	};

	audio.onloadstart = () => {
		if(isConsole) console.log("[AUDIO] onloadstart");
		usePlayerStore.setState({
			isLoading: true,
			allowSeeking: false
		});
	};

	audio.onloadeddata = () => {
		if(isConsole) console.log("[AUDIO] onloadeddata");
		usePlayerStore.setState({
			isLoading: false,
			allowSeeking: true
		});
	};

	audio.onloadedmetadata = () => {
		if(isConsole) console.log("[AUDIO] onloadedmetadata", audio.duration);
		usePlayerStore.setState({
			duration: audio.duration,
			allowSeeking: true,
			isLoading: false
		});
	};

	audio.onpause = () => {
		if(isConsole) console.log("[AUDIO] onpause");
		usePlayerStore.setState({
			isPlaying: false
		});
	};

	audio.onplay = () => {
		if(isConsole) console.log("[AUDIO] onplay");
		usePlayerStore.setState({
			isPlaying: true,
			allowSeeking: true
		});
	};

	audio.onplaying = () => {
		if(isConsole) console.log("[AUDIO] onplaying");
		usePlayerStore.setState({
			isPlaying: true,
			allowSeeking: true,
			isAutoPlay: true
		});
	};

	audio.onprogress = () => {
		if(isConsole) console.log("[AUDIO] onprogress", audio.buffered);
		let buffered = 0;
		if(audio.buffered.length) {
			buffered = audio.buffered.end(audio.buffered.length - 1);
		}
		usePlayerStore.setState({
			buffered: buffered
		});
	};

	audio.onseeking = () => {
		if(isConsole) console.log("[AUDIO] onseeking");
		usePlayerStore.setState({
			isLoading: true,
			allowSeeking: false
		});
	};

	audio.onseeked = () => {
		if(isConsole) console.log("[AUDIO] onseeked");
		usePlayerStore.setState({
			isLoading: false,
			allowSeeking: true
		});
	};

	audio.onstalled = () => {
		if(isConsole) console.log("[AUDIO] onstalled");
		usePlayerStore.setState({
			isLoading: true,
			allowSeeking: false
		});
	};

	audio.onsuspend = () => {
		if(isConsole) console.log("[AUDIO] onsuspend");
	};

	audio.ontimeupdate = () => {
		const isSeeking = usePlayerStore.getState().isSeeking;
		if(isConsole) console.log("[AUDIO] ontimeupdate", audio.currentTime);
		if(isSeeking) return;
		usePlayerStore.setState({
			currentTime: audio.currentTime
		});
	};

	audio.onvolumechange = () => {
		if(isConsole) console.log("[AUDIO] onvolumechange", { muted: audio.muted, volume: audio.volume });
		usePlayerStore.setState({
			isMuted: audio.muted,
			volume: audio.volume
		});
	};

	audio.onwaiting = () => {
		if(isConsole) console.log("[AUDIO] onwaiting");
		usePlayerStore.setState({
			isLoading: true,
			allowSeeking: false
		});
	};
}