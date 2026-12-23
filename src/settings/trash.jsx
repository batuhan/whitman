import React, { useEffect, useState } from 'react';
import { Button } from '@wordpress/components';
import { Stack, Text } from '@wordpress/ui';

// Deleted items a person can put back. `load` lists them and `restore` returns one.
export default function Trash({ load, restore, empty, label }) {
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const refresh = () => load().then(setItems, e => setError(e.message));
  useEffect(() => { refresh(); }, []);

  async function putBack(item) {
    setBusy(item.key);
    setError('');
    try {
      await restore(item);
      await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(null); }
  }

  return <Stack direction="column" gap="md">
    {error && <span className="settings-error" role="alert">{error}</span>}
    {items?.length === 0 && empty && <Text>{empty}</Text>}
    {!!items?.length && label && <Text render={<h4 />} variant="heading-sm">{label}</Text>}
    {items?.map(item => <Stack key={item.key} align="center" gap="sm" className="settings-workspace">
      <Stack direction="column" gap="xs" className="workspace-info">
        <strong>{item.name}</strong>
        {item.detail && <Text variant="body-sm" className="workspace-path">{item.detail}</Text>}
      </Stack>
      <Button variant="tertiary" size="compact" disabled={busy !== null} isBusy={busy === item.key}
        aria-label={'Restore ' + item.name} onClick={() => putBack(item)}>Restore</Button>
    </Stack>)}
  </Stack>;
}
