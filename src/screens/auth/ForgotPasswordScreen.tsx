import React, {useState, useContext} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
} from 'react-native-paper';
import {AuthContext} from '../../contexts/AuthContext';

interface ForgotPasswordScreenProps {
  navigation: any;
}

export default function ForgotPasswordScreen({navigation}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {requestPasswordReset} = useContext(AuthContext);

  const handleResetRequest = async () => {
    if (!email.trim()) {
      setErrorMessage('Enter your email address to continue.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setErrorMessage(null);
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (error: any) {
      const message = typeof error?.message === 'string' ? error.message : 'Failed to send reset email.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.content}>
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="headlineMedium" style={styles.title}>
                Reset Password
              </Text>
              <Text variant="bodyLarge" style={styles.subtitle}>
                {sent
                  ? 'Check your email for a password reset link.'
                  : 'Enter your account email to receive a reset link'}
              </Text>

              {sent ? (
                <>
                  <Text variant="bodyMedium" style={styles.sentText}>
                    If an account exists for {email}, we sent a link to reset your password.
                    Click the link in the email to choose a new password.
                  </Text>
                  <Button
                    mode="contained"
                    onPress={() => navigation.navigate('Login')}
                    style={styles.button}>
                    Back to Sign In
                  </Button>
                </>
              ) : (
                <>
                  {errorMessage && (
                    <Text variant="bodyMedium" style={styles.errorText}>
                      {errorMessage}
                    </Text>
                  )}

                  <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    mode="outlined"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    style={styles.input}
                    disabled={loading}
                  />

                  <Button
                    mode="contained"
                    onPress={handleResetRequest}
                    style={styles.button}
                    disabled={loading}
                    loading={loading}>
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </Button>

                  <Button
                    mode="text"
                    onPress={() => navigation.navigate('Login')}
                    style={styles.linkButton}
                    disabled={loading}>
                    Back to Sign In
                  </Button>
                </>
              )}
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    elevation: 4,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#3f51b5',
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    color: '#666',
  },
  sentText: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#333',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
    paddingVertical: 8,
  },
  linkButton: {
    marginTop: 16,
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 16,
  },
});
