/**
 * Tests for Image_Picker module.
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

// ---------------------------------------------------------------------------
// Mock expo-image-picker
// ---------------------------------------------------------------------------

const mockRequestMediaLibraryPermissionsAsync = jest.fn();
const mockRequestCameraPermissionsAsync = jest.fn();
const mockLaunchImageLibraryAsync = jest.fn();
const mockLaunchCameraAsync = jest.fn();

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: mockRequestMediaLibraryPermissionsAsync,
  requestCameraPermissionsAsync: mockRequestCameraPermissionsAsync,
  launchImageLibraryAsync: mockLaunchImageLibraryAsync,
  launchCameraAsync: mockLaunchCameraAsync,
  MediaTypeOptions: { Images: 'Images' },
}));

import { pickFromGallery, captureFromCamera } from './imagePicker';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TEST_URI = 'file:///path/to/image.jpg';

const grantMediaLibrary = () =>
  mockRequestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'granted' });
const denyMediaLibrary = () =>
  mockRequestMediaLibraryPermissionsAsync.mockResolvedValue({ status: 'denied' });
const grantCamera = () =>
  mockRequestCameraPermissionsAsync.mockResolvedValue({ status: 'granted' });
const denyCamera = () =>
  mockRequestCameraPermissionsAsync.mockResolvedValue({ status: 'denied' });

// ---------------------------------------------------------------------------
// pickFromGallery
// ---------------------------------------------------------------------------

describe('pickFromGallery', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('returns the image URI when permission is granted and an image is selected', async () => {
    grantMediaLibrary();
    mockLaunchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: TEST_URI }] });
    expect(await pickFromGallery()).toBe(TEST_URI);
  });

  it('returns null when media library permission is denied', async () => {
    denyMediaLibrary();
    expect(await pickFromGallery()).toBeNull();
  });

  it('does not launch the image library when permission is denied', async () => {
    denyMediaLibrary();
    await pickFromGallery();
    expect(mockLaunchImageLibraryAsync).not.toHaveBeenCalled();
  });

  it('returns null when the user cancels the picker', async () => {
    grantMediaLibrary();
    mockLaunchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: [] });
    expect(await pickFromGallery()).toBeNull();
  });

  it('returns null when assets array is empty', async () => {
    grantMediaLibrary();
    mockLaunchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [] });
    expect(await pickFromGallery()).toBeNull();
  });

  it('launches the image library with correct options', async () => {
    grantMediaLibrary();
    mockLaunchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: TEST_URI }] });
    await pickFromGallery();
    expect(mockLaunchImageLibraryAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mediaTypes: 'Images', quality: 0.8 }),
    );
  });
});

// ---------------------------------------------------------------------------
// captureFromCamera
// ---------------------------------------------------------------------------

describe('captureFromCamera', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('returns the image URI when permission is granted and a photo is captured', async () => {
    grantCamera();
    mockLaunchCameraAsync.mockResolvedValue({ canceled: false, assets: [{ uri: TEST_URI }] });
    expect(await captureFromCamera()).toBe(TEST_URI);
  });

  it('returns null when camera permission is denied', async () => {
    denyCamera();
    expect(await captureFromCamera()).toBeNull();
  });

  it('does not launch the camera when permission is denied', async () => {
    denyCamera();
    await captureFromCamera();
    expect(mockLaunchCameraAsync).not.toHaveBeenCalled();
  });

  it('returns null when the user cancels the camera', async () => {
    grantCamera();
    mockLaunchCameraAsync.mockResolvedValue({ canceled: true, assets: [] });
    expect(await captureFromCamera()).toBeNull();
  });

  it('returns null when assets array is empty', async () => {
    grantCamera();
    mockLaunchCameraAsync.mockResolvedValue({ canceled: false, assets: [] });
    expect(await captureFromCamera()).toBeNull();
  });

  it('launches the camera with correct options', async () => {
    grantCamera();
    mockLaunchCameraAsync.mockResolvedValue({ canceled: false, assets: [{ uri: TEST_URI }] });
    await captureFromCamera();
    expect(mockLaunchCameraAsync).toHaveBeenCalledWith(
      expect.objectContaining({ mediaTypes: 'Images', quality: 0.8 }),
    );
  });
});
