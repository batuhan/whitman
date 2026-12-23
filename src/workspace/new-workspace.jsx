import React, { useRef, useState } from 'react';
import { Button, Modal } from '@wordpress/components';
import { InputControl, Notice, Stack } from '@wordpress/ui';
import { space } from '../api.mjs';

// A Space has no system folder dialog. Start empty or copy a folder from this computer.
export default function NewWorkspace({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const picker = useRef(null);

  async function run(step, create) {
    setBusy(step);
    setError('');
    try { onCreated(await create()); }
    catch (e) {
      setError(e.message);
      setBusy('');
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!busy && name.trim()) run('create', async () => ({ workspace: await space.createWorkspace(name.trim()), skipped: [] }));
  }

  return <Modal title="New workspace" size="small" focusOnMount="firstInputElement"
    isDismissible={!busy} onRequestClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={submit}>
      <Stack direction="column" gap="lg">
        <InputControl label="Name" value={name} readOnly={!!busy} autoComplete="off" maxLength={120}
          onValueChange={value => { setName(value); setError(''); }}
          description="Or import a folder to copy its Markdown files here. The originals stay unchanged." />
        <Notice.List>
          {error && <Notice.Root intent="error"><Notice.Description>{error}</Notice.Description></Notice.Root>}
        </Notice.List>
        <input ref={picker} type="file" webkitdirectory="" multiple hidden aria-label="Folder to import"
          onChange={event => {
            const files = [...event.target.files];
            event.target.value = '';
            if (files.length) run('import', () => space.importFolder(files));
          }} />
        <Stack direction="row" justify="space-between" gap="sm" wrap="wrap">
          <Button type="button" variant="secondary" disabled={!!busy} isBusy={busy === 'import'}
            onClick={() => picker.current.click()}>{busy === 'import' ? 'Importing…' : 'Import folder…'}</Button>
          <Button type="submit" variant="primary" disabled={!name.trim() || !!busy}
            isBusy={busy === 'create'}>Create workspace</Button>
        </Stack>
      </Stack>
    </form>
  </Modal>;
}
