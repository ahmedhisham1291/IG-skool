// What content-publish needs: the content store, the video parts shared with mux-upload-url, the
// audit log and the frame's token check and rate limit.
import type { ContentStore } from '../_shared/content_ports.ts';
import type { PipelineFrame } from '../_shared/pipeline.ts';
import type { Store } from '../_shared/ports.ts';
import type { UnitTestStore } from '../_shared/unit_test_ports.ts';
import type { VideoDeps } from '../_shared/video_ports.ts';

export interface PublishDeps extends PipelineFrame {
  content: ContentStore;
  unitTests: UnitTestStore;
  video: VideoDeps;
  store: Pick<Store, 'audit'>;
  now: () => Date;
}
