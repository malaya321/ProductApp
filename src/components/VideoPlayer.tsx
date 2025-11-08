import React, { forwardRef, useImperativeHandle, useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  Dimensions,
} from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { TextOverlay } from '../types/VideoEditor';

interface VideoPlayerProps {
  videoUri: string;
  trimStart?: number;
  trimEnd?: number;
  textOverlays?: TextOverlay[];
  style?: any;
}

export interface VideoPlayerRef {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  getDuration: () => number;
}

const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(
  ({ videoUri, trimStart = 0, trimEnd, textOverlays = [], style }, ref) => {
    const videoRef = useRef<VideoRef>(null);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [position, setPosition] = useState<number>(0);
    const [duration, setDuration] = useState<number>(0);
    const [videoLoaded, setVideoLoaded] = useState<boolean>(false);

    useImperativeHandle(ref, () => ({
      play: () => {
        if (videoRef.current) {
          videoRef.current.resume();
          setIsPlaying(true);
        }
      },
      pause: () => {
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      },
      seek: (time: number) => {
        if (videoRef.current) {
          videoRef.current.seek(time);
          setPosition(time);
        }
      },
      getDuration: () => duration,
    }));

    const onLoad = (data: any) => {
      setDuration(data.duration);
      setVideoLoaded(true);
    };

    const onProgress = (data: any) => {
      setPosition(data.currentTime);
      
      // Handle looping within trim bounds
      if (trimEnd && data.currentTime >= trimEnd) {
        videoRef.current?.seek(trimStart);
        if (isPlaying) {
          videoRef.current?.resume();
        }
      }
    };

    const onEnd = () => {
      setIsPlaying(false);
      if (trimEnd) {
        videoRef.current?.seek(trimStart);
      }
    };

    const togglePlayback = () => {
      if (isPlaying) {
        videoRef.current?.pause();
        setIsPlaying(false);
      } else {
        videoRef.current?.resume();
        setIsPlaying(true);
      }
    };

    const effectiveDuration = trimEnd || duration;
    const progress = effectiveDuration > 0 ? (position - trimStart) / (effectiveDuration - trimStart) : 0;

    return (
      <View style={[styles.container, style]}>
        {!videoLoaded && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading video...</Text>
          </View>
        )}
        
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.video}
          resizeMode="contain"
          paused={!isPlaying}
          onLoad={onLoad}
          onProgress={onProgress}
          onEnd={onEnd}
          repeat={false}
          onError={(error) => console.error('Video error:', error)}
        />
        
        {/* Text Overlays */}
        {textOverlays.map((overlay) => (
          <View
            key={overlay.id}
            style={[
              styles.textOverlay,
              {
                left: `${overlay.position.x}%`,
                top: `${overlay.position.y}%`,
                width: overlay.size.width,
                height: overlay.size.height,
              }
            ]}
          >
            <Text style={[
              styles.overlayText,
              {
                fontSize: overlay.style.fontSize,
                color: overlay.style.color,
                textAlign: overlay.style.textAlign,
              }
            ]}>
              {overlay.text}
            </Text>
          </View>
        ))}
        
        {/* Controls Overlay */}
        <TouchableOpacity
          style={styles.controlOverlay}
          onPress={togglePlayback}
          activeOpacity={0.8}
        >
          <View style={styles.controls}>
            <Text style={styles.controlText}>
              {isPlaying ? '❚❚' : '▶'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${progress * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.timeText}>
            {formatTime(position)} / {formatTime(effectiveDuration)}
          </Text>
        </View>
      </View>
    );
  }
);

const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000',
    overflow: 'hidden',
    position: 'relative',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  textOverlay: {
    position: 'absolute',
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  overlayText: {
    backgroundColor: 'transparent',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  controlOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  controls: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default VideoPlayer;