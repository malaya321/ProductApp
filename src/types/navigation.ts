import { TextOverlay, TrimRange } from './VideoEditor';

export type RootStackParamList = {
  VideoImport: undefined;
  Editor: {
    videoUri: string;
    videoInfo?: {
      duration: number;
      width: number;
      height: number;
    };
  };
  Export: {
    videoUri: string;
    trimStart: number;
    trimEnd: number;
    textOverlays: TextOverlay[];
  };
};