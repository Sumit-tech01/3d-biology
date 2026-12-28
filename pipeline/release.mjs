import { execFileSync } from 'node:child_process';
export function release() {
  let commit = process.env.VERCEL_GIT_COMMIT_SHA;
  if (!commit)
    try {
      commit = execFileSync('git', ['rev-parse', 'HEAD'], {
        encoding: 'utf8',
      }).trim();
    } catch {}
  return {
    __RELEASE__: JSON.stringify(
      '2.0 · ' + (commit?.slice(0, 12) || 'local build'),
    ),
    __BUILT__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  };
}
// 3Dmol accepts callback source strings for HTML auto-init. The app only
// instantiates the viewer directly and never needs string evaluation.
export function restrictCallbacks() {
  return {
    name: 'anatomia-no-string-callbacks',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/3dmol/build/3Dmol.es6-min.js')) return;
      const disabled = code.replace('eval("("+callback+")")', 'undefined');
      if (disabled === code || /\beval\(/.test(disabled))
        throw Error('Review 3Dmol callback handling for this version');
      return { code: disabled, map: null };
    },
  };
}
