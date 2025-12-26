class WPSAP {
	static pauseOthersPlayers(except) {
		document.querySelectorAll('.wpsap-wrapper').forEach(el => {
			const inst = el._wpsapInstance;
			if (inst && inst.id !== except) {
				inst.pause();
			}
		});
	}

	constructor(container, playlistId = null, customSettings = {}, settings = {}) {
		const { generateUniqueId, deepMerge } = WPSAP_UTILS;

		if (container._wpsapInstance) {
			return container._wpsapInstance;
		}

		this.id = generateUniqueId();
		this.container = container;
		this.settings = deepMerge(settings, customSettings);
		this.playlistId = playlistId;
		this.audio = new Audio();
		this.uiElements = {};
		const _self = this;
		this.state = {
			_isMobile: WPSAP_UTILS.isMobileDevice(),
			_isInitialized: false,
			_isLoading: false,
			_isUserSeekingAudio: false,

			_allowSeeking: false,
			_autoplay: false,
			_currentTrackIndex: null,


			get isMobile() { return this._isMobile; },
			get isInitialized() { return this._isInitialized; },
			get isLoading() { return this._isLoading; },
			get isUserSeekingAudio() { return this._isUserSeekingAudio; },

			get allowSeeking() { return this._allowSeeking; },
			get autoplay() { return this._autoplay; },
			get currentTrackIndex() { return this._currentTrackIndex; },

			set isMobile(value) { this._isMobile = value; },
			set isInitialized(value) { this._isInitialized = value; },
			set isLoading(value) {
				_self.uiElements.playerLoader.style.opacity = value ? 1 : 0;

				(_self.uiElements.playlistItems || []).forEach((item, index) => {
					item.classList.toggle("wpsap-loading", value && this._currentTrackIndex === index);
				});

				this._isLoading = value;
			},
			set isUserSeekingAudio(value) {
				this._isUserSeekingAudio = value;
			},

			set allowSeeking(value) {
				_self.uiElements.playerSeekBar.style.pointerEvents = value ? "all" : "none";
				this._allowSeeking = value;
			},
			set autoplay(value) {
				this._autoplay = value;
			},
			set currentTrackIndex(value) {
				if(value !== this._currentTrackIndex) {
					this._currentTrackIndex = value;
					_self.handleChangeTrack();
				}
			}
		}

		this.init();
		container._wpsapInstance = this;
		console.log(this);
	}

	async init() {
		try {
			await this.createInitLoader();
			await this.fetchPlaylist();
			await this.buildUI();
			await this.addAudioEventListeners();
			this.audio.volume = this.settings.volume;
			this.volumechange();
			this.state.currentTrackIndex = 0;
			if(this.settings.showPlaylist) {
				this.handlePlaylistButtonButtonClick();
			}
		} catch (error) {
			console.log(error);
			let heading = error.heading || 'Unexpected error.';
      let subheading = error.subheading || error;
			this.createFatalError({ heading, subheading });
		}
	}

	async createInitLoader() {
		try {
			const { skin, rounded, style } = this.settings;
			const { isMobile } = this.state;
			const { classUtils, generateCssVariables } = WPSAP_UTILS;

			classUtils.add(this.container, [
				'wpsap-wrapper',
				'wpsap-player-initialization',
				isMobile ? `wpsap-vertical-skin` : `wpsap-${skin}-skin`,
				{ 'wpsap-rounded': rounded }
			]);

			generateCssVariables(this.container, style);

			for (let i = 0; i <= 2; i++) {
				const loaderDot = document.createElement('div');
				classUtils.add(loaderDot, 'wpsap-loader-dot');
				this.container.appendChild(loaderDot);
			}
		} catch (error) {
			throw {
				heading: 'Unexpected error',
				subheading: 'DOM initialization error.'
			};
		}
	}

	async fetchPlaylist() {
		const currentPlaylist = parseInt(this.playlistId);

    if (!currentPlaylist) {
      throw {
        heading: 'No Playlist Selected.',
        subheading: 'Select a playlist to continue.'
      };
		}

		const response = await fetch(`http://192.168.0.248/wordpress/wp-json/sap-api/v1/playlist/${currentPlaylist}`);
		const data = await response.json();
		if (!response.ok) {
			throw {
        heading: data.message,
				subheading: data.data.description
      };
    }

    this.playlist = data.items;
	}

	createFatalError({ heading = '', subheading = ''}) {
		const { classUtils } = WPSAP_UTILS;

		classUtils.toggle(this.container, [
			'wpsap-player-initialization',
			'wpsap-player-error'
		]);

		this.container.replaceChildren(
			Object.assign(document.createElement('div'), {
				className: 'wpsap-player-error-heading',
				textContent: heading
			}),
			Object.assign(document.createElement('div'), {
				className: 'wpsap-player-error-subheading',
				textContent: subheading
			})
		);
	}

	async buildUI() {
		const { rounded, showCover, showPlaylist, showRepeatButton, showShuffleButton, enablePlaylistScroll, scrollThresholdTracks } = this.settings;
		const { isMobile } = this.state;
		const { classUtils } = WPSAP_UTILS;
		const isSingleAudio = this.playlist.length < 2 ? true : false
		const isScrollbar = enablePlaylistScroll && this.playlist.length >= scrollThresholdTracks ? true : false;

		classUtils.remove(this.container, 'wpsap-player-initialization');
		this.container.innerHTML = '';

		// Player
		this.uiElements.playerWrapper = document.createElement('div');
		classUtils.add(this.uiElements.playerWrapper, 'wpsap-player-wrapper');
		this.uiElements.playerWrapper.style.gridTemplateColumns = showCover ? 'auto 1fr' : '1fr';
		this.container.appendChild(this.uiElements.playerWrapper);

		// Cover
		if(showCover) {
			const coverWrapper = document.createElement('div');
			classUtils.add(coverWrapper, 'wpsap-cover-wrapper');
			this.uiElements.playerWrapper.appendChild(coverWrapper);

			// Cover Loader
			const coverLoader = document.createElement('div');
			classUtils.add(coverLoader, 'wpsap-covers-loader');
			coverWrapper.appendChild(coverLoader);

			for(var i = 0; i <= 2; i++) {
				const loaderDot = document.createElement('div');
				classUtils.add(loaderDot, 'wpsap-loader-dot');
				coverLoader.appendChild(loaderDot);
			}

			// Covers
			this.uiElements.coverList = document.createElement('div');
			classUtils.add(this.uiElements.coverList, 'wpsap-covers-list');
			coverWrapper.appendChild(this.uiElements.coverList);

			this.uiElements.coverListItem = [];

			this.playlist.forEach((track) => {
				const coverListItem = document.createElement('div');
				classUtils.add(coverListItem, 'wpsap-covers-list-item');
				this.uiElements.coverList.appendChild(coverListItem);

				const coverImage = document.createElement('img');
				classUtils.add(coverImage, 'wpsap-cover-image');
				coverImage.src = track.cover;
				coverListItem.appendChild(coverImage);

				this.uiElements.coverListItem.push(coverListItem);
			});
		}

		// Player Controls
		this.uiElements.playerControls = document.createElement('div');
		classUtils.add(this.uiElements.playerControls, 'wpsap-player-controls');
		this.uiElements.playerWrapper.appendChild(this.uiElements.playerControls);

		// Player Header
		this.uiElements.playerHeader = document.createElement('div');
		classUtils.add(this.uiElements.playerHeader, 'wpsap-player-header');
		this.uiElements.playerControls.appendChild(this.uiElements.playerHeader);

		this.uiElements.playerCurrentTrack = document.createElement('div');
		classUtils.add(this.uiElements.playerCurrentTrack, 'wpsap-player-current-track');
		this.uiElements.playerHeader.appendChild(this.uiElements.playerCurrentTrack);

		// Player Body
		this.uiElements.playerBody = document.createElement('div');
		classUtils.add(this.uiElements.playerBody, 'wpsap-player-body');
		this.uiElements.playerControls.appendChild(this.uiElements.playerBody);

		// Playback Button
		this.uiElements.playbackButton = this.createButton(
			'play',
			this.uiElements.playerBody,
			this.handlePlaybackButtonClick
		);

		// Seek Bar
		this.uiElements.playerSeekBar = document.createElement('div');
		classUtils.add(this.uiElements.playerSeekBar, 'wpsap-player-seek-bar');
		this.uiElements.playerBody.appendChild(this.uiElements.playerSeekBar);
		this.uiElements.playerSeekBar.addEventListener('mousedown', this.handleSeekBarMousedown);
		this.uiElements.playerSeekBar.addEventListener('touchstart', this.handleSeekBarTouchStart, { passive: false });

		// Buffred
		this.uiElements.playerBuffered = document.createElement('div');
		classUtils.add(this.uiElements.playerBuffered, 'wpsap-player-buffered');
		this.uiElements.playerSeekBar.appendChild(this.uiElements.playerBuffered);

		// Progress
		this.uiElements.playerProgress = document.createElement('div');
		classUtils.add(this.uiElements.playerProgress, 'wpsap-player-progress');
		this.uiElements.playerSeekBar.appendChild(this.uiElements.playerProgress);

		// Current Time
		this.uiElements.playerCurrentTime = document.createElement('div');
		classUtils.add(this.uiElements.playerCurrentTime, 'wpsap-player-seek-bar-current-time');
		this.uiElements.playerCurrentTime.textContent = '00:00';
		this.uiElements.playerSeekBar.appendChild(this.uiElements.playerCurrentTime);

		// Duration
		this.uiElements.playerDuration = document.createElement('div');
		classUtils.add(this.uiElements.playerDuration, 'wpsap-player-seek-bar-duration');
		this.uiElements.playerDuration.textContent = '00:00';
		this.uiElements.playerSeekBar.appendChild(this.uiElements.playerDuration);

		// Loader
		this.uiElements.playerLoader = document.createElement('div');
		classUtils.add(this.uiElements.playerLoader, 'wpsap-player-loader');
		this.uiElements.playerSeekBar.appendChild(this.uiElements.playerLoader);

		for(var i = 0; i <= 2; i++) {
			const loaderDot = document.createElement('div');
			classUtils.add(loaderDot, 'wpsap-loader-dot');
			this.uiElements.playerLoader.appendChild(loaderDot);
		}

		// Prev Button
		if(!isSingleAudio) {
			this.uiElements.prevButton = this.createButton(
				'prev',
				this.uiElements.playerBody,
				this.handlePrevButtonButtonClick
			);
		}

		if(showRepeatButton) {
			// Repeat Button
			this.uiElements.repeatButton = this.createButton(
				'repeat',
				this.uiElements.playerBody,
				this.handleRepeatButtonButtonClick
			);
		}

		if(!isSingleAudio) {
			// Next Button
			this.uiElements.nextButton = this.createButton(
				'next',
				this.uiElements.playerBody,
				this.handleNextButtonButtonClick
			);
		}
		if(!isSingleAudio && showShuffleButton) {
			// Shuffle Button
			this.uiElements.shuffleButton = this.createButton(
				'shuffle',
				this.uiElements.playerBody,
				this.handleshuffleButtonButtonClick
			);
		}

		// Player Footer
		this.uiElements.playerFooter = document.createElement('div');
		classUtils.add(this.uiElements.playerFooter, 'wpsap-player-footer');
		this.uiElements.playerControls.appendChild(this.uiElements.playerFooter);

		if(!isMobile) {
			// Volume Panel
			const volumePlayer = document.createElement('div');
			classUtils.add(volumePlayer, 'wpsap-player-volume');
			this.uiElements.playerFooter.appendChild(volumePlayer);

			// Volume Button
			this.uiElements.volumeButton = this.createButton(
				'volume',
				volumePlayer,
				this.handleVolumeButtonButtonClick
			);

			// Volume Bar
			this.uiElements.volumeBar = document.createElement('div');
			classUtils.add(this.uiElements.volumeBar, 'wpsap-player-volume-bar');
			volumePlayer.appendChild(this.uiElements.volumeBar);
			this.uiElements.volumeBar.addEventListener('mousedown', this.handleVolumeBarMousedown);

			// Volume Level
			this.uiElements.volumeLevel = document.createElement('div');
			classUtils.add(this.uiElements.volumeLevel, 'wpsap-player-volume-level');
			this.uiElements.volumeBar.appendChild(this.uiElements.volumeLevel);
		}

		if(!isSingleAudio) {
			// Playlist Button
			this.uiElements.playlistButton = this.createButton(
				'playlist',
				this.uiElements.playerFooter,
				this.handlePlaylistButtonButtonClick
			);
		}

		// Playlist
		if(!isSingleAudio) {
			this.uiElements.playlistWrapper = document.createElement('div');
			classUtils.add(this.uiElements.playlistWrapper, ['wpsap-playlist-wrapper', { 'wpsap-playlist-with-scrollbar': isScrollbar}]);
			this.container.appendChild(this.uiElements.playlistWrapper);

			this.uiElements.playlist = document.createElement('div');
			classUtils.add(this.uiElements.playlist, 'wpsap-playlist');
			this.uiElements.playlistWrapper.appendChild(this.uiElements.playlist);

			this.uiElements.playlistItems = [];

			this.playlist.forEach((track, index) => {
				const playlistItem = document.createElement('div');
				classUtils.add(playlistItem, 'wpsap-playlist-item');
				this.uiElements.playlist.appendChild(playlistItem);
				playlistItem.addEventListener('click', () => {
					this.handlePlaylistItemClick(index);
				});

				const playlistItemStatus = document.createElement('div');
				classUtils.add(playlistItemStatus, 'wpsap-playlist-item-status');
				playlistItem.appendChild(playlistItemStatus);

				for(var i = 0; i <= 2; i++) {
					const loaderDot = document.createElement('div');
					classUtils.add(loaderDot, 'wpsap-playlist-item-status-dot');
					playlistItemStatus.appendChild(loaderDot);
				}

				const playlistItemTrack = document.createElement('div');
				classUtils.add(playlistItemTrack, 'wpsap-playlist-item-track');
				playlistItemTrack.title = `${track.artist} - ${track.title}`;
				playlistItemTrack.innerHTML = `<b>${track.artist}</b> - ${track.title}`;
				playlistItem.appendChild(playlistItemTrack);
				
				if(track.dwn || track.buy) {
					const playlistItemOptions = document.createElement('div');
					classUtils.add(playlistItemOptions, 'wpsap-playlist-item-options');
					playlistItem.appendChild(playlistItemOptions);

					if(track.dwn) {
						const downloadButton = document.createElement('a');
						classUtils.add(downloadButton, 'wpsap-player-button');
						downloadButton.title = 'Download';
						downloadButton.href = track.dwn;
						downloadButton.download = true;
						playlistItemOptions.appendChild(downloadButton);
						downloadButton.addEventListener('click', (event) => {
							event.stopPropagation();
						});

						const downloadIcon = this.createIcon('download', 'wpspa-download-button', {rounded: rounded});
						downloadButton.appendChild(downloadIcon);
					}
					
					if(track.buy) {
						const buyButton = document.createElement('a');
						classUtils.add(buyButton, 'wpsap-player-button');
						buyButton.title = 'Buy';
						buyButton.href = track.buy;
						buyButton.target = '_blank';
						playlistItemOptions.appendChild(buyButton);
						buyButton.addEventListener('click', (event) => {
							event.stopPropagation();
						});

						const buyIcon = this.createIcon('buy', 'wpspa-buy-button', {rounded: rounded});
						buyButton.appendChild(buyIcon);
					}
				}

				this.uiElements.playlistItems.push(playlistItem);
			});

			if(isScrollbar) {
				const playlistScrollbarWrapper = document.createElement('div');
				classUtils.add(playlistScrollbarWrapper, 'wpsap-scrollbar-wrapper');
				this.uiElements.playlistWrapper.appendChild(playlistScrollbarWrapper);

				const scrollbarTrackAndThumb = document.createElement('div');
				classUtils.add(scrollbarTrackAndThumb, 'wpsap-scrollbar-track-and-thumb');
				playlistScrollbarWrapper.appendChild(scrollbarTrackAndThumb);
				
				this.uiElements.playlistScrollbarTrack = document.createElement('div');
				classUtils.add(this.uiElements.playlistScrollbarTrack, 'wpsap-scrollbar-track');
				scrollbarTrackAndThumb.appendChild(this.uiElements.playlistScrollbarTrack);

				this.uiElements.playlistScrollbarThumb = document.createElement('div');
				classUtils.add(this.uiElements.playlistScrollbarThumb, 'wpsap-scrollbar-thumb');
				playlistScrollbarWrapper.appendChild(this.uiElements.playlistScrollbarThumb);
			}
		}
	}

	createButton(icon, parent, onClick) {
		const { classUtils } = WPSAP_UTILS;
		const { rounded } = this.settings;

		const button = document.createElement('button');
		classUtils.add(button, ['wpsap-player-button', `wpsap-${icon}-button`]);
		parent.appendChild(button);
		button.addEventListener('click', onClick);

		const ripple = document.createElement('div');
		classUtils.add(ripple, 'wpsap-player-button-ripple');
		button.appendChild(ripple);

		button.appendChild(this.createIcon(icon, { rounded }));

		const extraIcons = {
			play: 'pause',
			volume: 'muted',
			playlist: 'close'
		};

		if (extraIcons[icon]) {
			button.appendChild(this.createIcon(extraIcons[icon], { rounded }));
		}

		return button;
	}

	createIcon(name, { rounded = false } = {}) {
		const spec = wpspaIcons[name];
		if (!spec) throw new Error(`Icon not found: ${name}`);

		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
		svg.setAttribute('version', '1.1');
		svg.setAttribute('viewBox', '0 0 20 20');
		svg.classList.add(`wpsap-${name}-button-icon`)

		const variant = rounded ? 'rounded' : 'default';
		const nodes = spec[variant] || [];
		for (const el of nodes) {
			const node = document.createElementNS('http://www.w3.org/2000/svg', el.tag);
			for (const [attr, val] of Object.entries(el.attrs)) {
				node.setAttribute(attr, val);
			}
			svg.appendChild(node);
		}

		return svg;
	}

	handlePlaybackButtonClick = () => {
		console.log('playback');
		if (this.audio.paused) {
			this.audio.play();
		} else {
			this.audio.pause();
		}
	}

	handlePrevButtonButtonClick = () => {
		console.log('prev');
	}

	handleNextButtonButtonClick = () => {
		console.log('next');
	}

	handleRepeatButtonButtonClick = () => {
		console.log('repeat');
	}

	handleshuffleButtonButtonClick = () => {
		console.log('shuffle');
	}

	handleVolumeButtonButtonClick = () => {
		const { classUtils } = WPSAP_UTILS;
		const { volumeButton } = this.uiElements;

		this.audio.muted = !this.audio.muted;
		classUtils.toggle(volumeButton, 'wpsap-active');
	}

	handlePlaylistButtonButtonClick = () => {
		const { classUtils } = WPSAP_UTILS;
		const { playlist } = this;
		const { playlistButton } = this.uiElements;
		
		if(playlist.length <=1 ) { return; }

		classUtils.toggle(playlistButton, 'wpsap-active');
	}

	handleSeekBarMousedown = () => {
		console.log('handleSeekBarMousedown');
	}

	handleSeekBarTouchStart = () => {
		console.log('handleSeekBarTouchStart');
	}

	handleVolumeBarMousedown = () => {
		console.log('handleVolumeBarMousedown');
	}

	handlePlaylistItemClick = (index) => {
		console.log('handlePlaylistItemClick', index);
	}

	play() {
		WPSAP.pauseOthersPlayers(this.id);
		this.audio.play();
	}

	pause() {
		this.audio.pause();
	}

	handleChangeTrack = () => {
		const { classUtils } = WPSAP_UTILS;
		const { audio, playlist } = this;
		const { currentTrackIndex } = this.state;
		const { playlistItems } = this.uiElements;

		audio.src = playlist[currentTrackIndex].audio;
		audio.load();

		playlistItems && classUtils.remove(playlistItems, 'wpsap-current');
		playlistItems && classUtils.add(playlistItems[currentTrackIndex], 'wpsap-current');

		console.log('handleChangeTrack');
	}

	async addAudioEventListeners() {
		const audioEvents = [
			'abort', 'canplay', 'canplaythrough', 'durationchange', 'emptied', 'ended', 'error',
			'loadeddata', 'loadedmetadata', 'loadstart', 'pause', 'play', 'playing', 'progress',
			'ratechange', 'seeked', 'seeking', 'stalled', 'suspend', 'timeupdate', 'volumechange', 'waiting'
		];

		audioEvents.forEach(event => {
			if (typeof this[event] === 'function') {
				this.audio.addEventListener(event, this[event].bind(this));
			} else {
				console.log(`No handler found for event: ${event}`);
			}
		});
	}

	/* AUDIO EVENTS */ 
	abort() {
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set Audio Event
		this.state.audioEvent = 'abort';
	}

	canplay() {
		// Set loading status to false
		this.state.isLoading = false;
		// Allow Seeking
		this.state.allowSeeking = true;
		this.state.audioEvent = 'canplay';
	}

	canplaythrough() {
		// Set loading status to false
		this.state.isLoading = false;
		// Allow Seeking
		this.state.allowSeeking = true;
		// Start playback if autoplay is enabled
		if (this.state.autoplay) this.audio.play();
		// Set Audio Event
		this.state.audioEvent = 'canplaythrough';
	}
	
	durationchange() {
		const { formatTime } = WPSAP_UTILS;
		const { playerDuration } = this.uiElements;
		// Update the duration display in the UI
		playerDuration.textContent = formatTime(this.audio.duration);
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set Audio Event
		this.state.audioEvent = 'durationchange';
	}

	emptied() {
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set Audio Event
		this.state.audioEvent = 'emptied';
	}
	
	ended() {
		// Play Next
		this.handleNextSong();
		// Set Audio Event
		this.state.audioEvent = 'ended';
	}
	
	error() {
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set loading status to false
		this.state.isLoading = false;
	
		// Define error messages for different error codes
		const errorCodes = {
			1: 'The user canceled the audio.',
			2: 'A network error occurred while fetching the audio.',
			3: 'An error occurred while decoding the audio.',
			4: 'The audio is missing or is in a format not supported by your browser.',
			default: 'An unknown error occurred.'
		};
	
		// Get the error message based on the error code
		const errorCode = errorCodes[this.audio.error.code] || errorCodes['default'];



		//  вивести помилку в плеєр з можливостю закрити помилку






		// Pause the audio
		this.pause();
		// Disable autoplay
		this.state.autoplay = false;
		// Set Audio Event
		this.state.audioEvent = 'error';
		return false;
	}

	loadstart() {
		// Set loading status to true
		this.state.isLoading = true;
		// Set Audio Event
		this.state.audioEvent = 'loadstart';
	}

	loadeddata() {
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set loading status to false
		this.state.isLoading = false;
		// Set Audio Event
		this.state.audioEvent = 'loadeddata';
	}
	
	loadedmetadata() {
		const { formatTime } = WPSAP_UTILS;
		const { playerDuration } = this.uiElements;
		// Update the duration display in the UI
		playerDuration.textContent = formatTime(this.audio.duration);
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set loading status to false
		this.state.isLoading = false;
		// Set Audio Event
		this.state.audioEvent = 'loadedmetadata';
	}

	pause() {
		const { classUtils } = WPSAP_UTILS;
		const { playlistItems, playbackButton } = this.uiElements;
		// Remove the 'playing' class from playlist items
		playlistItems && classUtils.remove(playlistItems, 'wpsap-playling');
		// Remove the 'active' class from the playback button
		classUtils.remove(playbackButton, 'wpsap-active');
		// Update the playback button icon to 'play'
		// playbackButton.querySelector('path').setAttribute('d', this.buttonIcons.play);





		// тут треба придумати як оновити іконку




		
		// Set Audio Event
		this.state.audioEvent = 'pause';
	}

	play() {
		const { classUtils } = WPSAP_UTILS;
		const { playlistItems, playbackButton } = this.uiElements;
		// Pause all other players in the collection



		// тут треба придумати як зупинит всі інші плеєри



		// Add the 'playing' class to the current playlist item
		playlistItems && classUtils.add(playlistItems, 'wpsap-playling');
		// Add the 'active' class to the playback button
		classUtils.add(playbackButton, 'wpsap-active');
		// Update the playback button icon to 'pause'
		// playbackButton.querySelector('path').setAttribute('d', this.buttonIcons.pause);





		// тут треба придумати як оновити іконку




		
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set Audio Event
		this.state.audioEvent = 'play';
	}
	
	playing() {
		// Set loading status to false
		this.state.isLoading = false;
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set Audio Event
		this.state.audioEvent = 'playing';
	}

	progress() {
		const { playerBuffered } = this.uiElements;

		// Check if there are buffered data
		if (this.audio.buffered.length) {
			const duration = this.audio.duration;
			const buffered = this.audio.buffered.end(this.audio.buffered.length - 1);
			const progress = buffered / duration;
			// Update the width of the buffered progress bar
			playerBuffered.style.width = `${progress * 100}%`;
			// Set the opacity of the buffered progress bar
			playerBuffered.style.opacity = progress === 1 ? 0 : 1;
		}
		// Set Audio Event
		this.state.audioEvent = 'progress';
	}
	
	ratechange() {
		// Set Audio Event
		this.state.audioEvent = 'ratechange';
	}

	seeked() {
		// Set loading status to false
		this.state.isLoading = false;
		// Allow Seeking
		this.state.allowSeeking = true;
		// Set Audio Event
		this.state.audioEvent = 'seeked';
	}

	seeking() {
		// Set loading status to true
		this.state.isLoading = true;
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set Audio Event
		this.state.audioEvent = 'seeking';
	}

	stalled() {
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set loading status to true
		this.state.isLoading = true;
		// Log the stalled event
		console.log('Playback stalled at', this.audio.currentTime);
		// Set Audio Event
		this.state.audioEvent = 'stalled';
	}

	suspend() {
		// Set Audio Event
		this.state.audioEvent = 'suspend';
	}

	timeupdate() {
		const { formatTime } = WPSAP_UTILS;
		const { playerProgress, playerCurrentTime } = this.uiElements;

		if (!this.state.isUserSeekingAudio) {
			// Calculate the percentage of the song that has been played
			const percent = (this.audio.currentTime / this.audio.duration) * 100;
			// Update the width of the playback progress bar
			playerProgress.style.width = percent + '%';
			// Update the displayed current time in the player
			playerCurrentTime.textContent = formatTime(this.audio.currentTime);
		}
		// Set Audio Event
		this.state.audioEvent = 'timeupdate';
	}

	volumechange() {
		const { volumeLevel } = this.uiElements;

		if (this.audio.muted || this.audio.volume === 0) {
			// If the audio is muted or volume is 0, set the volume level to 0
			volumeLevel.style.width = '0%';
		} else {
			// Otherwise, set the volume level based on the audio volume
			volumeLevel.style.width = this.audio.volume * 100 + '%';
		}

		// ТУТ ТРЕБА РОЗІБРАТИСЬ З ЛОГІКОЮ




		// Set Audio Event
		this.state.audioEvent = 'volumechange';
	}

	waiting() {
		// Set loading status to true
		this.state.isLoading = true;
		// Forbid Seeking
		this.state.allowSeeking = false;
		// Set Audio Event
		this.state.audioEvent = 'waiting';
	}

	destroy() {
		this.pause();
		this.audio.src = "";
		if (this.container._wpsapInstance === this) {
			delete this.container._wpsapInstance;
		}
	}
}

