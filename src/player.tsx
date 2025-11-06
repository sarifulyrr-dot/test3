import '@vidstack/react/player/styles/base.css';

import { useEffect, useRef, useState } from 'react';

import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  Poster,
  Track,
  type MediaCanPlayDetail,
  type MediaCanPlayEvent,
  type MediaPlayerInstance,
  type MediaProviderAdapter,
  type MediaProviderChangeEvent,
} from '@vidstack/react';

import { VideoLayout } from './components/layouts/video-layout';
import { textTracks } from './tracks';
export function Player() {
  let player = useRef<MediaPlayerInstance>(null);

  // Existing state
  const [fontSize, setFontSize] = useState('medium');
  const [fontFamily, setFontFamily] = useState('default');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [bgOpacity, setBgOpacity] = useState(70);
  
  // Simplified - only background color state
  const [bgColor, setBgColor] = useState('#000000');

  // Update the useEffect to handle background color properly
  useEffect(() => {
    if (!player.current) return;

    return player.current.subscribe(() => {
      const el = player.current?.el;
      if (!el) return;

      // Font Size
      let sizeMultiplier = 4.5;
      if (fontSize === 'small') sizeMultiplier = 3.5;
      if (fontSize === 'large') sizeMultiplier = 5.5;
      if (fontSize === 'x-large') sizeMultiplier = 6.5;
      el.style.setProperty('--media-cue-font-size-multiplier', sizeMultiplier.toString());

      // Font Family
      const family = fontFamily === 'default' ? 'sans-serif' : fontFamily;
      el.style.setProperty('--media-cue-font-family', family);

      // Text Color
      el.style.setProperty('--media-cue-color', textColor);

      // Background Color with Opacity
      // Convert hex to rgba with opacity
      const hexToRgba = (hex: string, opacity: number) => {
        // Remove the # if present
        hex = hex.replace('#', '');
        
        // Parse the hex values
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
      };

      const finalBgColor = hexToRgba(bgColor, bgOpacity);
      el.style.setProperty('--media-cue-bg', finalBgColor);
    });
  }, [player, fontSize, fontFamily, textColor, bgOpacity, bgColor]);

useEffect(() => {
    // Subscribe to state updates.
    return player.current!.subscribe(({ paused, viewType }) => {
      // console.log('is paused?', '->', state.paused);
      // console.log('is audio view?', '->', state.viewType === 'audio');
    });
  }, []);

  function onProviderChange(
    provider: MediaProviderAdapter | null,
    nativeEvent: MediaProviderChangeEvent,
  ) {
    // We can configure provider's here.
    if (isHLSProvider(provider)) {
      provider.config = {};
    }
  }

  function onCanPlay(detail: MediaCanPlayDetail, nativeEvent: MediaCanPlayEvent) {
    // ...
  }

  return (
    <MediaPlayer
      className="w-full aspect-video bg-slate-900 text-white font-sans overflow-hidden rounded-md ring-media-focus data-[focus]:ring-4"
      title="Sprite Fight"
      src="https://files.vidstack.io/sprite-fight/720p.mp4"
      crossOrigin
      playsInline
      onProviderChange={onProviderChange}
      onCanPlay={onCanPlay}
      ref={player}
    >
      <MediaProvider>
        <Poster
          className="absolute inset-0 block h-full w-full rounded-md opacity-0 transition-opacity data-[visible]:opacity-100 object-cover"
          src="https://files.vidstack.io/sprite-fight/poster.webp"
          alt="Girl walks into campfire with gnomes surrounding her friend ready for their next meal!"
        />
        {textTracks.map((track) => (
          <Track {...track} key={track.src} />
        ))}
      </MediaProvider>

      {/* --- 4. PASS STATE AND SETTERS DOWN --- */}
      <VideoLayout
        thumbnails="https://files.vidstack.io/sprite-fight/thumbnails.vtt"
        // Pass existing values
        fontSize={fontSize}
        fontFamily={fontFamily}
        textColor={textColor}
        bgOpacity={bgOpacity}
        // Pass existing setters
        setFontSize={setFontSize}
        setFontFamily={setFontFamily}
        setTextColor={setTextColor}
        setBgOpacity={setBgOpacity}
        // Pass background color
        bgColor={bgColor}
        setBgColor={setBgColor}
      />
    </MediaPlayer>
  );
}