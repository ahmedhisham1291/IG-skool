// What study earns: the daily streak (docs/adr/0170), points and the parent's gift (0171), and chapter
// certificates (0175).
export { CertificateSheet, CertificateView } from './components/CertificateSheet';
export { GiftRows, GiftRowView } from './components/GiftRow';
export { PointsCell, PointsCellView } from './components/Points';
export { KidStreakRow, StreakCell, StreakCellView } from './components/Streak';
export { useStreak } from './hooks/useStreak';
export { latest, type CertificateData } from './model/certificate';
export { rewardSamples, streakSamples } from './model/samples';
export { PointsScreen } from './screens/PointsScreen';
export { StreakScreen } from './screens/StreakScreen';
export { rewardsGallery } from './screens/gallery';
