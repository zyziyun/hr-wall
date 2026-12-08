/**
 * Everything the owner fills in lives here. No real account IDs are committed.
 * Empty strings switch the related UI off or show a clearly marked placeholder.
 */
export const CONFIG = {
  /** Public site URL, used for canonical links and share text. */
  siteUrl: 'https://hr-wall.pages.dev',

  /** Free tier cap on athletes shown on the wall. Pro removes it. */
  FREE_ATHLETE_LIMIT: 4,

  /**
   * Public reports put the Bluetooth ceiling at about 4 to 7 straps per laptop. From this many live straps
   * on, a failed connection is blamed on the laptop's limit rather than the strap.
   */
  LIMIT_HINT_AT: 4,

  pro: {
    /**
     * PayPal payment link, for example https://www.paypal.com/ncp/payment/XXXX
     * or https://paypal.me/yourname/39. Placeholder until the owner sets it.
     */
    paypalLink: '',
    /** Where buyers email their PayPal receipt to get a key. */
    supportEmail: '',
  },

  /**
   * Recommended straps. The note for each `key` lives in the i18n messages. `url` is the owner's affiliate link; empty means the list shows
   * the product without a buy link. Never put a non-affiliate link here pretending to be one.
   */
  straps: [
    { name: 'Polar H10', key: 'h10', url: '' },
    { name: 'Polar H9', key: 'h9', url: '' },
    { name: 'Wahoo TICKR', key: 'tickr', url: '' },
    { name: 'Coospo H6 / H808S', key: 'coospo', url: '' },
    { name: 'Garmin HRM-Dual', key: 'garmin', url: '' },
  ],

  analytics: {
    /** Plausible domain, for example "hr-wall.pages.dev". Empty disables analytics entirely. */
    plausibleDomain: '',
  },

  ads: {
    /** AdSense client id "ca-pub-...". Only used on the landing page, never on the wall. */
    adsenseClient: '',
    /** Ad unit slot id from AdSense, for the single landing page slot. */
    adsenseSlot: '',
  },
} as const;
