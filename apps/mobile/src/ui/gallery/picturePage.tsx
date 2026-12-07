// RemoteImage in the kit gallery: a loaded picture, the wait for a link, and a failed load.
import { RemoteImage } from '../components/RemoteImage';
import { Screen } from '../components/Screen';
import { KitSection } from './KitSection';
import { samplePictureUri } from './samplePicture.generated';

const noop = () => undefined;

export function PicturePage() {
  return (
    <Screen title="Pictures">
      <KitSection title="Loaded">
        <RemoteImage uri={samplePictureUri} description="A right triangle" onRefresh={noop} />
      </KitSection>
      <KitSection title="Waiting for a link">
        <RemoteImage uri={null} description="A right triangle" onRefresh={noop} />
      </KitSection>
      <KitSection title="Failed">
        <RemoteImage uri={null} failed description="A right triangle" onRefresh={noop} />
      </KitSection>
    </Screen>
  );
}
