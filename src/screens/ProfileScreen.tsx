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
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from '../constants/colors';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { OIMPerson } from '../types/user';
import { updateUser } from '../api/userService';
import { getTeamMembers, updateFirebaseUser } from '../api/firebaseUserService';

function getInitials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

interface FullEditState {
  FirstName: string;
  LastName: string;
  DefaultEmailAddress: string;
  PhoneNumber: string;
  Description: string;
  Department: string;
  Title: string;
  CentralAccount: string;
}

function createStyles(c: ThemeColors) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: c.background },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 32 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: c.background },
    header: {
      backgroundColor: c.primary,
      alignItems: 'center',
      paddingTop: 32,
      paddingBottom: 28,
      paddingHorizontal: 24,
    },
    avatar: {
      width: 72, height: 72, borderRadius: 36,
      backgroundColor: c.headerOverlay,
      justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    avatarText: { fontSize: 28, fontWeight: '700', color: c.white },
    headerName: { fontSize: 22, fontWeight: '700', color: c.white, marginBottom: 4 },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 10 },
    accountTag: {
      backgroundColor: c.headerOverlay,
      borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
    },
    accountTagText: { color: c.white, fontSize: 11, fontWeight: '600' },
    errorText: { color: c.errorText, fontSize: 13, textAlign: 'center', marginHorizontal: 16, marginTop: 12 },
    card: {
      backgroundColor: c.cardBackground, borderRadius: 12,
      borderWidth: 1, borderColor: c.cardBorder,
      marginHorizontal: 16, marginTop: 16, padding: 16,
    },
    cardTitle: {
      fontSize: 11, fontWeight: '700', color: c.textSecondary,
      textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
    },
    infoRow: {
      flexDirection: 'row', justifyContent: 'space-between',
      paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.cardBorder,
    },
    infoLabel: { fontSize: 14, color: c.textSecondary, flex: 1 },
    infoValue: { fontSize: 14, color: c.textPrimary, flex: 2, textAlign: 'right' },
    editButton: {
      backgroundColor: c.primary, borderRadius: 10,
      marginHorizontal: 16, marginTop: 20, paddingVertical: 14, alignItems: 'center',
    },
    editButtonText: { color: c.white, fontSize: 16, fontWeight: '600' },
    fieldLabel: {
      fontSize: 12, color: c.textSecondary, fontWeight: '600', marginTop: 12, marginBottom: 4,
    },
    input: {
      borderWidth: 1, borderColor: c.inputBorderDefault, borderRadius: 6,
      paddingHorizontal: 12, paddingVertical: 10, fontSize: 14,
      color: c.textPrimary, backgroundColor: c.background,
    },
    inputFocused: { borderColor: c.inputBorderFocused },
    inputMultiline: {
      minHeight: 72,
      ...Platform.select({ android: { textAlignVertical: 'top' as const } }),
    },
    editActions: { flexDirection: 'row', marginTop: 20 },
    cancelButton: {
      flex: 1, borderWidth: 1, borderColor: c.cardBorder, borderRadius: 10,
      paddingVertical: 13, alignItems: 'center', marginRight: 12,
    },
    cancelButtonText: { fontSize: 15, color: c.textSecondary, fontWeight: '600' },
    saveButton: { flex: 1, backgroundColor: c.primary, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
    saveButtonDisabled: { opacity: 0.6 },
    saveButtonText: { fontSize: 15, color: c.white, fontWeight: '600' },
    // Team member list
    teamMemberCard: {
      flexDirection: 'row', alignItems: 'center',
      paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.cardBorder,
    },
    teamAvatar: {
      width: 40, height: 40, borderRadius: 20,
      backgroundColor: c.accentTagBackground,
      justifyContent: 'center', alignItems: 'center', marginRight: 12,
    },
    teamAvatarText: { fontSize: 15, fontWeight: '700', color: c.accentTagText },
    teamMemberInfo: { flex: 1 },
    teamMemberName: { fontSize: 14, fontWeight: '600', color: c.textPrimary },
    teamMemberRole: { fontSize: 12, color: c.textSecondary, marginTop: 1 },
    teamEditBtn: {
      padding: 8, borderRadius: 8,
      backgroundColor: c.accentTagBackground,
    },
    // Modal
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContainer: {
      backgroundColor: c.cardBackground,
      borderTopLeftRadius: 20, borderTopRightRadius: 20,
      maxHeight: '90%',
    },
    modalHeader: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      padding: 20, borderBottomWidth: 1, borderBottomColor: c.cardBorder,
    },
    modalTitle: { fontSize: 17, fontWeight: '700', color: c.textPrimary },
    modalScroll: { padding: 20 },
    modalActions: {
      flexDirection: 'row', padding: 20, paddingTop: 0, gap: 12,
    },
  });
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

