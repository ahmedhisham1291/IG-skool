// The account actions at the end of a child's page; removing asks once and names the child.
import { KeySquare, PencilLine, UserMinus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Notice, Row, Sheet, space } from '@/ui';
import { SectionHead } from './SectionHead';

const words = strings.family.kid;

export interface KidManageProps {
  name: string;
  onEdit: () => void;
  onPassword: () => void;
  onRemove: () => void;
  removing: boolean;
  error: string | null;
  confirmOpen?: boolean;
}

export function KidManage(props: KidManageProps) {
  const [confirm, setConfirm] = useState(props.confirmOpen ?? false);
  return (
    <View>
      <SectionHead title={words.manage} />
      <Row title={words.edit} icon={PencilLine} onPress={props.onEdit} />
      <Row title={words.password} icon={KeySquare} onPress={props.onPassword} />
      <Row
        title={words.remove(props.name)}
        icon={UserMinus}
        destructive
        last
        onPress={() => setConfirm(true)}
      />
      <Sheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title={words.removeTitle(props.name)}
        description={words.removeBody}
      >
        <View style={styles.actions}>
          {props.error ? <Notice tone="danger" message={props.error} /> : null}
          <Button
            label={words.remove(props.name)}
            destructive
            onPress={props.onRemove}
            loading={props.removing}
          />
          <Button label={words.removeKeep} variant="secondary" onPress={() => setConfirm(false)} />
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({ actions: { gap: space(3) } });
