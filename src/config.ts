/**
 * Everything the owner fills in lives here. No real account IDs are committed.
 * Empty strings switch the related UI off or show a clearly marked placeholder.
 */
export const CONFIG = {
  /** Public site URL, used for canonical links and share text. */
  siteUrl: 'https://hrwall.vercel.app',

  /** Free tier cap on athletes shown on the wall. Pro removes it. */
  FREE_ATHLETE_LIMIT: 4,

  pro: {
    /** Suggested price shown on the upgrade dialog. */
    priceLabel: '$39 a year',
    /**
     * PayPal payment link, for example https://www.paypal.com/ncp/payment/XXXX
     * or https://paypal.me/yourname/39. Placeholder until the owner sets it.
     */
    paypalLink: '',
    /** Where buyers email their PayPal receipt to get a key. */
    supportEmail: '',
  },

  /**
   * Recommended straps. `url` is the owner's affiliate link; empty means the list shows
   * the product without a buy link. Never put a non-affiliate link here pretending to be one.
   */
  straps: [
    { name: 'Polar H10', note: 'Very steady signal, accepts two connections at once', url: '' },
    { name: 'Polar H9', note: 'Cheaper sibling of the H10', url: '' },
    { name: 'Wahoo TICKR', note: 'Common in spin studios', url: '' },
    { name: 'Coospo H6 / H808S', note: 'Budget pick, standard Bluetooth', url: '' },
    { name: 'Garmin HRM-Dual', note: 'Bluetooth side works; ANT+ is not used here', url: '' },
  ],

  analytics: {
    /** Plausible domain, for example "hrwall.vercel.app". Empty disables analytics entirely. */
    plausibleDomain: '',
  },

  ads: {
    /** AdSense client id "ca-pub-...". Only used on the landing page, never on the wall. */
    adsenseClient: '',
    /** Ad unit slot id from AdSense, for the single landing page slot. */
    adsenseSlot: '',
  },
} as const;
