import React from 'react';
import { RotateCcw } from 'lucide-react';
import { getVenueBackground, normalizeFloorColor } from './venueLines';

/** Kleurkiezer voor de zaalvloer, met herstel naar de zaalstandaard. */
export const FloorColorControl = ({ venue, activeLineModes, value, onChange }) => {
  const defaultColor = getVenueBackground(venue, activeLineModes).fill;
  const customColor = normalizeFloorColor(value);
  const currentColor = customColor || defaultColor;
  const update = (next) => onChange(normalizeFloorColor(next));

  return (
    <div className="flex items-center gap-2">
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        Vloerkleur
        <input
          type="color"
          aria-label="Vloerkleur kiezen"
          title="Kies een eigen kleur voor de zaalvloer"
          value={currentColor}
          onChange={(event) => update(event.target.value)}
          className="h-8 w-10 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
        />
      </label>
      {customColor && (
        <button
          type="button"
          onClick={() => update(null)}
          aria-label="Herstel standaardvloerkleur"
          title="Herstel de standaardkleur van deze zaal"
          className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
        >
          <RotateCcw size={12} />
          Standaard
        </button>
      )}
    </div>
  );
};

export default FloorColorControl;
