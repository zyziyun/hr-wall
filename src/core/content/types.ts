/** Long-form page content, one file per locale. Bodies are trusted HTML written in this repo. */
export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  body: string;
}

export interface Release {
  date: string;
  title: string;
  items: string[];
}

export interface Content {
  guides: Guide[];
  changelog: Release[];
  privacy: string;
  privacyUpdated: string;
}
