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
