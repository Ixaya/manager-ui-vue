import data from './sections.json';

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  note?: string;
}

export interface SectionItem {
  id: string;
  title: string;
  page: string;
  intent: string;
  keyboard?: string[];
  props?: PropRow[];
}

export interface SectionGroup {
  id: string;
  title: string;
  page: string;
  items: SectionItem[];
}

export const groups = data.groups as SectionGroup[];

/** Flat list, in nav order, for previous/next links and the search box. */
export const sections: SectionItem[] = groups.flatMap((group) => group.items.map((item) => ({ ...item, page: group.page })));

export const byId = (id: string): SectionItem | undefined => sections.find((section) => section.id === id);
