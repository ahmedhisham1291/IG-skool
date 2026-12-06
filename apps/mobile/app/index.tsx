import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { strings } from '@/strings';
import { colors, radius, space } from '@/ui/theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card} accessible accessibilityLabel={strings.home.heading}>
        <Text accessibilityRole="header" style={styles.heading}>
          {strings.home.heading}
        </Text>
        <Text style={styles.body}>{strings.home.body}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.slate50,
    padding: space(6),
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.white,
    borderRadius: radius.card,
    padding: space(6),
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.navy,
  },
  body: {
    marginTop: space(2),
    fontSize: 16,
    color: colors.slate600,
  },
});
