export type SiteLinks = Readonly<Record<'parla' | 'blood' | 'showcase', string>>;

export declare const siteLinks: (options: {
  readonly dev: boolean;
  /** The host the page was asked on, so a phone on the network follows the links too. */
  readonly hostname?: string;
}) => SiteLinks;
