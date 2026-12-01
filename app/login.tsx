import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  useState,
} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';

type Mode = 'login' | 'register';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>('login');
  const [instituteName, setInstituteName] = useState('');
  const [instituteSlug, setInstituteSlug] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const handleSubmit = async () => {
    setError('');

    const cleanSlug = instituteSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!cleanSlug || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }

    if (isRegister && (!instituteName.trim() || !ownerName.trim())) {
      setError('Please enter the institute and owner name.');
      return;
    }

    if (isRegister && password.length < 12) {
      setError('Registration password must contain at least 12 characters.');
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        await signUp({
          instituteName: instituteName.trim(),
          instituteSlug: cleanSlug,
          ownerName: ownerName.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
      } else {
        await signIn({
          instituteSlug: cleanSlug,
          email: email.trim().toLowerCase(),
          password,
        });
      }
    } catch (err) {
      const fieldErrors = (
        err as { errors?: Array<{ field: string; message: string }> } | null
      )?.errors;

      setError(
        fieldErrors && fieldErrors.length > 0
          ? fieldErrors.map((item) => item.field + ': ' + item.message).join('\n')
          : err instanceof Error
            ? err.message
            : 'Unable to authenticate. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError('');
    setPassword('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandContainer}>
            <View style={styles.logo}>
              <MaterialIcons
                name="school"
                size={39}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.brandName}>Insteva</Text>

            <Text style={styles.tagline}>
              SMARTER INSTITUTIONS. BETTER EXPERIENCES.
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.headingContainer}>
              <Text style={styles.eyebrow}>
                {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
              </Text>

              <Text style={styles.heading}>
                {isRegister ? 'Create your institute' : 'Sign in to Insteva'}
              </Text>

              <Text style={styles.subtitle}>
                {isRegister
                  ? 'Create your institute workspace and owner account.'
                  : 'Access your institute workspace securely.'}
              </Text>
            </View>

            {isRegister && (
              <>
                <Text style={styles.fieldLabel}>Institute name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter institute name"
                  placeholderTextColor="#71717A"
                  value={instituteName}
                  onChangeText={setInstituteName}
                  autoCapitalize="words"
                  maxLength={180}
                />

                <Text style={styles.fieldLabel}>Institute URL / Slug</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons
                    name="link"
                    size={19}
                    color="#8B5CF6"
                  />
                  <TextInput
                    style={styles.inlineInput}
                    placeholder="your-institute-name"
                    placeholderTextColor="#71717A"
                    value={instituteSlug}
                    onChangeText={setInstituteSlug}
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={100}
                  />
                </View>

                <Text style={styles.fieldHint}>
                  Use lowercase letters, numbers and hyphens.
                </Text>

                <Text style={styles.fieldLabel}>Owner full name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter owner name"
                  placeholderTextColor="#71717A"
                  value={ownerName}
                  onChangeText={setOwnerName}
                  autoCapitalize="words"
                  maxLength={120}
                />
              </>
            )}

            {!isRegister && (
              <>
                <Text style={styles.fieldLabel}>Institute URL / Slug</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons
                    name="domain"
                    size={19}
                    color="#8B5CF6"
                  />
                  <TextInput
                    style={styles.inlineInput}
                    placeholder="your-institute-name"
                    placeholderTextColor="#71717A"
                    value={instituteSlug}
                    onChangeText={setInstituteSlug}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </>
            )}

            <Text style={styles.fieldLabel}>Email address</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons
                name="mail-outline"
                size={19}
                color="#8B5CF6"
              />
              <TextInput
                style={styles.inlineInput}
                placeholder="you@example.com"
                placeholderTextColor="#71717A"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons
                name="lock-outline"
                size={19}
                color="#8B5CF6"
              />
              <TextInput
                style={styles.inlineInput}
                placeholder="Enter your password"
                placeholderTextColor="#71717A"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                onPress={() => setShowPassword(!showPassword)}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color="#A1A1AA"
                />
              </Pressable>
            </View>

            {isRegister && (
              <Text style={styles.fieldHint}>
                Use at least 12 characters for your password.
              </Text>
            )}

            {error.length > 0 && (
              <View style={styles.errorBox}>
                <MaterialIcons
                  name="error-outline"
                  size={19}
                  color="#FCA5A5"
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              style={[
                styles.submitButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.submitText}>
                    {isRegister ? 'Create institute' : 'Sign in'}
                  </Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={19}
                    color="#FFFFFF"
                  />
                </>
              )}
            </Pressable>

            <View style={styles.switchContainer}>
              <Text style={styles.switchText}>
                {isRegister
                  ? 'Already have an institute account?'
                  : 'New to Insteva?'}
              </Text>

              <Pressable onPress={switchMode} disabled={loading}>
                <Text style={styles.switchLink}>
                  {isRegister ? 'Sign in' : 'Register institute'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <MaterialIcons
              name="verified-user"
              size={15}
              color="#71717A"
            />
            <Text style={styles.footerText}>
              Secure institute authentication
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#09090F',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 35,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  brandName: {
    color: '#F8FAFC',
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tagline: {
    color: '#A78BFA',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    textAlign: 'center',
    marginTop: 7,
  },
  formCard: {
    backgroundColor: '#151521',
    borderWidth: 1,
    borderColor: '#29293A',
    borderRadius: 22,
    padding: 21,
  },
  headingContainer: {
    marginBottom: 22,
  },
  eyebrow: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: 9,
  },
  heading: {
    color: '#F8FAFC',
    fontSize: 23,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A1A1AA',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
  fieldLabel: {
    color: '#E4E4E7',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 13,
  },
  input: {
    height: 49,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#38384D',
    backgroundColor: '#101018',
    paddingHorizontal: 13,
    color: '#F8FAFC',
    fontSize: 13,
  },
  inputWrapper: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderColor: '#38384D',
    backgroundColor: '#101018',
    borderRadius: 11,
    paddingHorizontal: 13,
  },
  inlineInput: {
    flex: 1,
    height: 49,
    color: '#F8FAFC',
    fontSize: 13,
    paddingVertical: 0,
  },
  fieldHint: {
    color: '#71717A',
    fontSize: 10,
    marginTop: 7,
  },
  errorBox: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    backgroundColor: '#34191D',
    borderWidth: 1,
    borderColor: '#71343D',
    borderRadius: 11,
    padding: 12,
    marginTop: 16,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 11,
    lineHeight: 17,
    flex: 1,
  },
  submitButton: {
    minHeight: 51,
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 22,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.55,
  },
  switchContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 22,
  },
  switchText: {
    color: '#A1A1AA',
    fontSize: 11,
  },
  switchLink: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '800',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 25,
  },
  footerText: {
    color: '#71717A',
    fontSize: 10,
  },
});
