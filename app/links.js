// Links in the data may only lead to web pages.
export function setWebLink(link, value) {
  const url = URL.canParse(value) ? new URL(value) : undefined;
  const valid = url?.protocol === 'https:' || url?.protocol === 'http:';
  if (valid) link.href = url.href;
  else link.removeAttribute('href');
  return valid && url.hostname.replace(/^www\./, '');
}
