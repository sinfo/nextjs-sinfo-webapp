/**
 * Search matching shared by every SearchBar.
 *
 * Rules: groups are combined with AND (text AND topics AND keywords);
 * inside each group values are combined with OR. An empty group matches all.
 */

export type SearchFilters = {
  /** Free text, matched as a single phrase */
  text: string;
  /** Topic ids (see TOPIC_FILTERS) */
  topics: string[];
  /** Free-form keywords */
  keywords: string[];
};

export type Searchable = {
  /** Normalized text of every searchable field */
  text: string;
  /** Normalized tags (own + inherited) */
  tags: string[];
};

/** Lowercase, trim and strip accents ("Técnico" -> "tecnico"). */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildSearchable(
  fields: (string | undefined | null)[],
  tags: (string[] | undefined)[],
): Searchable {
  const normalizedTags = Array.from(
    new Set(tags.flatMap((t) => t ?? []).map(normalize)),
  );
  return {
    text: normalize(
      [...fields, ...normalizedTags].filter((f) => !!f).join(" \n "),
    ),
    tags: normalizedTags,
  };
}

export function companySearchable(company: Company): Searchable {
  return buildSearchable([company.name, company.site], [company.tags]);
}

export function speakerSearchable(speaker: Speaker): Searchable {
  return buildSearchable(
    [speaker.name, speaker.title, speaker.company?.name, speaker.description],
    [speaker.tags],
  );
}

/** Sessions inherit tags and identifying text from their speakers and company. */
export function sessionSearchable(session: SINFOSession): Searchable {
  return buildSearchable(
    [
      session.name,
      session.description,
      session.kind,
      session.place,
      session.company?.name,
      ...(session.speakers ?? []).flatMap((s) => [
        s.name,
        s.title,
        s.company?.name,
      ]),
    ],
    [sessionTags(session)],
  );
}

/** Own tags + tags inherited from the session's company and speakers. */
export function sessionTags(session: SINFOSession): string[] {
  const seen = new Set<string>();
  return [
    ...(session.tags ?? []),
    ...(session.company?.tags ?? []),
    ...(session.speakers ?? []).flatMap((s) => s.tags ?? []),
  ].filter((tag) => {
    const key = normalize(tag);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function matchesSearch(
  item: Searchable,
  { text, topics, keywords }: SearchFilters,
): boolean {
  const query = normalize(text);
  if (query && !item.text.includes(query)) return false;

  if (topics.length > 0 && !topics.some((t) => item.tags.includes(t))) {
    return false;
  }

  if (keywords.length > 0) {
    // item.text already includes the tags, so this covers both
    const matchesAnyKeyword = keywords
      .map(normalize)
      .some((k) => item.text.includes(k));
    if (!matchesAnyKeyword) return false;
  }

  return true;
}

export function hasActiveFilters({
  text,
  topics,
  keywords,
}: SearchFilters): boolean {
  return !!text.trim() || topics.length > 0 || keywords.length > 0;
}
