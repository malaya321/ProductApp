import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useVideoEditor } from '../hooks/useVideoEditor';
import VideoPlayer, { VideoPlayerRef } from '../components/VideoPlayer';
import TrimSlider from '../components/TrimSlider';
import TextOverlayEditor from '../components/TextOverlayEditor';

type Props = NativeStackScreenProps<RootStackParamList, 'Editor'>;

const EditorScreen: React.FC<Props> = ({ route, navigation }) => {
  const { videoUri, videoInfo } = route.params;
  const videoRef = useRef<VideoPlayerRef>(null);
  
  const {
    videoInfo: editorVideoInfo,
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
  } = useVideoEditor(videoUri);

  const [showTextEditor, setShowTextEditor] = useState<boolean>(false);
  const [editingText, setEditingText] = useState<any>(null);

  // Initialize video info with actual duration
  useEffect(() => {
    if (videoInfo && !editorVideoInfo) {
      updateVideoInfo({
        uri: videoUri,
        duration: videoInfo.duration > 0 ? videoInfo.duration : 30, // Fallback duration
        width: videoInfo.width,
        height: videoInfo.height,
      });
    }
  }, [videoInfo, editorVideoInfo, videoUri, updateVideoInfo]);

  const handleExport = (): void => {
    if (!canExport()) {
      Alert.alert('Invalid Selection', 'Video must be at least 3 seconds long after trimming.');
      return;
    }
    
    if (!editorVideoInfo) {
      Alert.alert('Error', 'Video information not available.');
      return;
    }

    navigation.navigate('Export', {
      videoUri,
      trimStart,
      trimEnd,
      textOverlays,
      videoDuration: editorVideoInfo.duration,
    });
  };

  const handleAddText = (): void => {
    const newText = {
      id: Date.now().toString(),
      text: 'Your Text Here',
      position: { x: 50, y: 50 },
      size: { width: 200, height: 50 },
      style: {
        fontSize: 24,
        color: '#FFFFFF',
        fontFamily: 'System',
        textAlign: 'center',
      }
    };
    addTextOverlay(newText);
    setEditingText(newText);
    setShowTextEditor(true);
  };

  const handleEditText = (textOverlay: any): void => {
    setEditingText(textOverlay);
    setShowTextEditor(true);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!editorVideoInfo) {
    return (
      <View style={styles.container}>
        <Text>Loading video information...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Video Preview */}
        <View style={styles.videoSection}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <VideoPlayer
            ref={videoRef}
            videoUri={videoUri}
            trimStart={trimStart}
            trimEnd={trimEnd}
            textOverlays={textOverlays}
            style={styles.videoPlayer}
          />
        </View>

        {/* Trim Controls */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trim Video</Text>
            <TouchableOpacity
              style={[styles.toggleButton, isTrimming && styles.toggleButtonActive]}
              onPress={() => setIsTrimming(!isTrimming)}
            >
              <Text style={styles.toggleButtonText}>
                {isTrimming ? 'Editing...' : 'Edit Trim'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TrimSlider
            duration={editorVideoInfo.duration}
            trimStart={trimStart}
            trimEnd={trimEnd}
            onTrimChange={updateTrim}
            disabled={!isTrimming}
          />
          
          <View style={styles.timeDisplay}>
            <Text style={styles.timeText}>
              Start: {formatTime(trimStart)}
            </Text>
            <Text style={styles.timeText}>
              End: {formatTime(trimEnd)}
            </Text>
            <Text style={[styles.timeText, styles.durationText]}>
              Duration: {formatTime(trimEnd - trimStart)}
            </Text>
          </View>
        </View>

        {/* Text Overlays */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Text Overlays</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddText}
            >
              <Text style={styles.addButtonText}>+ Add Text</Text>
            </TouchableOpacity>
          </View>

          {textOverlays.map((overlay) => (
            <TouchableOpacity
              key={overlay.id}
              style={styles.textOverlayItem}
              onPress={() => handleEditText(overlay)}
            >
              <Text style={styles.textOverlayPreview}>{overlay.text}</Text>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => removeTextOverlay(overlay.id)}
              >
                <Text style={styles.deleteButtonText}>×</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Export Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.exportButton, !canExport() && styles.exportButtonDisabled]}
          onPress={handleExport}
          disabled={!canExport()}
        >
          <Text style={styles.exportButtonText}>
            Export Video ({formatTime(trimEnd - trimStart)})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Text Editor Modal */}
      <Modal
        visible={showTextEditor}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTextEditor(false)}
      >
        <TextOverlayEditor
          textOverlay={editingText}
          onSave={updateTextOverlay}
          onClose={() => setShowTextEditor(false)}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  videoSection: {
    backgroundColor: '#000',
    margin: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  videoPlayer: {
    width: '100%',
    height: 250,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
  },
  toggleButtonActive: {
    backgroundColor: '#007AFF',
  },
  toggleButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  durationText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#34C759',
    borderRadius: 15,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  textOverlayItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    marginBottom: 5,
  },
  textOverlayPreview: {
    fontSize: 14,
    color: '#333',
  },
  deleteButton: {
    padding: 5,
  },
  deleteButtonText: {
    fontSize: 18,
    color: '#FF3B30',
    fontWeight: 'bold',
  },
  footer: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  exportButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  exportButtonDisabled: {
    backgroundColor: '#ccc',
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default EditorScreen;