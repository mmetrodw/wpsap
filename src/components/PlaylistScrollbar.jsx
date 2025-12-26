import { useRef, useState, useEffect } from 'react'

const PlaylistScrollbar = ({ children, currentTrackIndex, trackHeight }) => {
	const contentRef = useRef(null);
	const scrollTrackRef = useRef(null);
	const scrollThumbRef = useRef(null);
	const observer = useRef(null);

	const [thumbHeight, setThumbHeight] = useState(30);
	const [isDragging, setIsDragging] = useState(false);
	const [scrollStartPosition , setScrollStartPosition] = useState(false);
	const [initialContentScrollTop, setInitialContentScrollTop] = useState(0);

	const handleResize = () => {
		const { clientHeight: trackSize } = scrollTrackRef.current;
		const { clientHeight: contentVisible, scrollHeight: contentTotalHeight } = contentRef.current;
		setThumbHeight(Math.max((contentVisible / contentTotalHeight) * trackSize, 30));
	};

	const handleThumbPosition = () => {
		if (!contentRef.current || !scrollTrackRef.current || !scrollThumbRef.current) {
			return;
		}

		const { scrollTop: contentTop, scrollHeight: contentHeight } = contentRef.current;
		const { clientHeight: trackHeight } = scrollTrackRef.current;

		let newTop = (contentTop / contentHeight) * trackHeight;
		newTop = Math.min(newTop, trackHeight - thumbHeight);

		const thumb = scrollThumbRef.current;
		requestAnimationFrame(() => {
			thumb.style.top = `${newTop}px`;
		});
	};

	useEffect(() => {
		if (contentRef.current) {
			const content = contentRef.current;

			observer.current = new ResizeObserver(() => {
				handleResize();
			});
			observer.current.observe(content);

			content.addEventListener('scroll', handleThumbPosition);

			return () => {
				observer.current?.unobserve(content);
				content.removeEventListener('scroll', handleThumbPosition);
			};
		}
	}, []);

	const handleThumbMousedown = (e) => {
		e.preventDefault();
		e.stopPropagation();
		setScrollStartPosition(e.clientY);
		if (contentRef.current) {
			setInitialContentScrollTop(contentRef.current.scrollTop);
		}
		setIsDragging(true);
	};

	const handleThumbMouseup = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (isDragging) {
			setIsDragging(false);
		}
	};

	const handleThumbMousemove = (e) => {
		if (contentRef.current) {
			e.preventDefault();
			e.stopPropagation();
			if (isDragging) {
				const {scrollHeight: contentScrollHeight, clientHeight: contentClientHeight} = contentRef.current;
				const deltaY = (e.clientY - scrollStartPosition) * (contentClientHeight / thumbHeight);
				const newScrollTop = Math.min(initialContentScrollTop + deltaY, contentScrollHeight - contentClientHeight);
				contentRef.current.scrollTop = newScrollTop;
			}
		}
	};

	useEffect(() => {
		document.addEventListener('mousemove', handleThumbMousemove);
		document.addEventListener('mouseup', handleThumbMouseup);
		return () => {
			document.removeEventListener('mousemove', handleThumbMousemove);
			document.removeEventListener('mouseup', handleThumbMouseup);
		};
	}, [handleThumbMousemove, handleThumbMouseup]);

	const handleTrackClick = (e) => {
		e.preventDefault();
		e.stopPropagation();
		const { current: track } = scrollTrackRef;
		const { current: content } = contentRef;
		if (track && content) {
			const rect = e.target.getBoundingClientRect();
			const trackTop = rect.top;
			const thumbOffset = -(thumbHeight / 2);
			const clickRatio = (e.clientY - trackTop + thumbOffset) / track.clientHeight;
			const scrollAmount = Math.floor(clickRatio * content.scrollHeight);
			content.scrollTo({
				top: scrollAmount,
				behavior: 'smooth',
			});
		}
	};

useEffect(() => {
	if (!contentRef.current) return;

	const content = contentRef.current;
	const visibleHeight = content.clientHeight;

	// Визначаємо індекси першого і останнього видимого треку
	const firstVisibleIndex = Math.floor(content.scrollTop / trackHeight);
	const visibleCount = Math.ceil(visibleHeight / trackHeight); // використовуємо ceil для частково видимих треків
	const lastVisibleIndex = firstVisibleIndex + visibleCount - 1;

	// Якщо трек вище видимої області → скрол вгору
	if (currentTrackIndex < firstVisibleIndex) {
		content.scrollTo({ top: currentTrackIndex * trackHeight, behavior: 'smooth' });
	} 
	// Якщо трек нижче видимої області → скрол вниз
	else if (currentTrackIndex > lastVisibleIndex) {
		content.scrollTo({
			top: (currentTrackIndex - visibleCount + 1) * trackHeight,
			behavior: 'smooth'
		});
	}
}, [currentTrackIndex, trackHeight]);


	return (
		<>
			<div className="wpsap-playlist-content" ref={contentRef}>
				{children}
			</div>
			<div className="wpsap-scrollbar-wrapper">
				<div className="wpsap-scrollbar-track-and-thumb">
					<div
						className="wpsap-scrollbar-track"
						ref={scrollTrackRef}
						onClick={handleTrackClick}
						style={{ cursor: isDragging ? 'grabbing' : undefined }}
					></div>
					<div
						className="wpsap-scrollbar-thumb"
						ref={scrollThumbRef}
						onMouseDown={handleThumbMousedown}
						style={{
							height: `${thumbHeight}px`,
							cursor: isDragging ? 'grabbing' : 'grab',
						}}
					></div>
				</div>
			</div>
		</>
	);
};

export default PlaylistScrollbar;