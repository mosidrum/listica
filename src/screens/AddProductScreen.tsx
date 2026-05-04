import React, { useState, useRef } from 'react';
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
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { toastService } from '../services/toastService';
import type { FormState } from '../types/index';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { colors, spacing, typography, shadows, borderRadius } from '../theme';
import { PRODUCT_LIMIT } from '../context/productReducer';

type AddProductNavigationProp = StackNavigationProp<RootStackParamList, 'AddProduct'>;

const initialFormState: FormState = {
  name: '',
  price: '',
  image: null,
  touched: { name: false, price: false, image: false },
};

export default function AddProductScreen() {
  const { addProduct, state } = useProductContext();
  const navigation = useNavigation<AddProductNavigationProp>();

  const [form, setForm] = useState<FormState>(initialFormState);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Shake animation for invalid submit attempt
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  // ── Field change handlers ──────────────────────────────────────────────────

  const handleNameChange = (value: string) =>
    setForm((prev) => ({ ...prev, name: value }));

  const handlePriceChange = (value: string) =>
    setForm((prev) => ({ ...prev, price: value }));

  // ── Focus / blur ──────────────────────────────────────────────────────────

  const handleNameFocus = () => setFocusedField('name');
  const handlePriceFocus = () => setFocusedField('price');

  const handleNameBlur = () => {
    setFocusedField(null);
    setForm((prev) => ({ ...prev, touched: { ...prev.touched, name: true } }));
  };

  const handlePriceBlur = () => {
    setFocusedField(null);
    setForm((prev) => ({ ...prev, touched: { ...prev.touched, price: true } }));
  };

  // ── Image picker ─────────────────────────────────────────────────────────

  const handleImagePickerPress = () => {
    Alert.alert(
      'Select Image',
      'Choose a source for your product image',
      [
        { text: 'Camera', onPress: handleCaptureFromCamera },
        { text: 'Gallery', onPress: handlePickFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handlePickFromGallery = async () => {
    const uri = await pickFromGallery();
    setForm((prev) => ({
      ...prev,
      image: uri,
      touched: { ...prev.touched, image: true },
    }));
  };

  const handleCaptureFromCamera = async () => {
    const uri = await captureFromCamera();
    setForm((prev) => ({
      ...prev,
      image: uri,
      touched: { ...prev.touched, image: true },
    }));
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = () => {
    // Mark all fields touched to reveal any errors
    setForm((prev) => ({
      ...prev,
      touched: { name: true, price: true, image: true },
    }));

    if (!validateForm(form.name, form.price, form.image)) {
      triggerShake();
      return;
    }

    if (state.products.length >= PRODUCT_LIMIT) {
      toastService.show('Product limit reached (5 max)', 'error', 3000);
      return;
    }

    addProduct({
      name: form.name.trim(),
      price: parseFloat(form.price.trim()),
      image: form.image as string,
    });

    toastService.show('Product added successfully', 'success', 3000);
    navigation.navigate('Home');
  };

  // ── Derived state ─────────────────────────────────────────────────────────

  const nameValidation = validateName(form.name);
  const priceValidation = validatePrice(form.price);
  const imageValidation = validateImage(form.image);
  const isFormValid = validateForm(form.name, form.price, form.image);

  const showNameError = form.touched.name && !nameValidation.valid;
  const showPriceError = form.touched.price && !priceValidation.valid;
  const showImageError = form.touched.image && !imageValidation.valid;

  const isNameFocused = focusedField === 'name';
  const isPriceFocused = focusedField === 'price';

  const isNameSuccess = form.touched.name && nameValidation.valid;
  const isPriceSuccess = form.touched.price && priceValidation.valid;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Section header ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Product Details</Text>
            <Text style={styles.sectionSubtitle}>Fill in the information below</Text>
          </View>

          {/* ── Product Name ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Product Name</Text>
            <TextInput
              style={[
                styles.input,
                isNameFocused && styles.inputFocused,
                isNameSuccess && styles.inputSuccess,
                showNameError && styles.inputError,
              ]}
              value={form.name}
              onChangeText={handleNameChange}
              onFocus={handleNameFocus}
              onBlur={handleNameBlur}
              placeholder="e.g. Wireless Headphones"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="next"
              testID="name-input"
              accessibilityLabel="Product name"
            />
            {showNameError && (
              <Text style={styles.errorText} testID="name-error">
                ⚠ {nameValidation.error}
              </Text>
            )}
          </View>

          {/* ── Product Price ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Price</Text>
            <View style={styles.priceInputRow}>
              <View style={styles.priceCurrencyBadge}>
                <Text style={styles.priceCurrency}>$</Text>
              </View>
              <TextInput
                style={[
                  styles.input,
                  styles.priceInput,
                  isPriceFocused && styles.inputFocused,
                  isPriceSuccess && styles.inputSuccess,
                  showPriceError && styles.inputError,
                ]}
                value={form.price}
                onChangeText={handlePriceChange}
                onFocus={handlePriceFocus}
                onBlur={handlePriceBlur}
                placeholder="0.00"
                placeholderTextColor={colors.textTertiary}
                keyboardType="decimal-pad"
                returnKeyType="done"
                testID="price-input"
                accessibilityLabel="Product price"
              />
            </View>
            {showPriceError && (
              <Text style={styles.errorText} testID="price-error">
                ⚠ {priceValidation.error}
              </Text>
            )}
          </View>

          {/* ── Image Picker ── */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Product Image</Text>
            <TouchableOpacity
              style={[
                styles.imagePicker,
                showImageError && styles.imagePickerError,
                form.image && styles.imagePickerFilled,
              ]}
              onPress={handleImagePickerPress}
              testID="image-picker-button"
              accessibilityLabel="Select product image"
              accessibilityRole="button"
            >
              {form.image ? (
                <>
                  <Image
                    source={{ uri: form.image }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                    testID="image-preview"
                    accessibilityLabel="Selected product image preview"
                  />
                  <View style={styles.imageChangeOverlay}>
                    <Text style={styles.imageChangeText}>Tap to change</Text>
                  </View>
                </>
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderIcon}>📷</Text>
                  <Text style={styles.imagePlaceholderText}>Tap to add a photo</Text>
                  <Text style={styles.imagePlaceholderHint}>Camera or Gallery</Text>
                </View>
              )}
            </TouchableOpacity>
            {showImageError && (
              <Text style={styles.errorText} testID="image-error">
                ⚠ {imageValidation.error}
              </Text>
            )}
          </View>

          {/* ── Submit ── */}
          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <TouchableOpacity
              style={[styles.submitButton, !isFormValid && styles.submitButtonDisabled]}
              onPress={handleSubmit}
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
                {isFormValid ? '✓ Save Product' : 'Save Product'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },

  // ── Section header ──
  sectionHeader: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.title,
    fontSize: 22,
  },
  sectionSubtitle: {
    ...typography.caption,
    marginTop: 4,
  },

  // ── Field groups ──
  fieldGroup: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  // ── Text input ──
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    color: colors.textPrimary,
    ...shadows.sm,
  },
  inputFocused: {
    borderColor: colors.borderFocus,
    borderWidth: 2,
    ...shadows.md,
  },
  inputSuccess: {
    borderColor: colors.success,
  },
  inputError: {
    borderColor: colors.borderError,
    borderWidth: 2,
    backgroundColor: colors.errorLight,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },

  // ── Price row ──
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  priceCurrencyBadge: {
    width: 44,
    height: 50,
    backgroundColor: colors.primaryContainer,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  priceCurrency: {
    ...typography.subtitle,
    color: colors.primary,
  },
  priceInput: {
    flex: 1,
  },

  // ── Image picker ──
  imagePicker: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: borderRadius.lg,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagePickerError: {
    borderColor: colors.borderError,
    backgroundColor: colors.errorLight,
  },
  imagePickerFilled: {
    borderStyle: 'solid',
    borderColor: colors.success,
    borderWidth: 2,
  },
  imagePlaceholder: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  imagePlaceholderIcon: {
    fontSize: 36,
    marginBottom: spacing.xs,
  },
  imagePlaceholderText: {
    ...typography.label,
    color: colors.textSecondary,
  },
  imagePlaceholderHint: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  imageChangeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  imageChangeText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // ── Submit button ──
  submitButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
    ...shadows.lg,
  },
  submitButtonDisabled: {
    backgroundColor: colors.surfaceVariant,
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    ...typography.label,
    fontSize: 16,
    color: colors.onPrimary,
    fontWeight: '700',
  },
  submitButtonTextDisabled: {
    color: colors.textDisabled,
  },
});
