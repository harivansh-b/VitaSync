/** The shared parts every screen is built from. */
import React, { useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Palette } from '@/constants/Colors';
import { useTheme } from './ThemeContext';

export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
/** Icons are decoration next to a label, so screen readers skip them. */
export function Icon(props: React.ComponentProps<typeof MaterialCommunityIcons>) {
  return <MaterialCommunityIcons aria-hidden accessibilityElementsHidden importantForAccessibility="no" {...props} />;
}

const variants = {
  title: { fontFamily: 'SpaceGrotesk-Bold', fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  heading: { fontFamily: 'SpaceGrotesk-Bold', fontSize: 18, lineHeight: 24 },
  strong: { fontFamily: 'SpaceGrotesk-Bold', fontSize: 16, lineHeight: 22 },
  body: { fontFamily: 'SpaceGrotesk-Regular', fontSize: 16, lineHeight: 24 },
  label: { fontFamily: 'SpaceGrotesk-Medium', fontSize: 14, lineHeight: 20 },
  small: { fontFamily: 'SpaceGrotesk-Regular', fontSize: 14, lineHeight: 20 },
} satisfies Record<string, TextStyle>;

export function T({ variant = 'body', color = 'text', style, ...props }: TextProps & { variant?: keyof typeof variants; color?: keyof Palette }) {
  const { colors } = useTheme();
  const role = variant === 'title' || variant === 'heading' ? 'heading' : undefined;
  return <Text accessibilityRole={role === 'heading' ? 'header' : undefined} {...props} style={[variants[variant], { color: colors[color] }, style]} />;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A pressable that sinks slightly while held. */
export function Tap({ style, onPressIn, onPressOut, depth = 0.97, ...props }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; depth?: number }) {
  const [held, setHeld] = useState(false);
  const reduced = useReducedMotion();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      onPressIn={(event) => { setHeld(true); onPressIn?.(event); }}
      onPressOut={(event) => { setHeld(false); onPressOut?.(event); }}
      style={[style, { transform: [{ scale: held && !reduced ? depth : 1 }], transitionProperty: 'transform', transitionDuration: 120 }]}
    />
  );
}

export function Button({ title, onPress, icon, kind = 'primary', busy, disabled, style }: {
  title: string; onPress: () => void; icon?: IconName; kind?: 'primary' | 'quiet' | 'danger' | 'panel'; busy?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const look = {
    primary: [colors.primary, colors.onPrimary, colors.primary],
    quiet: ['transparent', colors.text, colors.outline],
    danger: [colors.danger, colors.onDanger, colors.danger],
    panel: [colors.panelAccent, '#12343B', colors.panelAccent], // the panel is dark in both themes
  }[kind];
  const off = disabled || busy;
  return (
    <Tap onPress={onPress} disabled={off} aria-busy={busy} accessibilityState={{ disabled: off, busy }} style={[styles.button, { backgroundColor: look[0], borderColor: look[2], opacity: off ? 0.55 : 1 }, style]}>
      {busy ? <ActivityIndicator size="small" color={look[1]} /> : icon && <Icon name={icon} size={20} color={look[1]} />}
      <Text style={[variants.strong, { color: look[1], flexShrink: 1, textAlign: 'center' }]}>{title}</Text>
    </Tap>
  );
}

export function IconButton({ icon, label, onPress, color = 'text', background, disabled, size = 22 }: {
  icon: IconName; label: string; onPress: () => void; color?: keyof Palette; background?: keyof Palette; disabled?: boolean; size?: number;
}) {
  const { colors } = useTheme();
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityLabel={label} depth={0.9} style={[styles.iconButton, { opacity: disabled ? 0.4 : 1 }, background && { backgroundColor: colors[background] }]}>
      <Icon name={icon} size={size} color={colors[color]} />
    </Tap>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>{children}</View>;
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

/** A tappable line with an icon, used inside cards. */
export function Row({ icon, title, detail, onPress, right, danger }: {
  icon: IconName; title: string; detail?: string; onPress?: () => void; right?: React.ReactNode; danger?: boolean;
}) {
  const { colors } = useTheme();
  const content = (
    <>
      <Icon name={icon} size={24} color={danger ? colors.danger : colors.primary} />
      <View style={styles.fill}>
        <T variant="strong" color={danger ? 'danger' : 'text'}>{title}</T>
        {!!detail && <T variant="small" color="muted">{detail}</T>}
      </View>
      {right ?? (onPress && <Icon name="chevron-right" size={22} color={colors.muted} />)}
    </>
  );
  return onPress ? <Tap onPress={onPress} style={styles.row} depth={0.985}>{content}</Tap> : <View style={styles.row}>{content}</View>;
}

export function Toggle({ icon, title, detail, value, onChange, disabled }: { icon: IconName; title: string; detail: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <Row icon={icon} title={title} detail={detail} right={
      <Switch
        value={value} onValueChange={onChange} disabled={disabled} accessibilityLabel={title}
        trackColor={{ false: colors.outline, true: colors.primary }} thumbColor="#FFFFFF" ios_backgroundColor={colors.outline}
        {...(Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : null)}
      />
    } />
  );
}

export function Chips<V extends string>({ options, value, onChange, label }: {
  options: readonly { value: V; label: string; icon?: IconName }[]; value: V | readonly V[] | null; onChange: (value: V) => void; label: string;
}) {
  const { colors } = useTheme();
  const many = Array.isArray(value);
  return (
    <View style={styles.chips} role={many ? 'group' : 'radiogroup'} aria-label={label}>
      {options.map((option) => {
        const on = many ? value.includes(option.value) : value === option.value;
        return (
          <Tap key={option.value} onPress={() => onChange(option.value)} role={many ? 'checkbox' : 'radio'} aria-checked={on} accessibilityLabel={option.label} depth={0.95}
            style={[styles.chip, { borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primary : colors.card }]}>
            {option.icon && <Icon name={option.icon} size={18} color={on ? colors.onPrimary : colors.primary} />}
            <T variant="label" color={on ? 'onPrimary' : 'text'}>{option.label}</T>
          </Tap>
        );
      })}
    </View>
  );
}

export function Field({ label, hint, secureTextEntry, style, multiline, ...props }: TextInputProps & { label: string; hint?: string }) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.field}>
      <T variant="label">{label}</T>
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          {...props}
          multiline={multiline}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
          style={[variants.body, styles.input, multiline && styles.inputTall, webInput, { color: colors.text, backgroundColor: colors.background, borderColor: focused ? colors.primary : colors.outline }, secureTextEntry && { paddingRight: 52 }, style]}
        />
        {secureTextEntry && <View style={styles.reveal}><IconButton icon={hidden ? 'eye-outline' : 'eye-off-outline'} label={hidden ? 'Show password' : 'Hide password'} onPress={() => setHidden(!hidden)} color="muted" /></View>}
      </View>
      {!!hint && <T variant="small" color="muted">{hint}</T>}
    </View>
  );
}

