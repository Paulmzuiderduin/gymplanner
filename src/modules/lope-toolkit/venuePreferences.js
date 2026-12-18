/**
 * Venue preferences — onthoudt de laatst gebruikte zaalinstellingen.
 *
 * Als een gebruiker een Zaaltype, afmetingen en belijning instelt,
 * worden deze bewaard in localStorage. Nieuwe lessen starten dan
 * met deze voorkeursinstellingen in plaats van de fabrieksdefaults.
 */

const PREFS_KEY = 'lo-venue-preferences';

const safeParse = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const venuePreferences = {
  /**
   * Laad de opgeslagen voorkeursinstellingen.
   * Retourneert { venueTemplateId, venueDimensions, activeLineModes } of null.
   */
  load() {
    if (typeof window === 'undefined') return null;
    try {
      return safeParse(window.localStorage.getItem(PREFS_KEY));
    } catch {
      return null;
    }
  },

  /**
   * Sla de voorkeursinstellingen op.
   */
  save(prefs) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({
        venueTemplateId: prefs.venueTemplateId,
        venueDimensions: prefs.venueDimensions,
        activeLineModes: prefs.activeLineModes,
        savedAt: new Date().toISOString(),
      }));
    } catch {
      // Storage full or blocked — ignore
    }
  },

  /**
   * Wis de opgeslagen voorkeuren.
   */
  clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(PREFS_KEY);
  },
};
