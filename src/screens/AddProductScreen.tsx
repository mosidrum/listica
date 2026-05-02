/**
 * AddProductScreen — form for creating a new product.
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.4, 3.5, 3.6, 7.1, 7.2, 7.3, 7.4
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useProductContext } from '../context/ProductContext';
import {
  validateName,
  validatePrice,
  validateImage,
  validateForm,
} from '../services/validator';
import { pickFromGallery, captureFromCamera } from '../services/imagePicker';
import type { FormState } from '../types/index';
import type { RootStackParamList } from '../navigation/RootNavigator';

type AddProductNavigationProp = StackNavigationProp<
  RootStackParamList,
  'AddProduct'
>;

/** Initial form state with all fields empty and nothing touched. */
const initialFormState: FormState = {
  name: '',
  price: '',
  image: null,
  touched: {
    name: false,
    price: false,
    image: false,
  },
};

/**
 * AddProductScreen renders the product creation form.
 * Validates fields on blur, disables submit when the form is invalid,
 * and navigates back to Home_Screen on successful submission.
 */
export default function AddProductScreen() {
  const { addProduct } = useProductContext();
  const navigation = useNavigation<AddProductNavigationProp>();

  const [form, setForm] = useState<FormState>(initialFormState);

  // ─── Field change handlers ────────────────────────────────────────────────

  const handleNameChange = (value: string) => {
    setForm((prev) => ({ ...prev, name: value }));
  };

  const handlePriceChange = (value: string) => {
    setForm((prev) => ({ ...prev, price: value }));
  };

  // ─── Blur handlers (mark field as touched) ────────────────────────────────

  const handleNameBlur = () => {
    setForm((prev) => ({
      ...prev,
      touched: { ...prev.touched, name: true },
    }));
  };

  const handlePriceBlur = () => {
    setForm((prev) => ({
      ...prev,
      touched: { ...prev.touched, price: true },
    }));
  };

  // ─── Image picker ─────────────────────────────────────────────────────────

  /**
   * Shows an ActionSheet-style Alert with Camera / Gallery options.
   * Requirement 7.1
   */
  const handleImagePickerPress = () => {
    Alert.alert(
      'Select Image',
      'Choose a source for your product image',
      [
        {
          text: 'Camera',
          onPress: handleCaptureFromCamera,
        },
        {
          text: 'Gallery',
          onPress: handlePickFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  /**
   * Launches the gallery picker and updates form state.
   * Requirement 7.2
   */
  const handlePickFromGallery = async () => {
    const uri = await pickFromGallery();
    setForm((prev) => ({
      ...prev,
      image: uri,
      touched: { ...prev.touched, image: true },
    }));
  };

  /**
   * Launches the camera and updates form state.
   * Requirement 7.3
   */
  const handleCaptureFromCamera = async () => {
    const uri = await captureFromCamera();
    setForm((prev) => ({
      ...prev,
      image: uri,
      touched: { ...prev.touched, image: true },
    }));
  };

  // ─── Submit ───────────────────────────────────────────────────────────────

  /**
   * Submits the form: adds the product via context and navigates back.
   * Requirements: 2.4, 2.5
   */
  const handleSubmit = () => {
    if (!validateForm(form.name, form.price, form.image)) {
      return;
    }

    addProduct({
      name: form.name.trim(),
      price: parseFloat(form.price.trim()),
      image: form.image as string,
    });

    navigation.navigate('Home');
  };

  // ─── Derived validation state ─────────────────────────────────────────────

  const nameValidation = validateName(form.name);
  const priceValidation = validatePrice(form.price);
  const imageValidation = validateImage(form.image);
  const isFormValid = validateForm(form.name, form.price, form.image);

  const showNameError = form.touched.name && !nameValidation.valid;
  const showPriceError = form.touched.price && !priceValidation.valid;
  const showImageError = form.touched.image && !imageValidation.valid;

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Product Name ── */}
        <Text style={styles.label}>Product Name</Text>
        <TextInput
          style={[styles.input, showNameError && styles.inputError]}
          value={form.name}
          onChangeText={handleNameChange}
          onBlur={handleNameBlur}
          placeholder="Enter product name"
          returnKeyType="next"
          testID="name-input"
          accessibilityLabel="Product name"
        />
        {showNameError && (
          <Text style={styles.errorText} testID="name-error">
            {nameValidation.error}
          </Text>
        )}

        {/* ── Product Price ── */}
        <Text style={styles.label}>Price ($)</Text>
        <TextInput
          style={[styles.input, showPriceError && styles.inputError]}
          value={form.price}
          onChangeText={handlePriceChange}
          onBlur={handlePriceBlur}
          placeholder="Enter product price"
          keyboardType="decimal-pad"
          returnKeyType="done"
          testID="price-input"
          accessibilityLabel="Product price"
        />
        {showPriceError && (
          <Text style={styles.errorText} testID="price-error">
            {priceValidation.error}
          </Text>
        )}

        {/* ── Image Picker ── */}
        <Text style={styles.label}>Product Image</Text>
        <TouchableOpacity
          style={[styles.imagePicker, showImageError && styles.imagePickerError]}
          onPress={handleImagePickerPress}
          testID="image-picker-button"
          accessibilityLabel="Select product image"
          accessibilityRole="button"
        >
          {form.image ? (
            <Image
              source={{ uri: form.image }}
              style={styles.imagePreview}
              resizeMode="cover"
              testID="image-preview"
              accessibilityLabel="Selected product image preview"
            />
          ) : (
            <Text style={styles.imagePickerText}>Tap to select an image</Text>
          )}
        </TouchableOpacity>
        {showImageError && (
          <Text style={styles.errorText} testID="image-error">
            {imageValidation.error}
          </Text>
        )}

        {/* ── Submit Button ── */}
        <TouchableOpacity
          style={[styles.submitButton, !isFormValid && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!isFormValid}
          testID="submit-button"
          accessibilityLabel="Submit product"
          accessibilityRole="button"
          accessibilityState={{ disabled: !isFormValid }}
        >
          <Text
            style={[
              styles.submitButtonText,
              !isFormValid && styles.submitButtonTextDisabled,
            ]}
          >
            Add Product
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#f5f5f5',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: '#222',
  },
  inputError: {
    borderColor: '#e53935',
  },
  errorText: {
    fontSize: 12,
    color: '#e53935',
    marginTop: 4,
  },
  imagePicker: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagePickerError: {
    borderColor: '#e53935',
  },
  imagePickerText: {
    fontSize: 15,
    color: '#888',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  submitButton: {
    marginTop: 32,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#b0c4de',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  submitButtonTextDisabled: {
    color: '#e8e8e8',
  },
});
