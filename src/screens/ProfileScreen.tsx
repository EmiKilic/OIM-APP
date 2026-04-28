import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeColors } from '../constants/colors';
import { useTheme } from '../context/ThemeContext';
import { OIMPerson } from '../types/user';
import { getCurrentUser, updateUser } from '../api/userService';

// Replace with the UID_Person GUID of the logged-in user (e.g. from your auth/session response)
const CURRENT_USER_UID = 'YOUR-REAL-UID-HERE';

function getInitials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

interface EditState {
  PhoneNumber: string;
  Description: string;
  displayName: string;
}

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: c.background,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 32,
    },
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: c.background,
    },
    header: {
      backgroundColor: c.primary,
      alignItems: 'center',
      paddingTop: 32,
      paddingBottom: 28,
      paddingHorizontal: 24,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: c.headerOverlay,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatarText: {
      fontSize: 28,
      fontWeight: '700',
      color: c.white,
    },
    headerName: {
      fontSize: 22,
      fontWeight: '700',
      color: c.white,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.85)',
      marginBottom: 10,
    },
    accountTag: {
      backgroundColor: c.headerOverlay,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
    },
    accountTagText: {
      color: c.white,
      fontSize: 11,
      fontWeight: '600',
    },
    errorText: {
      color: c.errorText,
      fontSize: 13,
      textAlign: 'center',
      marginHorizontal: 16,
      marginTop: 12,
    },
    card: {
      backgroundColor: c.cardBackground,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.cardBorder,
      marginHorizontal: 16,
      marginTop: 16,
      padding: 16,
    },
    cardTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: c.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: 12,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: c.cardBorder,
    },
    infoLabel: {
      fontSize: 14,
      color: c.textSecondary,
      flex: 1,
    },
    infoValue: {
      fontSize: 14,
      color: c.textPrimary,
      flex: 2,
      textAlign: 'right',
    },
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    tag: {
      backgroundColor: c.accentTagBackground,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      marginRight: 8,
      marginBottom: 8,
    },
    tagText: {
      color: c.accentTagText,
      fontSize: 11,
      fontWeight: '600',
    },
    editButton: {
      backgroundColor: c.primary,
      borderRadius: 10,
      marginHorizontal: 16,
      marginTop: 20,
      paddingVertical: 14,
      alignItems: 'center',
    },
    editButtonText: {
      color: c.white,
      fontSize: 16,
      fontWeight: '600',
    },
    fieldLabel: {
      fontSize: 12,
      color: c.textSecondary,
      fontWeight: '600',
      marginTop: 12,
      marginBottom: 4,
    },
    input: {
      borderWidth: 1,
      borderColor: c.inputBorderDefault,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      color: c.textPrimary,
      backgroundColor: c.background,
    },
    inputFocused: {
      borderColor: c.inputBorderFocused,
    },
    inputMultiline: {
      minHeight: 72,
      ...Platform.select({ android: { textAlignVertical: 'top' as const } }),
    },
    editActions: {
      flexDirection: 'row',
      marginTop: 20,
    },
    cancelButton: {
      flex: 1,
      borderWidth: 1,
      borderColor: c.cardBorder,
      borderRadius: 10,
      paddingVertical: 13,
      alignItems: 'center',
      marginRight: 12,
    },
    cancelButtonText: {
      fontSize: 15,
      color: c.textSecondary,
      fontWeight: '600',
    },
    saveButton: {
      flex: 1,
      backgroundColor: c.primary,
      borderRadius: 10,
      paddingVertical: 13,
      alignItems: 'center',
    },
    saveButtonDisabled: {
      opacity: 0.6,
    },
    saveButtonText: {
      fontSize: 15,
      color: c.white,
      fontWeight: '600',
    },
  });
}