const WPSAP_UTILS = {
	generateUniqueId() {
		return Math.random().toString(36).substr(2, 9);
	},
	deepMerge(...sources) {
		const result = {};
		for (const source of sources) {
			if (typeof source !== 'object' || source === null) continue;
			for (const key of Object.keys(source)) {
				const value = source[key];
				if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
					if (typeof result[key] === 'object' && result[key] !== null && !Array.isArray(result[key])) {
						result[key] = WPSAP_UTILS.deepMerge(result[key], value);
					} else {
						result[key] = WPSAP_UTILS.deepMerge(value);
					}
				} else {
					result[key] = value;
				}
			}
		}
		return result;
	},
	classUtils: {
		_normalize(input) {
			let result = [];

			if (typeof input === "string") {
				result.push(input);
			} else if (Array.isArray(input)) {
				input.forEach(item => {
					result = result.concat(this._normalize(item));
				});
			} else if (typeof input === "object" && input !== null) {
				Object.entries(input).forEach(([className, condition]) => {
					if (condition === true) {
						result.push(className);
					}
				});
			}

			return result;
		},

		_apply(elements, classes, fn) {
			const list = this._normalize(classes);
			if (elements instanceof Element) {
				list.forEach(cls => fn(elements, cls));
			} else if (Array.isArray(elements)) {
				elements.forEach(el => {
					if (el instanceof Element) {
						list.forEach(cls => fn(el, cls));
					}
				});
			}
		},

		add(elements, classes) {
			this._apply(elements, classes, (el, cls) => el.classList.add(cls));
		},

		remove(elements, classes) {
			this._apply(elements, classes, (el, cls) => el.classList.remove(cls));
		},

		toggle(elements, classes) {
			this._apply(elements, classes, (el, cls) => el.classList.toggle(cls));
		},

		has(element, className) {
			if (element instanceof Element) {
				return element.classList.contains(className);
			} else if (Array.isArray(element)) {
				return element.some(el => el instanceof Element && el.classList.contains(className));
			}
			return false;
		}
	},
	generateCssVariables(element, styles, prefix = 'wpsap') {
		if (!(element instanceof Element)) return;
		if (typeof styles !== 'object' || styles === null) return;

		const apply = (obj, path) => {
			Object.keys(obj).forEach((key) => {
				const value = obj[key];
				const nextPath = path ? `${path}-${key}` : key;

				if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
					apply(value, nextPath);
				} else if (value !== null && value !== undefined) {
					// тут завжди додаємо --wpsap-
					const varName = `--${prefix}-${nextPath}`;
					element.style.setProperty(varName, String(value));
				}
			});
		};

		apply(styles, '');
	},
	isMobileDevice() {
		const toMatch = [/Android/i, /webOS/i, /iPhone/i, /iPad/i, /iPod/i, /BlackBerry/i, /Windows Phone/i];
		return toMatch.some(function(toMatchItem) {
			return navigator.userAgent.match(toMatchItem);
		});
	},
	formatTime(seconds) {
		if (!isFinite(seconds) || seconds < 0) return "00:00";

		const hrs = Math.floor(seconds / 3600);
		const mins = Math.floor((seconds % 3600) / 60);
		const secs = Math.floor(seconds % 60);

		const paddedMins = String(mins).padStart(2, "0");
		const paddedSecs = String(secs).padStart(2, "0");

		if (hrs > 0) {
			const paddedHrs = String(hrs).padStart(2, "0");
			return `${paddedHrs}:${paddedMins}:${paddedSecs}`;
		} else {
			return `${paddedMins}:${paddedSecs}`;
		}
	}
};

