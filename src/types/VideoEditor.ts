export interface VideoInfo {
  uri: string;
  duration: number;
  width: number;
  height: number;
}

export interface TrimRange {
  start: number;
  end: number;
}

export interface TextOverlay {
  id: string;
  text: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style: {
    fontSize: number;
    color: string;
    fontFamily: string;
    textAlign: 'auto' | 'left' | 'right' | 'center' | 'justify';
  };
}

export interface VideoEditorState {
  videoInfo: VideoInfo | null;
  trimStart: number;
  trimEnd: number;
  textOverlays: TextOverlay[];
  isTrimming: boolean;
}