export type Site = 'parla' | 'blood' | 'showcase' | 'blog';
export type Section = 'docs' | 'showcase' | 'blog';

interface Where {
  readonly dev: boolean;
  /** The host the page was asked on, so a phone on the network follows the links too. */
  readonly hostname?: string;
}

export declare const siteLinks: (options: Where) => Readonly<Record<Site, string>>;

export interface HeaderLink {
  readonly label: string;
  readonly href: string;
  readonly current: boolean;
}

export interface HeaderLinks {
  readonly sections: ReadonlyArray<HeaderLink>;
  readonly languages: ReadonlyArray<HeaderLink>;
  readonly repo: string;
}

export declare const headerLinks: (
  options: Where & {
    readonly site: Site;
    /** None on a home page. */
    readonly section?: Section | undefined;
    /** The site's own address, as its pages reach it. */
    readonly own: string;
  },
) => HeaderLinks;
