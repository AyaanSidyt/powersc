import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<'creator' | 'publisher'>('creator');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);

  const handleAuthSubmit = async () => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      if (activeTab === 'login') {
        const identifier = username.trim() || email.trim();
        if (!identifier || !password) {
          setErrorMessage('Please enter your username/email and password.');
          setIsLoading(false);
          return;
        }

        const res = await login(identifier, password, mfaCode || undefined);
        if (res?.mfaRequired) {
          setMfaRequired(true);
          setIsLoading(false);
          return;
        }

        router.replace('/');
      } else {
        // Sign Up
        if (!email.trim() || !password || !fullName.trim()) {
          setErrorMessage('Please complete all required fields.');
          setIsLoading(false);
          return;
        }

        const generatedUsername = (fullName.trim().replace(/\s+/g, '_').toLowerCase() + Math.floor(Math.random() * 899 + 100));

        await register({
          email: email.trim(),
          password,
          role,
          displayName: fullName.trim(),
          username: generatedUsername,
          businessName: role === 'publisher' ? fullName.trim() : undefined,
          industry: role === 'publisher' ? 'Media & Entertainment' : undefined,
          country: 'United States',
          city: 'New York',
          contactPerson: fullName.trim(),
          ageConfirmed: true,
        });

        router.replace('/');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Banner with Techy Streaming Background and Dark Navy Overlay */}
          <View style={styles.topBannerContainer}>
            <ImageBackground
              source={require('../../assets/images/streaming_bg.png')}
              style={styles.bannerBg}
            >
              <LinearGradient
                colors={['rgba(8, 12, 24, 0.45)', 'rgba(10, 15, 30, 0.92)', '#0A0713']}
                style={styles.bannerOverlay}
              >
                {/* Logo.png centered on top banner */}
                <Image
                  source={require('../../assets/images/logo.png')}
                  style={styles.headerLogo}
                  resizeMode="contain"
                />
              </LinearGradient>
            </ImageBackground>
          </View>

          {/* Main Card Container */}
          <View style={styles.cardContainer}>
            {/* Login & Sign Up Tab Switcher Buttons */}
            <View style={styles.tabSwitcherRow}>
              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'login' && styles.activeTabButton]}
                activeOpacity={0.8}
                onPress={() => setActiveTab('login')}
              >
                {activeTab === 'login' ? (
                  <LinearGradient
                    colors={['#9333EA', '#8B3DFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.activeTabGradient}
                  >
                    <Text style={styles.activeTabText}>Login</Text>
                  </LinearGradient>
                ) : (
                  <Text style={styles.inactiveTabText}>Login</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tabButton, activeTab === 'signup' && styles.activeTabButton]}
                activeOpacity={0.8}
                onPress={() => setActiveTab('signup')}
              >
                {activeTab === 'signup' ? (
                  <LinearGradient
                    colors={['#9333EA', '#8B3DFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.activeTabGradient}
                  >
                    <Text style={styles.activeTabText}>Sign Up</Text>
                  </LinearGradient>
                ) : (
                  <Text style={styles.inactiveTabText}>Sign Up</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Error Message Banner */}
            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color="#EF4444" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* LOGIN FORM VIEW */}
            {activeTab === 'login' ? (
              <View style={styles.formContent}>
                <Text style={styles.formTitle}>Welcome Back</Text>
                <Text style={styles.formSubtitle}>Enter your credentials to continue</Text>

                {/* Username Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Username or Email</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="person-outline" size={20} color="#8E8C9A" />
                    <TextInput
                      style={styles.inputField}
                      placeholder="Username or email"
                      placeholderTextColor="#6B7280"
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="key-outline" size={20} color="#8E8C9A" />
                    <TextInput
                      style={styles.inputField}
                      placeholder="••••••••"
                      placeholderTextColor="#6B7280"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                        size={20}
                        color="#8E8C9A"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* MFA Code Input if required */}
                {mfaRequired && (
                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: '#E5C158' }]}>
                      Two-Factor Authentication Code (MFA)
                    </Text>
                    <View style={[styles.inputBox, { borderColor: '#E5C158' }]}>
                      <Ionicons name="shield-checkmark-outline" size={20} color="#E5C158" />
                      <TextInput
                        style={styles.inputField}
                        placeholder="6-digit code"
                        placeholderTextColor="#6B7280"
                        keyboardType="number-pad"
                        maxLength={6}
                        value={mfaCode}
                        onChangeText={setMfaCode}
                      />
                    </View>
                  </View>
                )}

                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.forgotPasswordText}>Forgot Password ?</Text>
                </TouchableOpacity>

                {/* Gradient Action Button */}
                <TouchableOpacity
                  style={styles.actionButtonContainer}
                  activeOpacity={0.85}
                  onPress={handleAuthSubmit}
                  disabled={isLoading}
                >
                  <LinearGradient
                    colors={['#9333EA', '#8B3DFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.actionButtonText}>Log in</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Social Divider */}
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>Or continue with</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Social Media Buttons */}
                <View style={styles.socialRow}>
                  <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                    <Ionicons name="logo-google" size={22} color="#EA4335" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                    <Ionicons name="logo-apple" size={22} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              /* SIGN UP FORM VIEW */
              <View style={styles.formContent}>
                <Text style={styles.formTitle}>Join POS™ Marketplace</Text>
                <Text style={styles.formSubtitle}>Direct access to real industry opportunities</Text>

                {/* Role Switcher */}
                <View style={styles.roleSwitcherRow}>
                  <TouchableOpacity
                    style={[styles.roleChoice, role === 'creator' && styles.roleChoiceActive]}
                    onPress={() => setRole('creator')}
                  >
                    <Ionicons
                      name="sparkles"
                      size={16}
                      color={role === 'creator' ? '#E5C158' : '#8E8C9A'}
                    />
                    <Text
                      style={[
                        styles.roleChoiceText,
                        role === 'creator' && styles.roleChoiceTextActive,
                      ]}
                    >
                      I am a Creator
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.roleChoice, role === 'publisher' && styles.roleChoiceActive]}
                    onPress={() => setRole('publisher')}
                  >
                    <Ionicons
                      name="briefcase"
                      size={16}
                      color={role === 'publisher' ? '#9333EA' : '#8E8C9A'}
                    />
                    <Text
                      style={[
                        styles.roleChoiceText,
                        role === 'publisher' && styles.roleChoiceTextActive,
                      ]}
                    >
                      I am a Publisher
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Email Address Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Email address</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="mail-outline" size={20} color="#8E8C9A" />
                    <TextInput
                      style={styles.inputField}
                      placeholder="yourname@domain.com"
                      placeholderTextColor="#6B7280"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                {/* Your Name / Organization Name */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    {role === 'publisher' ? 'Company / Business Name' : 'Your Full Name'}
                  </Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="person-outline" size={20} color="#8E8C9A" />
                    <TextInput
                      style={styles.inputField}
                      placeholder={role === 'publisher' ? 'Def Jam / Netflix' : 'Anthony Miller'}
                      placeholderTextColor="#6B7280"
                      value={fullName}
                      onChangeText={setFullName}
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Password (min 8 chars, 1 uppercase, 1 number)</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="key-outline" size={20} color="#8E8C9A" />
                    <TextInput
                      style={styles.inputField}
                      placeholder="••••••••"
                      placeholderTextColor="#6B7280"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                        size={20}
                        color="#8E8C9A"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Gradient Action Button */}
                <TouchableOpacity
                  style={styles.actionButtonContainer}
                  activeOpacity={0.85}
                  onPress={handleAuthSubmit}
                  disabled={isLoading}
                >
                  <LinearGradient
                    colors={['#9333EA', '#8B3DFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.actionButtonText}>
                        Create {role === 'publisher' ? 'Publisher' : 'Creator'} Account
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.forgotPasswordText}>Forgot Password ?</Text>
                </TouchableOpacity>

                {/* Gradient Action Button */}
                <TouchableOpacity
                  style={styles.actionButtonContainer}
                  activeOpacity={0.85}
                  onPress={handleAuthSubmit}
                >
                  <LinearGradient
                    colors={['#A855F7', '#EF4444']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    <Text style={styles.actionButtonText}>Sign up</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Social Divider */}
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>Or sign up with</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Social Media Buttons */}
                <View style={styles.socialRow}>
                  <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                    <Ionicons name="logo-google" size={22} color="#EA4335" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                    <Ionicons name="logo-facebook" size={22} color="#1877F2" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                    <Ionicons name="logo-twitter" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0713',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  topBannerContainer: {
    height: 220,
    width: '100%',
  },
  bannerBg: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  headerLogo: {
    width: 100,
    height: 100,
  },
  cardContainer: {
    backgroundColor: '#140E24',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: '#281C42',
    marginTop: -24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    minHeight: 500,
  },
  tabSwitcherRow: {
    flexDirection: 'row',
    backgroundColor: '#1D1433',
    borderRadius: 25,
    padding: 4,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2E2052',
  },
  tabButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activeTabButton: {
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  activeTabGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  activeTabText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  inactiveTabText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
  },
  formContent: {
    width: '100%',
  },
  formTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  formSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1330',
    borderWidth: 1,
    borderColor: '#2E2050',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputField: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 10,
    padding: 0,
  },
  forgotPasswordText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 16,
  },
  actionButtonContainer: {
    marginTop: 10,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  actionButtonGradient: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#291C44',
  },
  dividerText: {
    color: '#6B7280',
    fontSize: 12,
    marginHorizontal: 12,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  socialButton: {
    width: 60,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#1C1330',
    borderWidth: 1,
    borderColor: '#2E2050',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  roleSwitcherRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
    marginTop: 10,
  },
  roleChoice: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#1C1330',
    borderWidth: 1,
    borderColor: '#2E2050',
  },
  roleChoiceActive: {
    borderColor: '#9333EA',
    backgroundColor: '#261742',
  },
  roleChoiceText: {
    color: '#8E8C9A',
    fontSize: 12,
    fontWeight: '600',
  },
  roleChoiceTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