export default function ProfileScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [user, setUser] = useState<OIMPerson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser(CURRENT_USER_UID)
      .then(setUser)
      .catch(() => setError('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [editState, setEditState] = useState<EditState>({
    PhoneNumber: '',
    Description: '',
    displayName: '',
  });

  const handleEditPress = useCallback(() => {
    if (!user) return;
    setEditState({
      PhoneNumber: user.PhoneNumber,
      Description: user.Description,
      displayName: `${user.FirstName} ${user.LastName}`,
    });
    setIsEditing(true);
  }, [user]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setFocusedField(null);
  }, []);

  const handleSave = useCallback(async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const [first, ...rest] = editState.displayName.trim().split(' ');
      const last = rest.join(' ') || user.LastName;

      await updateUser(user.UID_Person, {
        PhoneNumber: editState.PhoneNumber,
        Description: editState.Description,
        FirstName: first || user.FirstName,
        LastName: last,
      });

      setUser(prev => prev ? {
        ...prev,
        PhoneNumber: editState.PhoneNumber,
        Description: editState.Description,
        FirstName: first || prev.FirstName,
        LastName: last,
      } : prev);

      setIsEditing(false);
      setFocusedField(null);
      Alert.alert('Saved', 'Profile updated successfully.');
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }, [editState, user]);

  const inputStyle = (field: string) => [
    styles.input,
    focusedField === field && styles.inputFocused,
  ];

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: colors.textSecondary }}>
          {error ?? 'No profile data available.'}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user.FirstName, user.LastName)}
            </Text>
          </View>
          <Text style={styles.headerName}>
            {user.FirstName} {user.LastName}
          </Text>
          <Text style={styles.headerSubtitle}>
            {user.Title} · {user.Department}
          </Text>
          <View style={styles.accountTag}>
            <Text style={styles.accountTagText}>{user.CentralAccount}</Text>
          </View>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        {isEditing ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Edit Profile</Text>

            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              style={inputStyle('displayName')}
              value={editState.displayName}
              onChangeText={v => setEditState(s => ({ ...s, displayName: v }))}
              onFocus={() => setFocusedField('displayName')}
              onBlur={() => setFocusedField(null)}
              placeholder="Full name"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={styles.fieldLabel}>Phone Number</Text>
            <TextInput
              style={inputStyle('PhoneNumber')}
              value={editState.PhoneNumber}
              onChangeText={v => setEditState(s => ({ ...s, PhoneNumber: v }))}
              onFocus={() => setFocusedField('PhoneNumber')}
              onBlur={() => setFocusedField(null)}
              placeholder="+1 555 000 0000"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
            />

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[inputStyle('Description'), styles.inputMultiline]}
              value={editState.Description}
              onChangeText={v => setEditState(s => ({ ...s, Description: v }))}
              onFocus={() => setFocusedField('Description')}
              onBlur={() => setFocusedField(null)}
              placeholder="Short bio or role description"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
            />

            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving
                  ? <ActivityIndicator size="small" color={colors.white} />
                  : <Text style={styles.saveButtonText}>Save</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Personal Information</Text>
              <InfoRow label="Email" value={user.DefaultEmailAddress} styles={styles} />
              <InfoRow label="Phone" value={user.PhoneNumber} styles={styles} />
              <InfoRow label="Department" value={user.Department} styles={styles} />
              <InfoRow label="Title" value={user.Title} styles={styles} />
              {(user.Description?.length ?? 0) > 0 && (
                <InfoRow label="Description" value={user.Description} styles={styles} />
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Roles & Access</Text>
              <View style={styles.tagsRow}>
                <RoleTag label="IT Admin" styles={styles} />
                <RoleTag label="Identity Gov" styles={styles} />
                <RoleTag label="Helpdesk" styles={styles} />
              </View>
            </View>

            <TouchableOpacity style={styles.editButton} onPress={handleEditPress}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type Styles = ReturnType<typeof createStyles>;

function InfoRow({ label, value, styles }: { label: string; value: string; styles: Styles }): React.ReactElement {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function RoleTag({ label, styles }: { label: string; styles: Styles }): React.ReactElement {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}
