export interface LegalSectionItem {
  title: string;
  body: string;
}

export interface LegalPageLayoutProps {
  title: string;
  subtitle: string;
  sections: LegalSectionItem[];
}
