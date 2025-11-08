import { useState, useCallback } from 'react';
import { VideoInfo, TextOverlay, TrimRange } from '../types/VideoEditor';

export const useVideoEditor = (initialVideoUri?: string) => {
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(
    initialVideoUri ? { 
      uri: initialVideoUri, 
      duration: 30, // Default duration
      width: 1920, 
      height: 1080 
    } : null
  );
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(30); // Default end time
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [isTrimming, setIsTrimming] = useState<boolean>(false);

  const updateVideoInfo = useCallback((info: VideoInfo) => {
    setVideoInfo(info);
    setTrimEnd(info.duration); // Set trim end to video duration
  }, []);

  const updateTrim = useCallback((range: TrimRange) => {
    setTrimStart(range.start);
    setTrimEnd(range.end);
  }, []);

  const addTextOverlay = useCallback((overlay: TextOverlay) => {
    setTextOverlays(prev => [...prev, overlay]);
  }, []);

  const updateTextOverlay = useCallback((updatedOverlay: TextOverlay) => {
    setTextOverlays(prev => 
      prev.map(overlay => 
        overlay.id === updatedOverlay.id ? updatedOverlay : overlay
      )
    );
  }, []);

  const removeTextOverlay = useCallback((id: string) => {
    setTextOverlays(prev => prev.filter(overlay => overlay.id !== id));
  }, []);

  const canExport = useCallback((): boolean => {
    if (!videoInfo) return false;
    const duration = trimEnd - trimStart;
    return duration >= 3;
  }, [videoInfo, trimStart, trimEnd]);

  return {
    videoInfo,
    trimStart,
    trimEnd,
    textOverlays,
    isTrimming,
    setIsTrimming,
    updateVideoInfo,
    updateTrim,
    addTextOverlay,
    updateTextOverlay,
    removeTextOverlay,
    canExport,
  };
};