import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '../../strings';
import { colors, layout, radius, space, type ColorToken } from '../theme';
import { Icon } from './Icon';
import { Input, type InputProps } from './Input';
import { Text } from './Text';

/** 0 is empty; 1 to 4 run from weak to strong. Worked out by the caller's password policy. */
export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export interface PasswordInputProps extends Omit<InputProps, 'secureTextEntry' | 'accessory'> {
  /** Show the meter (new passwords). Leave out on sign-in. */
  strength?: StrengthLevel;
  /** `new` for sign-up and reset, `current` for sign-in: password managers read this. */
  purpose?: 'new' | 'current';
}

/** What iOS makes a suggested password from (docs/adr/0123). */
const NEW_PASSWORD_RULES = 'minlength: 8; maxlength: 72; required: upper; required: special;';

const LEVEL_TONE: Record<StrengthLevel, ColorToken> = {
  0: 'line',
  1: 'danger',
  2: 'brass',
  3: 'success',
  4: 'success',
};

export function StrengthMeter({ level }: { level: StrengthLevel }) {
  const words = strings.kit.strength;
  const text = words[level];
  return (
    <View
      style={styles.meter}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={words.label}
      accessibilityValue={{ min: 0, max: 4, now: level, text }}
    >
      <View style={styles.bars}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={[
              styles.bar,
              { backgroundColor: colors[step <= level ? LEVEL_TONE[level] : 'line'] },
            ]}
          />
        ))}
      </View>
      <Text variant="caption" tone="textMuted" style={styles.meterText}>
        {text}
      </Text>
    </View>
  );
}

/** A password field with show and hide, autofill hints and, for new passwords, a meter. */
export function PasswordInput({ strength, purpose = 'current', ...rest }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const words = strings.kit.password;
  return (
    <Input
      {...rest}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      autoComplete={purpose === 'new' ? 'new-password' : 'current-password'}
      textContentType={purpose === 'new' ? 'newPassword' : 'password'}
      passwordRules={purpose === 'new' ? NEW_PASSWORD_RULES : undefined}
      accessory={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={visible ? words.hide : words.show}
          style={styles.toggle}
          hitSlop={4}
        >
          <Icon icon={visible ? EyeOff : Eye} tone="textMuted" size={22} />
        </Pressable>
      }
      below={strength === undefined ? undefined : <StrengthMeter level={strength} />}
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: space(1),
    borderRadius: radius.control,
  },
  meter: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  bars: { flex: 1, flexDirection: 'row', gap: space(1) },
  bar: { flex: 1, height: 3, borderRadius: radius.round },
  meterText: { minWidth: 72, textAlign: 'right' },
});
