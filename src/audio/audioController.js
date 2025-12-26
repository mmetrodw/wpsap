import { usePlayerStore } from "../store/usePlayerStore";
import getShuffledPlaylistOrder from "../utils/getShuffledPlaylistOrder";

const getNextShuffleIndex = (playlist, playlistOrderList, currentIndex, setPlaylistOrderList) => {
  const nextIndex = playlistOrderList[0];
  const remainingOrder = playlistOrderList.slice(1);

  setPlaylistOrderList(remainingOrder);

  if (remainingOrder.length === 0) {
    const reshuffled = getShuffledPlaylistOrder(playlist, nextIndex);
    setPlaylistOrderList(reshuffled);
  } 

  return nextIndex;
};

const changeTrack = (direction) => {
	const state = usePlayerStore.getState();
	const {
    audioRef: audio,
    playlist,
    isRepeatMode,
    isShuffleMode,
    playlistOrderList,
    currentTrackIndex,
    setPlaylistOrderList,
    setCurrentTrackIndex,
		setAutoPlay
  } = state;

	if(!audio || playlist.length === 0) return;

	let nextIndex = null;

	if(isShuffleMode) {
		nextIndex = getNextShuffleIndex(
			playlist,
			playlistOrderList,
			currentTrackIndex,
			setPlaylistOrderList
		);
	} else {
		const step = direction === 'next' ? 1 : -1;
		const candidate = currentTrackIndex + step;
		
		if(candidate >= 0 && candidate < playlist.length) {
			nextIndex = candidate;
		} else if(isRepeatMode) {
			nextIndex = direction === 'next' ? 0 : playlist.length - 1;
		} else {
			audio.pause();
			audio.currentTime = 0;
			setAutoPlay(false);
		}
	}

	if(nextIndex !== null && playlist[nextIndex]) {
		setCurrentTrackIndex(nextIndex);
		audio.src = playlist[nextIndex].audio;
		audio.load();
		audio.play();
	}
};

export const audioController = {
	load() {
		const audio = usePlayerStore.getState().audioRef;
		const playlist = usePlayerStore.getState().playlist;
		const currentTrackIndex = usePlayerStore.getState().currentTrackIndex;
		
		if (!audio) return;

		audio.src = playlist[currentTrackIndex].audio;

		if (audio.src) {
			audio.load();
		}
	},

  play() {
    const audio = usePlayerStore.getState().audioRef;
    if (!audio) return;

    audio.play();
  },

  pause() {
    const audio = usePlayerStore.getState().audioRef;
		
    if (!audio) return;

    audio.pause();
  },

  prev() {
    changeTrack("prev");
  },

	next() {
    changeTrack("next");
  },
};
