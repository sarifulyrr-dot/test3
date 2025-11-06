// src/components/menus.tsx

import { type ReactElement, type ComponentType, useState, useEffect } from 'react';
import type { SubtitleSettingsProps } from './layouts/video-layout';
import {
  Menu,
  Tooltip,
  useCaptionOptions,
  useMediaState,
  useMediaRemote,
  Slider,
  type MenuPlacement,
  type TooltipPlacement,
} from '@vidstack/react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClosedCaptionsIcon,
  RadioButtonIcon,
  RadioButtonSelectedIcon,
  SettingsIcon,
} from '@vidstack/react/icons';

import { buttonClass, tooltipClass } from './buttons';

export interface SettingsProps extends SubtitleSettingsProps {
  placement: MenuPlacement;
  tooltipPlacement: TooltipPlacement;
}

export const menuClass =
  'animate-out fade-out slide-out-to-bottom-2 data-[open]:animate-in data-[open]:fade-in data-[open]:slide-in-from-bottom-4 flex h-[var(--menu-height)] max-h-[400px] min-w-[260px] flex-col overflow-y-auto overscroll-y-contain rounded-md border border-white/10 bg-black/95 p-2.5 font-sans text-[15px] font-medium outline-none backdrop-blur-sm transition-[height] duration-300 will-change-[height] data-[resizing]:overflow-hidden';

export const submenuClass =
  'hidden w-full flex-col items-start justify-center outline-none data-[keyboard]:mt-[3px] data-[open]:inline-block';

export function Settings({
  placement,
  tooltipPlacement,
  // All the props
  fontSize,
  setFontSize,
  fontFamily,
  setFontFamily,
  textColor,
  setTextColor,
  bgOpacity,
  setBgOpacity,
  bgColor,
  setBgColor,
}: SettingsProps) {
  return (
    <Menu.Root className="parent">
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Menu.Button className={buttonClass}>
            <SettingsIcon className="h-8 w-8 transform transition-transform duration-200 ease-out group-data-[open]:rotate-90" />
          </Menu.Button>
        </Tooltip.Trigger>
        <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
          Settings
        </Tooltip.Content>
      </Tooltip.Root>
      <Menu.Content className={menuClass} placement={placement}>
        <PlaybackSpeedSubmenu />
        <CaptionSubmenu />
        {/* Pass all props */}
        <SubtitleCustomizeSubmenu
          fontSize={fontSize}
          setFontSize={setFontSize}
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          textColor={textColor}
          setTextColor={setTextColor}
          bgOpacity={bgOpacity}
          setBgOpacity={setBgOpacity}
          bgColor={bgColor}
          setBgColor={setBgColor}
        />
      </Menu.Content>
    </Menu.Root>
  );
}

// Playback Speed Options with string values
const playbackRates = [
  { label: '0.25x', value: '0.25' },
  { label: '0.5x', value: '0.5' },
  { label: '0.75x', value: '0.75' },
  { label: 'Normal', value: '1' },
  { label: '1.25x', value: '1.25' },
  { label: '1.5x', value: '1.5' },
  { label: '1.75x', value: '1.75' },
  { label: '2x', value: '2' },
];

// Custom Speed Icon
function SpeedIcon(props: { className?: string }) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}

// Custom Text Icon for customization menu
function TextIcon(props: { className?: string }) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 6.1H3" />
      <path d="M21 12.1H3" />
      <path d="M15.1 18H3" />
    </svg>
  );
}

