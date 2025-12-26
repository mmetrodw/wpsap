import { useEffect, useState, useMemo, memo } from "react";
import { usePlayerStore } from "../store/usePlayerStore";
import classNames from "../utils/classNames";

const PlayerCover = () => {
	const playlist = usePlayerStore((state) => state.playlist);
	const currentTrackIndex = usePlayerStore((state) => state.currentTrackIndex);
	
	const step = useMemo(() => 100 / playlist.length, [playlist.length]);
	const transform = useMemo(() => `translateY(-${currentTrackIndex * step}%)`, [currentTrackIndex, step]);
	
	return (
		<div className="wpsap-cover-wrapper">
			<div className="wpsap-coverlist" style={{ transform }}>
				{playlist.map((track, index) => (
					<Cover 
						key={track.id || index}
						current={index === currentTrackIndex} 
						cover={track.cover} 
						title={`${track.artist} - ${track.title}`} 
					/>
				))}
			</div>
		</div>
	);
};

const Cover = memo(({ cover, title, current }) => {
	const [isLoaded, setIsLoaded] = useState(false);

	useEffect(() => {
		if (!cover) {
			setIsLoaded(false);
			return;
    }
		
		setIsLoaded(false);

		const img = new Image();
		img.src = cover;
		img.onload = () => setIsLoaded(true);

		return () => {
			img.onload = null;
		};
	}, [cover]);

	return (
		<div className="wpsap-coverlist-item">
			<div className="wpsap-cover-loader">
				<div className="wpsap-loader-dot"></div>
				<div className="wpsap-loader-dot"></div>
				<div className="wpsap-loader-dot"></div>
			</div>
			<img
				src={cover}
				alt={title || "Track cover"}
				className={classNames("wpsap-cover-image", { "wpsap-cover-current": current })}
				style={{ opacity: isLoaded ? 1 : 0 }}
			/>
		</div>
	);
});

export default PlayerCover;