import type { ConfirmedFacts } from '../lib/schema';

/** Owner-approved facts (2026-11-27). See docs/FACTS.md. */
export const confirmedFacts: ConfirmedFacts = {
  priceRange: '15–700 ريال',
  openingHours: {
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    opens: '08:00',
    closes: '20:00',
  },
};
