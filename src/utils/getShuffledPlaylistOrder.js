// Generates a shuffled order of track indices for a playlist,
// excluding the currently playing track
const getShuffledPlaylistOrder = (playlist, currentTrackIndex) => {
	// Array to store indices of tracks except the current one
	const array = [];

	// Collect all track indices except the current track index
	for (let i = 0; i < playlist.length; i++) {
		if (i !== currentTrackIndex) {
			array.push(i);
		}
	}

	// Shuffle the array using the Fisher–Yates algorithm
	for (let i = array.length - 1; i > 0; i--) {
		// Pick a random index from 0 to i (inclusive)
		const j = Math.floor(Math.random() * (i + 1));
		// Swap the elements at positions i and j
		[array[i], array[j]] = [array[j], array[i]];
	}

	// If the shuffled order is long enough and still sequential,
	// regenerate the shuffle to avoid predictable order
	if (array.length > 2 && isSequential(array)) {
		return getShuffledPlaylistOrder(playlist, currentTrackIndex);
	}

	// Return the final shuffled order
	return array;
};

// Checks whether the array values form a strictly sequential order
const isSequential = (arr) => {
	// Sequences shorter than 3 elements are ignored
	if (arr.length < 3) return false;

	// Verify that each element increments by 1 from the previous one
	for (let i = 1; i < arr.length; i++) {
		if (arr[i] !== arr[i - 1] + 1) return false;
	}

	// All elements are sequential
	return true;
};

export default getShuffledPlaylistOrder;