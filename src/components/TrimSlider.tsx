import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
  Dimensions,
} from 'react-native';
import { TrimRange } from '../types/VideoEditor';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDER_WIDTH = SCREEN_WIDTH - 40;

interface TrimSliderProps {
  duration: number;
  trimStart: number;
  trimEnd: number;
  onTrimChange: (range: TrimRange) => void;
  disabled?: boolean;
}

const TrimSlider: React.FC<TrimSliderProps> = ({
  duration,
  trimStart,
  trimEnd,
  onTrimChange,
  disabled = false,
}) => {
  const [activeHandle, setActiveHandle] = useState<'start' | 'end' | null>(null);

  const getPositionFromTime = useCallback((time: number): number => {
    return (time / duration) * SLIDER_WIDTH;
  }, [duration]);

  const getTimeFromPosition = useCallback((position: number): number => {
    return (position / SLIDER_WIDTH) * duration;
  }, [duration]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: (evt) => {
      const touchX = evt.nativeEvent.locationX;
      const startPos = getPositionFromTime(trimStart);
      const endPos = getPositionFromTime(trimEnd);
      
      // Determine which handle was touched
      const startDistance = Math.abs(touchX - startPos);
      const endDistance = Math.abs(touchX - endPos);
      
      if (startDistance < 30 && startDistance <= endDistance) {
        setActiveHandle('start');
      } else if (endDistance < 30) {
        setActiveHandle('end');
      } else if (touchX > startPos && touchX < endPos) {
        // If touched in the middle, move both handles (shift the entire range)
        setActiveHandle('both');
      }
    },
    onPanResponderMove: (evt, gestureState) => {
      if (!activeHandle) return;
      
      if (activeHandle === 'both') {
        // Move entire range
        const currentCenter = (trimStart + trimEnd) / 2;
        const centerTime = getTimeFromPosition(getPositionFromTime(currentCenter) + gestureState.dx);
        const rangeWidth = trimEnd - trimStart;
        const newStart = Math.max(0, Math.min(duration - rangeWidth, centerTime - rangeWidth / 2));
        const newEnd = newStart + rangeWidth;
        onTrimChange({ start: newStart, end: newEnd });
      } else {
        const currentPos = getPositionFromTime(activeHandle === 'start' ? trimStart : trimEnd);
        const newX = Math.max(0, Math.min(SLIDER_WIDTH, currentPos + gestureState.dx));
        const newTime = getTimeFromPosition(newX);
        
        if (activeHandle === 'start') {
          const newStart = Math.min(newTime, trimEnd - 3); // Ensure minimum 3s duration
          onTrimChange({ start: newStart, end: trimEnd });
        } else {
          const newEnd = Math.max(newTime, trimStart + 3); // Ensure minimum 3s duration
          onTrimChange({ start: trimStart, end: newEnd });
        }
      }
    },
    onPanResponderRelease: () => {
      setActiveHandle(null);
    },
    onPanResponderTerminate: () => {
      setActiveHandle(null);
    },
  });

  const startPos = getPositionFromTime(trimStart);
  const endPos = getPositionFromTime(trimEnd);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Drag handles to trim video (min 3 seconds)</Text>
      
      <View style={styles.sliderBackground} {...panResponder.panHandlers}>
        <View style={[styles.backgroundFill, { width: SLIDER_WIDTH }]} />
        
        <View 
          style={[
            styles.trimRange,
            {
              left: startPos,
              width: endPos - startPos,
            }
          ]} 
        />
        
        {/* Start Handle */}
        <View 
          style={[
            styles.handle,
            styles.startHandle,
            { left: startPos },
            disabled && styles.handleDisabled,
          ]} 
        />
        
        {/* End Handle */}
        <View 
          style={[
            styles.handle,
            styles.endHandle,
            { left: endPos },
            disabled && styles.handleDisabled,
          ]} 
        />
      </View>
      
      <View style={styles.timeLabels}>
        <Text style={styles.timeText}>{formatTime(trimStart)}</Text>
        <Text style={styles.durationText}>
          {formatTime(trimEnd - trimStart)}
        </Text>
        <Text style={styles.timeText}>{formatTime(trimEnd)}</Text>
      </View>
    </View>
  );
};

const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  label: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  sliderBackground: {
    height: 40,
    backgroundColor: 'transparent',
    borderRadius: 8,
    marginHorizontal: 10,
    position: 'relative',
  },
  backgroundFill: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
  },
  trimRange: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  handle: {
    position: 'absolute',
    width: 20,
    height: '100%',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 4,
  },
  startHandle: {
    borderRightWidth: 0,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  endHandle: {
    borderLeftWidth: 0,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  handleDisabled: {
    backgroundColor: '#ccc',
    borderColor: '#999',
  },
  timeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 5,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  durationText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: 'bold',
  },
});

export default TrimSlider;