function FieldInput({
  label, value, onChange, focused, onFocus, onBlur, styles, colors,
  multiline, keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  styles: Styles;
  colors: ThemeColors;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}): React.ReactElement {
  return (
    <>
      <Text style={styles.fieldLabel}>{label.toUpperCase()}</Text>
      <TextInput
        style={[styles.input, focused && styles.inputFocused, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        keyboardType={keyboardType ?? 'default'}
        autoCapitalize="none"
      />
    </>
  );
}

export default function ProfileScreen(): React.ReactElement {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { currentUser } = useAuth();

  const [user] = useState<OIMPerson | null>(currentUser);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [editState, setEditState] = useState({ PhoneNumber: '', Description: '', displayName: '' });

  // Team management
  const [teamMembers, setTeamMembers] = useState<OIMPerson[]>([]);
  const [editingMember, setEditingMember] = useState<OIMPerson | null>(null);
  const [memberEditState, setMemberEditState] = useState<FullEditState>({
    FirstName: '', LastName: '', DefaultEmailAddress: '',
    PhoneNumber: '', Description: '', Department: '', Title: '', CentralAccount: '',
  });
  const [memberFocused, setMemberFocused] = useState<string | null>(null);
  const [memberSaving, setMemberSaving] = useState(false);

  useEffect(() => {
    if (currentUser?.CentralAccount) {
      getTeamMembers(currentUser.CentralAccount).then(setTeamMembers);
    }
  }, [currentUser]);

  const handleEditPress = useCallback(() => {
    if (!user) return;
    setEditState({
      PhoneNumber: user.PhoneNumber,
      Description: user.Description,
      displayName: `${user.FirstName} ${user.LastName}`,
    });
    setIsEditing(true);
  }, [user]);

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
      setIsEditing(false);
      setFocusedField(null);
      Alert.alert('Gespeichert', 'Profil wurde aktualisiert.');
    } catch {
      setError('Speichern fehlgeschlagen. Bitte erneut versuchen.');
    } finally {
      setSaving(false);
    }
  }, [editState, user]);

  const openMemberEdit = useCallback((member: OIMPerson) => {
    setEditingMember(member);
    setMemberEditState({
      FirstName: member.FirstName,
      LastName: member.LastName,
      DefaultEmailAddress: member.DefaultEmailAddress,
      PhoneNumber: member.PhoneNumber,
      Description: member.Description,
      Department: member.Department,
      Title: member.Title,
      CentralAccount: member.CentralAccount,
    });
  }, []);

  const handleMemberSave = useCallback(async () => {
    if (!editingMember) return;
    setMemberSaving(true);
    try {
      await updateFirebaseUser(editingMember.UID_Person, memberEditState);
      setTeamMembers(prev =>
        prev.map(m =>
          m.UID_Person === editingMember.UID_Person
            ? { ...m, ...memberEditState }
            : m
        )
      );
      setEditingMember(null);
      Alert.alert('Gespeichert', `Profil von ${memberEditState.FirstName} ${memberEditState.LastName} wurde aktualisiert.`);
    } catch {
      Alert.alert('Fehler', 'Profil konnte nicht gespeichert werden.');
    } finally {
      setMemberSaving(false);
    }
  }, [editingMember, memberEditState]);

  const field = (f: string) => [styles.input, focusedField === f && styles.inputFocused];

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: colors.textSecondary }}>{error ?? 'Kein Profil verfügbar.'}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.FirstName, user.LastName)}</Text>
          </View>
          <Text style={styles.headerName}>{user.FirstName} {user.LastName}</Text>
          <Text style={styles.headerSubtitle}>{user.Title} · {user.Department}</Text>
          <View style={styles.accountTag}>
            <Text style={styles.accountTagText}>{user.CentralAccount}</Text>
          </View>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        {isEditing ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Profil bearbeiten</Text>
            <Text style={styles.fieldLabel}>VOLLSTÄNDIGER NAME</Text>
            <TextInput
              style={field('displayName')}
              value={editState.displayName}
              onChangeText={v => setEditState(s => ({ ...s, displayName: v }))}
              onFocus={() => setFocusedField('displayName')}
              onBlur={() => setFocusedField(null)}
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={styles.fieldLabel}>TELEFON</Text>
            <TextInput
              style={field('PhoneNumber')}
              value={editState.PhoneNumber}
              onChangeText={v => setEditState(s => ({ ...s, PhoneNumber: v }))}
              onFocus={() => setFocusedField('PhoneNumber')}
              onBlur={() => setFocusedField(null)}
              keyboardType="phone-pad"
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={styles.fieldLabel}>BESCHREIBUNG</Text>
            <TextInput
              style={[field('Description'), styles.inputMultiline]}
              value={editState.Description}
              onChangeText={v => setEditState(s => ({ ...s, Description: v }))}
              onFocus={() => setFocusedField('Description')}
              onBlur={() => setFocusedField(null)}
              multiline
              placeholderTextColor={colors.textSecondary}
            />
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving
                  ? <ActivityIndicator size="small" color={colors.white} />
                  : <Text style={styles.saveButtonText}>Speichern</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Persönliche Informationen</Text>
              <InfoRow label="E-Mail" value={user.DefaultEmailAddress} styles={styles} />
              <InfoRow label="Telefon" value={user.PhoneNumber} styles={styles} />
              <InfoRow label="Abteilung" value={user.Department} styles={styles} />
              <InfoRow label="Titel" value={user.Title} styles={styles} />
              {(user.Description?.length ?? 0) > 0 && (
                <InfoRow label="Beschreibung" value={user.Description} styles={styles} />
              )}
            </View>

            <TouchableOpacity style={styles.editButton} onPress={handleEditPress}>
              <Text style={styles.editButtonText}>Profil bearbeiten</Text>
            </TouchableOpacity>
          </>
        )}

        {teamMembers.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mein Team · {teamMembers.length}</Text>
            {teamMembers.map(member => (
              <View key={member.UID_Person} style={styles.teamMemberCard}>
                <View style={styles.teamAvatar}>
                  <Text style={styles.teamAvatarText}>
                    {getInitials(member.FirstName, member.LastName)}
                  </Text>
                </View>
                <View style={styles.teamMemberInfo}>
                  <Text style={styles.teamMemberName}>{member.FirstName} {member.LastName}</Text>
                  <Text style={styles.teamMemberRole}>{member.Title} · {member.Department}</Text>
                </View>
                <TouchableOpacity
                  style={styles.teamEditBtn}
                  onPress={() => openMemberEdit(member)}
                >
                  <Ionicons name="create-outline" size={18} color={colors.accentTagText} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Team Member Edit Modal */}
      <Modal
        visible={!!editingMember}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingMember(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingMember?.FirstName} {editingMember?.LastName} bearbeiten
              </Text>
              <TouchableOpacity onPress={() => setEditingMember(null)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
              {(
                [
                  { key: 'FirstName',           label: 'Vorname' },
                  { key: 'LastName',            label: 'Nachname' },
                  { key: 'DefaultEmailAddress', label: 'E-Mail',    keyboard: 'email-address' as const },
                  { key: 'PhoneNumber',         label: 'Telefon',  keyboard: 'phone-pad' as const },
                  { key: 'Department',          label: 'Abteilung' },
                  { key: 'Title',               label: 'Titel' },
                  { key: 'CentralAccount',      label: 'Benutzername' },
                  { key: 'Description',         label: 'Beschreibung', multi: true },
                ] as { key: keyof FullEditState; label: string; keyboard?: 'email-address' | 'phone-pad'; multi?: boolean }[]
              ).map(({ key, label, keyboard, multi }) => (
                <FieldInput
                  key={key}
                  label={label}
                  value={memberEditState[key]}
                  onChange={v => setMemberEditState(s => ({ ...s, [key]: v }))}
                  focused={memberFocused === key}
                  onFocus={() => setMemberFocused(key)}
                  onBlur={() => setMemberFocused(null)}
                  styles={styles}
                  colors={colors}
                  multiline={multi}
                  keyboardType={keyboard}
                />
              ))}
              <View style={{ height: 20 }} />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditingMember(null)}>
                <Text style={styles.cancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, memberSaving && styles.saveButtonDisabled]}
                onPress={handleMemberSave}
                disabled={memberSaving}
              >
                {memberSaving
                  ? <ActivityIndicator size="small" color={colors.white} />
                  : <Text style={styles.saveButtonText}>Speichern</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