const webInput = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

export function Notice({ children, tone = 'warn', icon }: { children: React.ReactNode; tone?: 'warn' | 'danger'; icon?: IconName }) {
  const { colors } = useTheme();
  return (
    <View role={tone === 'danger' ? 'alert' : undefined} style={[styles.notice, { backgroundColor: tone === 'warn' ? colors.warnSoft : colors.dangerSoft }]}>
      <Icon name={icon ?? 'alert-circle-outline'} size={20} color={colors[tone]} />
      <T variant="small" color={tone} style={styles.fill}>{children}</T>
    </View>
  );
}

export function Empty({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <Icon name={icon} size={40} color={colors.primary} />
      <T variant="heading" style={styles.center}>{title}</T>
      <T color="muted" style={[styles.center, { maxWidth: 340 }]}>{text}</T>
      {action}
    </View>
  );
}

/** Shows a spinner, a retry message, or the loaded content. */
export function Loaded<V>({ state, children }: { state: { data: V | null; error: string | null; reload: () => void }; children: (data: V) => React.ReactNode }) {
  const { colors } = useTheme();
  if (state.data !== null) return <>{state.error && <Notice>{state.error} Showing what was loaded earlier.</Notice>}{children(state.data)}</>;
  if (state.error) return <Empty icon="cloud-off-outline" title="Couldn’t load this" text={state.error} action={<Button title="Try again" kind="quiet" onPress={state.reload} />} />;
  return <View style={styles.empty}><ActivityIndicator color={colors.primary} accessibilityLabel="Loading" /></View>;
}

export function Screen({ title, subtitle, back, actions, children, refresh }: {
  title: string; subtitle?: string; back?: boolean; actions?: React.ReactNode; children: React.ReactNode; refresh?: { refreshing: boolean; onRefresh: () => void };
}) {
  const { colors } = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled"
      refreshControl={refresh && Platform.OS !== 'web' ? <RefreshControl {...refresh} tintColor={colors.primary} colors={[colors.primary]} /> : undefined}
    >
      <Header title={title} subtitle={subtitle} back={back} actions={actions} />
      {children}
    </ScrollView>
  );
}

export function Header({ title, subtitle, back, actions }: { title: string; subtitle?: string; back?: boolean; actions?: React.ReactNode }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      {back && <View style={{ marginLeft: -10 }}><IconButton icon="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} /></View>}
      <View style={styles.fill}>
        <T variant="title">{title}</T>
        {!!subtitle && <T variant="small" color="muted">{subtitle}</T>}
      </View>
      {actions}
    </View>
  );
}

export function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  return (
    <Modal visible={visible} transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={styles.sheetHost} behavior="padding">
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(6,20,23,0.5)' }]} onPress={onClose} accessibilityLabel="Close" tabIndex={-1} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.sheetHead}>
            <T variant="heading" style={styles.fill}>{title}</T>
            <IconButton icon="close" label="Close" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 18, padding: 20, paddingTop: 8, paddingBottom: 20 + insets.bottom }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  screen: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20, paddingBottom: 40, gap: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  button: { minHeight: 50, borderRadius: 25, borderWidth: 1, paddingHorizontal: 22, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 18, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, minHeight: 56 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, borderRadius: 22, borderWidth: 1, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 7 },
  field: { gap: 6 },
  input: { minHeight: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 11 },
  inputTall: { minHeight: 110, textAlignVertical: 'top' },
  reveal: { position: 'absolute', right: 3, top: 3 },
  notice: { flexDirection: 'row', gap: 10, borderRadius: 14, padding: 14 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 44, paddingHorizontal: 16 },
  sheetHost: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 560, maxHeight: '90%', borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 10, paddingTop: 12 },
});
