import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'VideoImport'>;

const VideoImportScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const openAppSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  // ✅ Request permissions for Android versions < 14
  const requestMediaPermissions = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          const grants = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          ]);

          const videoGranted =
            grants[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
            PermissionsAndroid.RESULTS.GRANTED;
          const imageGranted =
            grants[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
            PermissionsAndroid.RESULTS.GRANTED;

          return videoGranted && imageGranted;
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: 'Storage Access Required',
              message: 'App needs access to your storage to select videos.',
              buttonPositive: 'Allow',
              buttonNegative: 'Deny',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      }
      return true;
    } catch (err) {
      console.warn('Permission error:', err);
      return false;
    }
  };

  // ✅ Request permissions for camera recording
  const requestCameraPermissions = async (): Promise<boolean> => {
    try {
      const grants = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);

      const cameraGranted =
        grants[PermissionsAndroid.PERMISSIONS.CAMERA] === PermissionsAndroid.RESULTS.GRANTED;
      const audioGranted =
        grants[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === PermissionsAndroid.RESULTS.GRANTED;

      return cameraGranted && audioGranted;
    } catch (err) {
      console.warn('Camera permission error:', err);
      return false;
    }
  };

  // ✅ Pick a video from gallery
  const handlePickVideo = async () => {
    setLoading(true);
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await requestMediaPermissions();
        if (!hasPermission) {
          Alert.alert(
            'Permission Required',
            'Please grant storage or media permissions to select videos.'
          );
          setLoading(false);
          return;
        }
      }

      const result = await launchImageLibrary({
        mediaType: 'video',
        videoQuality: 'high',
        selectionLimit: 1,
      });

      if (result.didCancel) {
        console.log('User cancelled picker');
      } else if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Failed to open gallery.');
      } else if (result.assets && result.assets[0]?.uri) {
        const video = result.assets[0];
        navigation.navigate('Editor', {
          videoUri: video.uri,
          videoInfo: {
            duration: video.duration || 0,
            width: video.width || 0,
            height: video.height || 0,
          },
        });
      } else {
        Alert.alert('Error', 'Failed to select video. Please try again.');
      }
    } catch (error) {
      console.error('Video pick error:', error);
      Alert.alert('Error', 'Failed to select video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Record a new video
  const handleRecordVideo = async () => {
    setLoading(true);
    try {
      const granted = await requestCameraPermissions();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Please grant camera and microphone permissions.'
        );
        setLoading(false);
        return;
      }

      const result = await launchCamera({
        mediaType: 'video',
        videoQuality: 'high',
        includeExtra: true,
      });

      if (result.didCancel) {
        console.log('User cancelled recording');
      } else if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Failed to open camera.');
      } else if (result.assets && result.assets[0]?.uri) {
        const video = result.assets[0];
        navigation.navigate('Editor', {
          videoUri: video.uri,
          videoInfo: {
            duration: video.duration || 0,
            width: video.width || 0,
            height: video.height || 0,
          },
        });
      } else {
        Alert.alert('Error', 'Failed to record video. Please try again.');
      }
    } catch (error) {
      console.error('Video record error:', error);
      Alert.alert('Error', 'Failed to record video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPermissionText = () => {
    return Platform.select({
      android:
        '• Android 13+: App requests access to photos/videos.\n• Android 14+: Uses system media picker (no manual permission needed).\n• Camera & Microphone: For recording new videos.',
      ios: '• Photos: For gallery access\n• Camera & Microphone: For recording',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Video Editor</Text>
      <Text style={styles.subtitle}>Select or record a video to edit</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.importButton]}
          onPress={handlePickVideo}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.buttonText}>Choose from Gallery</Text>
              <Text style={styles.buttonSubtext}>
                Uses Android Photo Picker (safe & permission-aware)
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.recordButton]}
          onPress={handleRecordVideo}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.buttonText}>Record Video</Text>
              <Text style={styles.buttonSubtext}>Use camera & microphone</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.permissionInfo}>
        <Text style={styles.permissionTitle}>Required Permissions:</Text>
        <Text style={styles.permissionText}>{getPermissionText()}</Text>
        <Text style={styles.permissionNote}>
          Android 14+ automatically manages media access — no manual settings needed.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#333' },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 50, color: '#666' },
  buttonContainer: { gap: 15, marginBottom: 30 },
  button: {
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  importButton: { backgroundColor: '#007AFF' },
  recordButton: { backgroundColor: '#34C759' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600', textAlign: 'center' },
  buttonSubtext: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4, textAlign: 'center' },
  permissionInfo: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA000',
  },
  permissionTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  permissionText: { fontSize: 12, color: '#666', lineHeight: 18, marginBottom: 8 },
  permissionNote: { fontSize: 11, color: '#FFA000', fontStyle: 'italic' },
});

export default VideoImportScreen;
