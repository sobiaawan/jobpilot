// Contact details and links are removed before the AI sees the resume. It can't know if they are
// there, so a tip or a "missing" skill about them would be wrong.
const REMOVED_DETAILS = [
  /\b(?:hyper)?links?\b(?! building)/i,
  /\blinkedin\b/i,
  /\b(?:github|gitlab|bitbucket|behance|dribbble|kaggle|online|public) profiles?\b/i,
  /\bportfolios?\b(?! (?:management|manager|analysis|risk|theory|compan))/i,
  /\bpersonal (?:web ?)?(?:site|page|blog)\b/i,
  /\b(?:project|repo|repository|demo|profile|website|live) urls?\b/i,
  /\bcontact (?:details?|info|information|data)\b/i,
  /\b(?:e-?mail|home|postal|street) address(?:es)?\b/i,
  /\b(?:phone|telephone|mobile|cell) numbers?\b/i,
  /\byour (?:full |own )?(?:name|e-?mail|phone)(?=$|[.,;:)]| (?:and|or|at|to|in|on|so|is)\b)/i,
];

export function isAboutRemovedDetails(text) {
  return REMOVED_DETAILS.some((pattern) => pattern.test(text));
}