// Playback Speed Submenu
function PlaybackSpeedSubmenu() {
  const playbackRate = useMediaState('playbackRate');
  const remote = useMediaRemote();
  
  const currentRateString = playbackRate === 1 ? 'Normal' : `${playbackRate}x`;
  const currentValue = playbackRate.toString();

  const handleRateSelect = (rateValue: string) => {
    const rate = parseFloat(rateValue);
    remote.changePlaybackRate(rate);
  };

  return (
    <Menu.Root>
      <SubmenuButton
        label="Speed"
        hint={currentRateString}
        icon={SpeedIcon}
      />
      <Menu.Content className={submenuClass}>
        <Menu.RadioGroup className="w-full flex flex-col" value={currentValue}>
          {playbackRates.map(({ label, value }) => (
            <Radio 
              value={value} 
              onSelect={() => handleRateSelect(value)} 
              key={value}
            >
              {label}
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

function CaptionSubmenu() {
  const options = useCaptionOptions();
  const hint = options.selectedTrack?.label ?? 'Off';
  
  return (
    <Menu.Root>
      <SubmenuButton
        label="Captions"
        hint={hint}
        disabled={options.disabled}
        icon={ClosedCaptionsIcon}
      />
      <Menu.Content className={submenuClass}>
        <Menu.RadioGroup className="w-full flex flex-col" value={options.selectedValue}>
          {options.map(({ label, value, select }: { label: string; value: string; select: () => void }) => (
            <Radio value={value} onSelect={select} key={value}>
              {label}
            </Radio>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

// Subtitle Customization Options
const fontSizes = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
  { label: 'Extra Large', value: 'x-large' },
];

const fontFamilies = [
  { label: 'Default', value: 'default' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Helvetica', value: 'Helvetica' },
  { label: 'Verdana', value: 'Verdana' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Times New Roman', value: 'Times New Roman' },
];

// Subtitle Customize Submenu
function SubtitleCustomizeSubmenu(props: SubtitleSettingsProps) {
  function handleTextColorChange(color: string) {
    props.setTextColor(color);
  }

  function handleBgColorChange(color: string) {
    props.setBgColor(color);
  }

  function handleResetCustomization() {
    props.setFontSize('medium');
    props.setFontFamily('default');
    props.setTextColor('#FFFFFF');
    props.setBgOpacity(70);
    props.setBgColor('#000000');
  }

  return (
    <Menu.Root>
      <SubmenuButton label="Customize" hint="" icon={TextIcon} />
      <Menu.Content
        className={submenuClass}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="w-full space-y-4 p-2">
          {/* Font Size */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/80">Font Size</label>
            <Menu.RadioGroup
              className="w-full flex flex-col space-y-1"
              value={props.fontSize}
            >
              {fontSizes.map(({ label, value }) => (
                <Radio
                  value={value}
                  key={value}
                  onSelect={() => props.setFontSize(value)}
                >
                  {label}
                </Radio>
              ))}
            </Menu.RadioGroup>
          </div>

          {/* Font Family */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/80">Font Family</label>
            <Menu.RadioGroup
              className="w-full flex flex-col space-y-1"
              value={props.fontFamily}
            >
              {fontFamilies.map(({ label, value }) => (
                <Radio
                  value={value}
                  key={value}
                  onSelect={() => props.setFontFamily(value)}
                >
                  {label}
                </Radio>
              ))}
            </Menu.RadioGroup>
          </div>

          {/* Text Color */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/80">Font Color</label>
            <div className="flex gap-2">
              {['#FFFFFF', '#FFFF00', '#00FF00', '#00FFFF', '#FFA500'].map(
                (color) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded border border-white/20 hover:scale-110 transition-transform ${
                      props.textColor === color
                        ? 'ring-2 ring-white ring-offset-2'
                        : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleTextColorChange(color)}
                    onPointerDown={(e) => e.stopPropagation()}
                  />
                ),
              )}
            </div>
          </div>

          {/* Background Color */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/80">Background Color</label>
            <div className="flex gap-2">
              {['#000000', '#333333', '#666666', '#999999', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF'].map(
                (color) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded border border-white/20 hover:scale-110 transition-transform ${
                      props.bgColor === color
                        ? 'ring-2 ring-white ring-offset-2'
                        : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => handleBgColorChange(color)}
                    onPointerDown={(e) => e.stopPropagation()}
                  />
                ),
              )}
            </div>
          </div>

          {/* Background Opacity Slider */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/80 flex justify-between">
              <span>Background Opacity</span>
              <span>{props.bgOpacity}%</span>
            </label>
            <Slider.Root
              className="group relative inline-flex h-10 w-full cursor-pointer touch-none select-none items-center outline-none"
              min={0}
              max={100}
              step={10}
              value={props.bgOpacity}
              onValueChange={(value: number) => props.setBgOpacity(value)}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Slider.Track 
                className="relative ring-media-focus z-0 h-[5px] w-full rounded-sm bg-white/30 group-data-[focus]:ring-[3px]"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <Slider.TrackFill className="bg-media-brand absolute h-full w-[var(--slider-fill)] rounded-sm will-change-[width]" />
              </Slider.Track>
              <Slider.Thumb 
                className="absolute left-[var(--slider-fill)] top-1/2 z-20 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#cacaca] bg-white opacity-0 ring-white/40 transition-opacity group-data-[active]:opacity-100 group-data-[dragging]:ring-4 will-change-[left]"
                onPointerDown={(e) => e.stopPropagation()}
              />
            </Slider.Root>
          </div>

          {/* Reset Button */}
          <button
            className="w-full py-2 px-3 bg-white/10 hover:bg-white/20 rounded text-sm font-medium transition-colors mt-4"
            onClick={handleResetCustomization}
            onPointerDown={(e) => e.stopPropagation()}
          >
            Reset to Default
          </button>
        </div>
      </Menu.Content>
    </Menu.Root>
  );
}

export interface RadioProps extends Menu.RadioProps {}

function Radio({ children, ...props }: RadioProps) {
  return (
    <Menu.Radio
      className="ring-media-focus group relative flex w-full cursor-pointer select-none items-center justify-start rounded-sm p-2.5 outline-none data-[hocus]:bg-white/10 data-[focus]:ring-[3px]"
      {...props}
    >
      <RadioButtonIcon className="h-4 w-4 text-white group-data-[checked]:hidden" />
      <RadioButtonSelectedIcon className="text-media-brand hidden h-4 w-4 group-data-[checked]:block" />
      <span className="ml-2">{children}</span>
    </Menu.Radio>
  );
}

export interface SubmenuButtonProps {
  label: string;
  hint: string;
  disabled?: boolean;
  icon: ComponentType<any>;
}

function SubmenuButton({ label, hint, icon: Icon, disabled }: SubmenuButtonProps) {
  return (
    <Menu.Button
      className="ring-media-focus parent left-0 z-10 flex w-full cursor-pointer select-none items-center justify-start rounded-sm bg-black/60 p-2.5 outline-none ring-inset data-[open]:sticky data-[open]:-top-2.5 data-[hocus]:bg-white/10 data-[focus]:ring-[3px] aria-disabled:hidden"
      disabled={disabled}
    >
      <ChevronLeftIcon className="parent-data-[open]:block -ml-0.5 mr-1.5 hidden h-[18px] w-[18px]" />
      <div className="contents parent-data-[open]:hidden">
        <Icon className="w-5 h-5" />
      </div>
      <span className="ml-1.5 parent-data-[open]:ml-0">{label}</span>
      <span className="ml-auto text-sm text-white/50">{hint}</span>
      <ChevronRightIcon className="parent-data-[open]:hidden ml-0.5 h-[18px] w-[18px] text-sm text-white/50" />
    </Menu.Button>
  );
}