const wpspaIcons = {
	play: {
		rounded: [
			{ tag: "path", attrs: { d: "M19.1709,8.6582L2.1709.1582C1.7056-.0732,1.1533-.0493.7114.2241c-.4424.2734-.7114.7559-.7114,1.2759v17c0,.5195.269,1.0029.7114,1.2764.2407.1484.5142.2236.7886.2236.2295,0,.459-.0527.6709-.1582l17-8.5c.5078-.2539.8291-.7734.8291-1.3418s-.3213-1.0874-.8291-1.3418Z" } }
		],
		default: [
			{ tag: "path", attrs: { d: "M0,0 20,10, 0,20z" } }
		]
	},
	pause: {
		rounded: [
			{ tag: "rect", attrs: { x: "0", width: "3", height: "20", rx: "1.5", ry: "1.5" } },
			{ tag: "rect", attrs: { x: "17", width: "3", height: "20", rx: "1.5", ry: "1.5" } }
		],
		default: [
			{ tag: "rect", attrs: { x: "0", width: "3", height: "20" } },
			{ tag: "rect", attrs: { x: "17", width: "3", height: "20" } }
		]
	},
	prev: {
		rounded: [
			{ tag: "rect", attrs: { x: "0", width: "3", height: "20", rx: "1.5", ry: "1.5" } },
			{ tag: "path", attrs: { d: "M19.2891.2241c-.4434-.2744-.9951-.2979-1.46-.0659L.8291,8.6582c-.5083.2544-.8291.7734-.8291,1.3418s.3208,1.0879.8291,1.3418l17,8.5c.2119.1055.4414.1582.6709.1582.2744,0,.5479-.0752.7891-.2236.4414-.2734.7109-.7568.7109-1.2764V1.5c0-.52-.2695-1.0024-.7109-1.2759Z" } }
		],
		default: [
			{ tag: "rect", attrs: { x: "0", width: "3", height: "20" } },
			{ tag: "polygon", attrs: { points: "20 0 20 20 0 10 20 0" } }
		]
	},
	repeat: {
		rounded: [
			{ tag: "path", attrs: { d: "M1.5,12c.8286,0,1.5-.6719,1.5-1.5v-5h9v1.3162c0,.8789.9253,1.4506,1.7117,1.0575l5.6345-2.8162c.8718-.4357.8718-1.6793,0-2.115L13.7117.1263c-.7864-.3931-1.7117.1786-1.7117,1.0575v1.3162H1.5c-.8286,0-1.5.6714-1.5,1.5v6.5c0,.8281.6714,1.5,1.5,1.5Z" } },
			{ tag: "path", attrs: { d: "M18.5,8c-.8281,0-1.5.6714-1.5,1.5v5h-9v-1.3162c0-.8789-.9253-1.4506-1.7117-1.0575L.6538,14.9425c-.8717.4357-.8717,1.6793,0,2.115l5.6345,2.8162c.7864.3931,1.7117-.1786,1.7117-1.0575v-1.3162h10.5c.8281,0,1.5-.6719,1.5-1.5v-6.5c0-.8286-.6719-1.5-1.5-1.5Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "20 8 17 8 17 14.5 8 14.5 8 12.0068 .0142 16 8 19.9932 8 17.5 20 17.5 20 8" } },
			{ tag: "polygon", attrs: { points: "3 5.5 12 5.5 12 7.9932 19.9863 4 12 .0068 12 2.5 0 2.5 0 12 3 12 3 5.5" } }
		]
	},
	next: {
		rounded: [
			{ tag: "rect", attrs: { x: "17", width: "3", height: "20", rx: "1.5", ry: "1.5" } },
			{ tag: "path", attrs: { d: "M19.1709,8.6582L2.1709.1582C1.7056-.0732,1.1533-.0493.7114.2241c-.4424.2734-.7114.7559-.7114,1.2759v17c0,.5195.269,1.0029.7114,1.2764.2407.1484.5142.2236.7886.2236.2295,0,.459-.0527.6709-.1582l17-8.5c.5078-.2539.8291-.7734.8291-1.3418s-.3213-1.0874-.8291-1.3418Z" } }
		],
		default: [
			{ tag: "rect", attrs: { x: "17", width: "3", height: "20" } },
			{ tag: "polygon", attrs: { points: "0 0 0 20 20 10 0 0" } }
		]
	},
	shuffle: {
		rounded: [
			{ tag: "path", attrs: { d: "M19,0h-6c-.4043,0-.7695.2437-.9238.6172-.1553.374-.0693.8037.2168,1.0898l1.9395,1.9395L.4395,17.4395c-.5859.5859-.5859,1.5352,0,2.1211.293.293.6768.4395,1.0605.4395s.7676-.1465,1.0605-.4395l13.793-13.793,1.9395,1.9395c.1914.1914.4473.293.707.293.1289,0,.2588-.0249.3828-.0762.374-.1548.6172-.5195.6172-.9238V1c0-.5522-.4473-1-1-1Z" } },
			{ tag: "path", attrs: { d: "M19.3828,12.0762c-.374-.1562-.8027-.0693-1.0898.2168l-1.9395,1.9395L2.5605.4395C1.9746-.1465,1.0254-.1465.4395.4395-.1465,1.0249-.1465,1.9751.4395,2.5605l13.793,13.793-1.9395,1.9395c-.2861.2861-.3721.7158-.2168,1.0898.1543.374.5195.6172.9238.6172h6c.5527,0,1-.4473,1-1v-6c0-.4043-.2432-.7695-.6172-.9238Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "12 0 15 3 0 18 2 20 17 5 20 8 20 0 12 0" } },
			{ tag: "polygon", attrs: { points: "17 15 2 0 0 2 15 17 12 20 20 20 20 12 17 15" } }
		]
	},
	volume: {
		rounded: [
			{ tag: "path", attrs: { d: "M9.3354.0581c-.3975-.1406-.8428-.0176-1.1108.3101l-4.0996,5.0317H1c-.5522,0-1,.4478-1,1v7.1997c0,.5527.4478,1,1,1h3.125l4.0996,5.0322c.1938.2373.4805.3682.7754.3682.1123,0,.2256-.0186.3354-.0576.3984-.1416.6646-.5195.6646-.9424V1c0-.4229-.2661-.8003-.6646-.9419Z" } },
			{ tag: "path", attrs: { d: "M18,10c0,2.1156-.8268,4.0406-2.173,5.4723-.3667.39-.3564.9983.0221,1.3769h0c.3985.3985,1.0514.3912,1.4373-.0195,1.6796-1.7882,2.7135-4.1884,2.7135-6.8296s-1.0339-5.0415-2.7135-6.8296c-.3858-.4108-1.0388-.4181-1.4373-.0196h0c-.3786.3786-.3889.9869-.0221,1.3769,1.3461,1.4317,2.173,3.3567,2.173,5.4723Z" } },
			{ tag: "path", attrs: { d: "M14.5,10c0,1.1634-.4483,2.2194-1.1775,3.0164-.3437.3757-.3639.9422-.0039,1.3022l.1171.1171c.3641.3641.9653.366,1.3165-.0105,1.083-1.1609,1.7477-2.7162,1.7477-4.4253s-.6647-3.2644-1.7477-4.4253c-.3513-.3765-.9524-.3746-1.3165-.0105l-.1171.1171c-.36.36-.3398.9265.0039,1.3022.7291.7971,1.1775,1.853,1.1775,3.0164Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "0 6 0 14 4 14 10 20 10 0 4 6 0 6" } },
			{ tag: "path", attrs: { d: "M18,10c0,2.4597-1.1176,4.6617-2.8696,6.1304l1.4135,1.4135c2.1124-1.8348,3.4561-4.5328,3.4561-7.5439s-1.3438-5.709-3.4561-7.5439l-1.4135,1.4135c1.752,1.4687,2.8696,3.6707,2.8696,6.1304Z" } },
			{ tag: "path", attrs: { d: "M14.5,10c0,1.4958-.7411,2.814-1.8673,3.6327l1.4318,1.4318c1.4827-1.1924,2.4355-3.0182,2.4355-5.0645s-.9528-3.8721-2.4355-5.0645l-1.4318,1.4318c1.1262.8187,1.8673,2.1369,1.8673,3.6327Z" } }
		]
	},
	muted: {
		rounded: [
			{ tag: "path", attrs: { d: "M9.3354.0581c-.3975-.1406-.8428-.0176-1.1108.3101l-4.0996,5.0317H1c-.5522,0-1,.4478-1,1v7.1997c0,.5527.4478,1,1,1h3.125l4.0996,5.0322c.1938.2373.4805.3682.7754.3682.1123,0,.2256-.0186.3354-.0576.3984-.1416.6646-.5195.6646-.9424V1c0-.4229-.2661-.8003-.6646-.9419Z" } },
			{ tag: "path", attrs: { d: "M17.5858,10l2.1213-2.1213c.3905-.3906.3906-1.0237,0-1.4142s-1.0237-.3905-1.4142,0l-2.1213,2.1213-2.1214-2.1213c-.3906-.3905-1.0237-.3905-1.4142,0-.3905.3906-.3905,1.0237,0,1.4142l2.1214,2.1213-2.1213,2.1213c-.3905.3906-.3905,1.0237,0,1.4142.3905.3905,1.0237.3905,1.4142,0l2.1214-2.1213,2.1213,2.1213c.3905.3905,1.0237.3905,1.4142,0,.3905-.3905.3905-1.0237,0-1.4142l-2.1213-2.1212Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "20 7.1716 18.5858 5.7574 15.7573 8.5858 12.9289 5.7574 11.5146 7.1716 14.3431 10 11.5146 12.8284 12.9289 14.2426 15.7573 11.4142 18.5858 14.2426 20 12.8284 17.1716 10 20 7.1716" } },
			{ tag: "polygon", attrs: { points: "0 6 0 14 4 14 10 20 10 0 4 6 0 6" } }
		]
	},
	playlist: {
		rounded: [
			{ tag: "rect", attrs: { y: "1.5", width: "20", height: "3", rx: "1.5", ry: "1.5" } },
			{ tag: "rect", attrs: { y: "8.5", width: "20", height: "3", rx: "1.5", ry: "1.5" } },
			{ tag: "rect", attrs: { y: "15.5", width: "20", height: "3", rx: "1.5", ry: "1.5" } }
		],
		default: [
			{ tag: "rect", attrs: { y: "1.5", width: "20", height: "3" } },
			{ tag: "rect", attrs: { y: "8.5", width: "20", height: "3" } },
			{ tag: "rect", attrs: { y: "15.5", width: "20", height: "3" } }
		]
	},
	close: {
		rounded: [
			{ tag: "path", attrs: { d: "M17.5,2.5h0c-.5857-.5857-1.5353-.5857-2.121,0l-5.379,5.3789L4.621,2.5c-.5857-.5857-1.5353-.5857-2.121,0h0c-.5857.5857-.5857,1.5353,0,2.121l5.3789,5.379-5.3789,5.379c-.5857.5857-.5857,1.5353,0,2.121h0c.5857.5857,1.5353.5857,2.121,0l5.379-5.3789,5.379,5.3789c.5857.5857,1.5353.5857,2.121,0h0c.5857-.5857.5857-1.5353,0-2.121l-5.3789-5.379,5.3789-5.379c.5857-.5857.5857-1.5353,0-2.121Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "18.5605 3.5605 16.4395 1.4395 10 7.8789 3.5605 1.4395 1.4395 3.5605 7.8789 10 1.4395 16.4395 3.5605 18.5605 10 12.1211 16.4395 18.5605 18.5605 16.4395 12.1211 10 18.5605 3.5605" } }
		]
	},
	download: {
		rounded: [
			{ tag: "path", attrs: { d: "M18.5,10c-.8281,0-1.5.6714-1.5,1.5v5.5H3v-5.5c0-.8286-.6714-1.5-1.5-1.5s-1.5.6714-1.5,1.5v7c0,.8281.6714,1.5,1.5,1.5h17c.8281,0,1.5-.6719,1.5-1.5v-7c0-.8286-.6719-1.5-1.5-1.5Z" } },
			{ tag: "path", attrs: { d: "M9.1426,13.5146c.1807.3008.5063.4854.8574.4854s.6768-.1846.8574-.4854l3-5c.1855-.3091.1904-.6938.0127-1.0073s-.5098-.5073-.8701-.5073h-1.5V1.5c0-.8286-.6714-1.5-1.5-1.5s-1.5.6714-1.5,1.5v5.5h-1.5c-.3604,0-.6929.1938-.8701.5073-.1777.3135-.1729.6982.0127,1.0073l3,5Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "17 10 17 17 3 17 3 10 0 10 0 20 20 20 20 10 17 10" } },
			{ tag: "polygon", attrs: { points: "10 14 14 7 11.5 7 11.5 0 8.5 0 8.5 7 6 7 10 14" } }
		]
	},
	buy: {
		rounded: [
			{ tag: "path", attrs: { d: "M18.5,10c-.8281,0-1.5.6714-1.5,1.5v5.5H3v-5.5c0-.8286-.6714-1.5-1.5-1.5s-1.5.6714-1.5,1.5v7c0,.8281.6714,1.5,1.5,1.5h17c.8281,0,1.5-.6719,1.5-1.5v-7c0-.8286-.6719-1.5-1.5-1.5Z" } },
			{ tag: "path", attrs: { d: "M7,7h1.5v5.5c0,.8281.6714,1.5,1.5,1.5s1.5-.6719,1.5-1.5v-5.5h1.5c.3604,0,.6924-.1938.8701-.5073s.1729-.6982-.0127-1.0073L10.8574.4854c-.3613-.6025-1.3535-.6025-1.7148,0l-3,5c-.1855.3091-.1904.6938-.0127,1.0073.1772.3135.5098.5073.8701.5073Z" } }
		],
		default: [
			{ tag: "polygon", attrs: { points: "17 10 17 17 3 17 3 10 0 10 0 20 20 20 20 10 17 10" } },
			{ tag: "polygon", attrs: { points: "8.5 14 11.5 14 11.5 7 14 7 10 0 6 7 8.5 7 8.5 14" } }
		]
	}
};
