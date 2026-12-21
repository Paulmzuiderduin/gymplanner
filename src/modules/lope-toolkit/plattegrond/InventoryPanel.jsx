import React from 'react';
import { Search, ChevronDown, ChevronRight } from 'lucide-react';
import { ItemLegendIcon } from './svgGlyphs';
import { formatMeters } from './plannerUtils';

/**
 * Gedeelde inventaris-sidebar voor PlannerTab en StandalonePlanner.
 * Toont materialen gegroepeerd per categorie met uitklapbare secties.
 */
export const InventoryPanel = ({
  inventorySearch,
  onSearchChange,
  inventoryByCategory,
  openCategories,
  onToggleCategory,
  placements,
  onPlaceItem,
  subtitle,
}) => {
  return (
    <div className="order-2 rounded-2xl border border-slate-200 bg-white/80 p-4 xl:order-1">
      <h3 className="text-sm font-bold text-slate-900">Inventaris</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
        <input
          type="search"
          aria-label="Zoek materiaal"
          className="w-full rounded-lg border-slate-300 py-2 pl-9 text-sm"
          placeholder="Zoek materiaal..."
          value={inventorySearch}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="mt-3 space-y-1 overflow-y-auto pr-1" style={{ maxHeight: '60vh' }}>
        {inventoryByCategory.map((category) => {
          const isOpen = openCategories[category.id] ?? false;
          return (
            <div key={category.id} className="border-b border-slate-100 pb-2 last:border-b-0">
              <button
                type="button"
                onClick={() => onToggleCategory(category.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-2 rounded-md py-2 text-left transition hover:bg-slate-50"
              >
                {isOpen ? (
                  <ChevronDown size={14} className="shrink-0 text-slate-600" />
                ) : (
                  <ChevronRight size={14} className="shrink-0 text-slate-600" />
                )}
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {category.label}
                </span>
                <span className="ml-auto text-[10px] font-normal text-slate-600">
                  ({category.items.length})
                </span>
              </button>
              {isOpen && (
                <div className="mt-1 space-y-1 pl-5">
                  {category.items.map((item) => {
                    const isUsed = placements.some((p) => p.inventoryItemId === item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onPlaceItem(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                          isUsed
                            ? 'border-slate-300 bg-slate-50'
                            : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                          <ItemLegendIcon item={item} size={24} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800">{item.nameNl}</p>
                          <p className="text-[10px] text-slate-600">
                            {item.renderMode === 'footprint'
                              ? `${formatMeters(item.width)}×${formatMeters(item.height)} m`
                              : 'symbool'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
