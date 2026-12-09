'use client';

import { useState } from 'react';
import { TEXT } from '../lib/ui';

interface Props {
  fillSunk: boolean;
  onFillSunkChange: (value: boolean) => void;
}

export function SettingsMenu({ fillSunk, onFillSunkChange }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="settings-wrap">
      <button className="settings-toggle" onClick={() => setOpen((o) => !o)}>
        {TEXT.settings}
      </button>
      {open && (
        <div className="settings-menu">
          <label>
            <input
              type="checkbox"
              checked={fillSunk}
              onChange={(e) => onFillSunkChange(e.target.checked)}
            />
            {TEXT.fillSunk}
          </label>
        </div>
      )}
    </div>
  );
}