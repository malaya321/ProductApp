import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import VideoImportScreen from '../screens/VideoImportScreen';
import EditorScreen from '../screens/EditorScreen';
import ExportScreen from '../screens/ExportScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="VideoImport">
        <Stack.Screen 
          name="VideoImport" 
          component={VideoImportScreen}
          options={{ title: 'Select Video' }}
        />
        <Stack.Screen 
          name="Editor" 
          component={EditorScreen}
          options={{ title: 'Edit Video' }}
        />
        <Stack.Screen 
          name="Export" 
          component={ExportScreen}
          options={{ title: 'Export Video' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;