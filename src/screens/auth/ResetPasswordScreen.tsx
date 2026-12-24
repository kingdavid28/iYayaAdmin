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

interface ResetPasswordScreenProps {
  navigation: any;
}

export default function ResetPasswordScreen({navigation}: ResetPasswordScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'error' | 'success'; text: string} | null>(null);
  const {confirmPasswordReset} = useContext(AuthContext);

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      setMessage({type: 'error', text: 'Enter and confirm your new password.'});
      return;
    }

    if (password !== confirmPassword) {
      setMessage({type: 'error', text: 'Passwords do not match'});
      return;
    }

    if (password.length < 12) {
      setMessage({type: 'error', text: 'Password must be at least 12 characters long'});
      return;
    }

    setMessage(null);
    setLoading(true);
    try {
      await confirmPasswordReset(password);
      setMessage({type: 'success', text: 'Password updated successfully. Please sign in with your new password.'});
    } catch (error: any) {
      const text = typeof error?.message === 'string' ? error.message : 'Failed to reset password.';
      setMessage({type: 'error', text});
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
                Choose New Password
              </Text>
              <Text variant="bodyLarge" style={styles.subtitle}>
                Enter a new password for your account
              </Text>

              {message && (
                <Text
                  variant="bodyMedium"
                  style={[styles.message, message.type === 'error' ? styles.errorText : styles.successText]}>
                  {message.text}
                </Text>
              )}

              <TextInput
                label="New Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                style={styles.input}
                disabled={loading}
              />

              <TextInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                mode="outlined"
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                style={styles.input}
                disabled={loading}
              />

              <Button
                mode="contained"
                onPress={handleResetPassword}
                style={styles.button}
                disabled={loading}
                loading={loading}>
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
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
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
    paddingVertical: 8,
  },
  message: {
    textAlign: 'center',
    marginBottom: 16,
  },
  errorText: {
    color: '#d32f2f',
  },
  successText: {
    color: '#2e7d32',
  },
});
