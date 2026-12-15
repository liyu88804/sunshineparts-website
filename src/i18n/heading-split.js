// Two-line headings are stored as one sentence with a "||" where the design breaks the line. The
// runtime and the prerender both need to put that sentence back onto the original lines.
export const splitByRatio = (text, ratio) => {
  const value = String(text || '').trim();
  if (!value) return ['', ''];
  if (value.length < 3) return [value, ''];
  const target = Math.max(1, Math.min(value.length - 1, Math.round(value.length * ratio)));
  let cut = target;
  const window = Math.max(4, Math.round(value.length * 0.22));
  for (let offset = 0; offset <= window; offset += 1) {
    const forward = target + offset;
    const backward = target - offset;
    if (forward < value.length && value[forward] === ' ') { cut = forward; break; }
    if (backward > 0 && value[backward - 1] === ' ') { cut = backward - 1; break; }
  }
  if (cut <= 0 || cut >= value.length) cut = target;
  return [value.slice(0, cut).trim(), value.slice(cut).trim()];
};

export const splitHeading = (translated, ratio) => {
  const value = String(translated || '').trim();
  if (value.includes('||')) {
    const [first, ...rest] = value.split('||');
    const head = first.trim();
    const tail = rest.join(' ').trim();
    if (head && tail) return [head, tail];
    return [value.replace(/\|\|/g, ' ').trim(), ''];
  }
  return splitByRatio(value, ratio);
};