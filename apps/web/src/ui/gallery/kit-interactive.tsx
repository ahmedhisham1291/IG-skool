'use client';

import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { CodeInput } from '@/ui/code-input';
import { DataTable, dataTableColumns } from '@/ui/data-table';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/dialog';
import { EmptyState, ErrorState } from '@/ui/empty-state';
import { TextField } from '@/ui/field';
import { PageHeader } from '@/ui/page-header';
import { PasswordInput, strengthFor } from '@/ui/password-input';
import { Skeleton } from '@/ui/skeleton';
import { StaleNotice } from '@/ui/stale-notice';
import { useToast } from '@/ui/toast';
import { mockQuestions, type MockQuestion } from './mock-questions';
import { Section } from './section';

const d = strings.gallery.demo;
const column = dataTableColumns<MockQuestion>();
export const questionColumns = column.columns([
  column.accessor('stem', { header: d.colQuestion }),
  column.accessor('topic', { header: d.colTopic, meta: { shrink: true } }),
  column.accessor('type', { header: d.colType, meta: { shrink: true } }),
  column.accessor('marks', { header: d.colMarks, meta: { numeric: true, shrink: true } }),
  column.accessor('used', {
    header: d.colUsed,
    meta: { numeric: true, shrink: true },
    cell: (info) => d.usedCount(info.getValue()),
  }),
]);

function KitInteractive() {
  const s = strings.gallery.sections;
  const toast = useToast();
  const [password, setPassword] = React.useState('compass ruler 1912');
  const [code, setCode] = React.useState('4821');

  return (
    <>
      <Section id="fields" title={s.fields}>
        <div className="flex max-w-[640px] flex-col gap-6">
          <TextField
            label={d.email}
            hint={d.emailHint}
            type="email"
            defaultValue="mona@school.example"
          />
          <TextField label={d.name} error={d.nameError} defaultValue="" />
          <PasswordInput
            label={d.password}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            strength={strengthFor(password)}
            autoComplete="new-password"
          />
          <CodeInput label={d.code} value={code} onChange={setCode} />
        </div>
      </Section>

      <Section id="table" title={s.table}>
        <PageHeader
          title={d.pageTitle}
          description={d.pageDescription}
          actions={<Button>{d.emptyAction}</Button>}
        />
        <DataTable
          columns={questionColumns}
          data={mockQuestions}
          caption={d.tableCaption}
          getRowId={(r) => r.id}
        />
        <div className="mt-6">
          <DataTable
            columns={questionColumns}
            data={[]}
            caption={d.tableCaption}
            loading
            skeletonRows={3}
          />
        </div>
      </Section>

      <Section id="states" title={s.states}>
        <div className="grid gap-6 lg:grid-cols-2">
          <EmptyState
            title={d.emptyTitle}
            body={d.emptyBody}
            action={<Button>{d.emptyAction}</Button>}
          />
          <ErrorState title={d.errorTitle} body={d.errorBody} onRetry={() => undefined} />
          <ErrorState
            title={d.offlineTitle}
            body={d.offlineBody}
            offline
            onRetry={() => undefined}
          />
          <StaleNotice onReload={() => undefined} />
          <div
            className="flex flex-col gap-3 rounded-card border border-line bg-surface p-8"
            aria-hidden
          >
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72" />
            <Skeleton className="mt-4 h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </Section>

      <Section id="layers" title={s.layers}>
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="danger">{d.dialogOpen}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{d.dialogTitle}</DialogTitle>
                <DialogDescription>{d.dialogBody}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">{strings.ui.dialog.cancel}</Button>
                </DialogClose>
                <Button variant="danger">{d.dialogConfirm}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            variant="secondary"
            onClick={() => toast({ title: d.toastSaved, tone: 'success' })}
          >
            {d.toastSuccess}
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast({ title: d.toastFailed, description: d.toastFailedBody, tone: 'error' })
            }
          >
            {d.toastError}
          </Button>
        </div>
      </Section>
    </>
  );
}

export { KitInteractive };
