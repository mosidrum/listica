/**
 * Image_Picker module.
 * Wraps expo-image-picker calls, handles permission checks, and returns
 * the image URI or null on cancellation/denial.
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

import * as ImagePicker from 'expo-image-picker';

/**
 * Opens the device gallery for the user to select an image.
 * Requests media library permission first.
 *
 * @returns The URI of the selected image, or null if permission is denied
 *          or the user cancels the picker.
 * Requirements: 7.1, 7.2, 7.4
 */
export async function pickFromGallery(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (status !== 'granted') {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  return result.assets[0].uri;
}

/**
 * Opens the device camera for the user to capture a photo.
 * Requests camera permission first.
 *
 * @returns The URI of the captured image, or null if permission is denied
 *          or the user cancels the camera.
 * Requirements: 7.1, 7.3, 7.4
 */
export async function captureFromCamera(): Promise<string | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();

  if (status !== 'granted') {
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  return result.assets[0].uri;
}
