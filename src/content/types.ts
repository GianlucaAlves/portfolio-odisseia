export type Locale = "pt" | "en";
export type Localized<T> = Record<Locale, T>;

export interface Shot {
  file: string;
  caption: Localized<string>;
}

export interface Highlight {
  title: string;
  body: string;
}

export interface Project {
  id: string;
  kind: "academic" | "personal";
  team: boolean;
  /** YYYY-MM the repository was created. */
  date: string;
  stack: string[];
  repo: string;
  live: string;
  /** Project documentation site, shown when there is no live app to link. */
  docs?: string;
  screenshots: Shot[];
  text: Localized<{
    title: string;
    summary: string;
    problem: string;
    role: string;
    highlights: Highlight[];
  }>;
}

export interface Achievement {
  id: string;
  text: Localized<{
    metric: string;
    unit: string;
    title: string;
    summary: string;
    challenge: string;
    action: string;
    result: string;
  }>;
}

export interface StackModule {
  id: string;
  label: Localized<string>;
  /** One line about why this module exists on the station. */
  note: Localized<string>;
  skills: string[];
}

export interface Contact {
  id: "email" | "linkedin" | "github" | "resume";
  label: Localized<string>;
  href: string;
  display: string;
}
