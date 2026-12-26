/**
 * Les pages sont publiées en /route/ : un lien vers /route coûte une
 * redirection 308 et contredit l'URL canonique. Les fichiers
 * (search-index.json, rss.xml), la requête et l'ancre restent intacts.
 */
export function withTrailingSlash(path: string): string {
  const [, pathname, suffix] = path.match(/^([^?#]*)(.*)$/s)!;
  const isFile = /\.[a-z0-9]+$/i.test(pathname);
  return pathname.endsWith("/") || isFile ? path : `${pathname}/${suffix}`;
}
