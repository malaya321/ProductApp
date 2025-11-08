import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
// @ts-ignore: missing type declarations for @react-native-community/slider
import Slider from '@react-native-community/slider';
import { TextOverlay } from '../types/VideoEditor';

interface TextOverlayEditorProps {
  textOverlay: TextOverlay | null;
  onSave: (overlay: TextOverlay) => void;
  onClose: () => void;
}

const TextOverlayEditor: React.FC<TextOverlayEditorProps> = ({
  textOverlay,
  onSave,
  onClose,
}) => {
  const [text, setText] = useState<string>('');
  const [fontSize, setFontSize] = useState<number>(24);
  const [color, setColor] = useState<string>('#FFFFFF');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');

  useEffect(() => {
    if (textOverlay) {
      setText(textOverlay.text);
      setFontSize(textOverlay.style.fontSize);
      setColor(textOverlay.style.color);
      setTextAlign(textOverlay.style.textAlign as 'left' | 'center' | 'right');
    }
  }, [textOverlay]);

  const handleSave = () => {
    if (textOverlay) {
      const updatedOverlay: TextOverlay = {
        ...textOverlay,
        text,
        style: {
          ...textOverlay.style,
          fontSize,
          color,
          textAlign,
        },
      };
      onSave(updatedOverlay);
    }
    onClose();
  };

  if (!textOverlay) {
    return null;
  }

  const colors = ['#FFFFFF', '#FF3B30', '#34C759', '#007AFF', '#FFCC00', '#000000'];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit Text</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Text Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Text Content</Text>
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder="Enter text here"
            multiline
          />
        </View>

        {/* Font Size */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Font Size: {fontSize}</Text>
          <Slider
            style={styles.slider}
            minimumValue={12}
            maximumValue={72}
            step={2}
            value={fontSize}
            onValueChange={setFontSize}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#e0e0e0"
          />
        </View>

        {/* Text Alignment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alignment</Text>
          <View style={styles.alignmentContainer}>
            {(['left', 'center', 'right'] as const).map((align) => (
              <TouchableOpacity
                key={align}
                style={[
                  styles.alignmentButton,
                  textAlign === align && styles.alignmentButtonActive,
                ]}
                onPress={() => setTextAlign(align)}
              >
                <Text style={[
                  styles.alignmentText,
                  textAlign === align && styles.alignmentTextActive,
                ]}>
                  {align === 'left' ? '←' : align === 'center' ? '⨀' : '→'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Color Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color</Text>
          <View style={styles.colorContainer}>
            {colors.map((colorOption) => (
              <TouchableOpacity
                key={colorOption}
                style={[
                  styles.colorButton,
                  { backgroundColor: colorOption },
                  color === colorOption && styles.colorButtonActive,
                ]}
                onPress={() => setColor(colorOption)}
              />
            ))}
          </View>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <View style={styles.previewContainer}>
            <Text style={[
              styles.previewText,
              {
                fontSize,
                color,
                textAlign,
              }
            ]}>
              {text || 'Preview Text'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cancelButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  alignmentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  alignmentButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    minWidth: 60,
    alignItems: 'center',
  },
  alignmentButtonActive: {
    backgroundColor: '#007AFF',
  },
  alignmentText: {
    fontSize: 18,
    color: '#333',
  },
  alignmentTextActive: {
    color: '#fff',
  },
  colorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 5,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonActive: {
    borderColor: '#007AFF',
    transform: [{ scale: 1.2 }],
  },
  previewContainer: {
    padding: 20,
    backgroundColor: '#333',
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  previewText: {
    fontWeight: '600',
  },
});

export default TextOverlayEditor;