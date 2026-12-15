// The in-app file viewer over the list, as a full-screen modal of the app's own. On Android React
// Native copies the activity's secure flag to the modal's window, and on iPhone the modal is
// presented in the app's protected window, so the screenshot block covers the file
// (docs/adr/0084). Closing drops the file's bytes from memory.
import { Modal } from 'react-native';
import { attachmentTitle } from '../model/files';
import type { ListedAttachment } from '../model/listed';
import { openedFileState, useOpenedFile } from '../hooks/useAttachments';
import { FileViewerView } from './FileViewerView';

export interface FileViewerProps {
  attachment: ListedAttachment | null;
  onClose: () => void;
}

export function FileViewer({ attachment, onClose }: FileViewerProps) {
  const query = useOpenedFile(attachment);
  return (
    <Modal
      visible={attachment !== null}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait']}
    >
      {attachment ? (
        <FileViewerView
          title={attachmentTitle(attachment)}
          state={openedFileState(query)}
          onClose={onClose}
          onRetry={() => void query.refetch()}
        />
      ) : null}
    </Modal>
  );
}
