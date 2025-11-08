import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import VideoPlayer from '../components/VideoPlayer';

type Props = NativeStackScreenProps<RootStackParamList, 'Export'>;

// Simple mock export function
const mockExportVideo = async (
  videoUri: string,
  trimStart: number,
  trimEnd: number,
  textOverlays: any[]
): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // In a real app, this would be the actual processed video path
      // For now, we'll return the original URI but simulate processing
      resolve(videoUri);
    }, 2000);
  });
};

const ExportScreen: React.FC<Props> = ({ route, navigation }) => {
  const { videoUri, trimStart, trimEnd, textOverlays } = route.params;
  const [exporting, setExporting] = useState<boolean>(true);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportedPath, setExportedPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const exportVideo = async () => {
      try {
        setExporting(true);
        setError(null);
        
        // Simulate progress
        const progressInterval = setInterval(() => {
          setExportProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + 10;
          });
        }, 300);

        // Process the video
        const outputPath = await mockExportVideo(videoUri, trimStart, trimEnd, textOverlays);
        
        clearInterval(progressInterval);
        setExportProgress(100);
        setExportedPath(outputPath);
        
      } catch (err) {
        setError('Failed to export video. Please try again.');
      } finally {
        setExporting(false);
      }
    };

    exportVideo();
  }, [videoUri, trimStart, trimEnd, textOverlays]);

  const handleDone = () => {
    navigation.popToTop();
  };

  const handleRetry = () => {
    setExporting(true);
    setExportProgress(0);
    setError(null);
    
    setTimeout(() => {
      setExporting(false);
      setExportedPath(videoUri); // Mock success
    }, 1000);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Export Video</Text>
      
      {exporting && (
        <View style={styles.exportingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.exportingText}>Processing your video...</Text>
          <Text style={styles.progressText}>{exportProgress}%</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${exportProgress}%` }
              ]} 
            />
          </View>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Retry Export</Text>
          </TouchableOpacity>
        </View>
      )}

      {exportedPath && (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>✅ Video Processing Complete!</Text>
          <Text style={styles.successSubtext}>
            Trim: {formatTime(trimStart)} - {formatTime(trimEnd)} ({formatTime(trimEnd - trimStart)})
          </Text>
          <Text style={styles.successSubtext}>
            Text overlays: {textOverlays.length}
          </Text>

          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Preview:</Text>
            <VideoPlayer
              videoUri={exportedPath}
              trimStart={trimStart}
              trimEnd={trimEnd}
              textOverlays={textOverlays}
              style={styles.previewPlayer}
            />
          </View>

          <View style={styles.noteBox}>
            <Text style={styles.noteText}>
              Note: This is a demo. In a real app, the video would be actually processed with trim and text overlays applied.
            </Text>
          </View>

          <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  exportingContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  exportingText: {
    fontSize: 16,
    marginTop: 10,
    marginBottom: 20,
    color: '#333',
  },
  progressText: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  successContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#34C759',
    marginBottom: 10,
    textAlign: 'center',
  },
  successSubtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    textAlign: 'center',
  },
  previewSection: {
    width: '100%',
    marginVertical: 20,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  previewPlayer: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
  },
  noteBox: {
    padding: 15,
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  noteText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
    lineHeight: 16,
  },
  doneButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ExportScreen;