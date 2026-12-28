# Preview and deployment

The review branch is `anatomia-2-infinity`. Production branches and DNS remain unchanged. The Vercel root build uses `npm run build`, output directory `dist` and rewrites in `vercel.json`. Keep the binary payloads intact without setting an extra Content-Encoding. Serve HTTPS or localhost for browser integrity checks.

For a static subdirectory such as GitHub Pages use `ATLAS_BASE=/3d-biology/ npm run build`. Links then use hash routing and work without server rewrites. No custom domain is needed. Local evaluation uses `npm run standalone -- /path/to/Anatomia-2.html`. This generates a self-contained document with local assets. Remote articles and videos still require internet. Network policy on managed browsers may block file URLs.

Before releasing, compare the preview deployment SHA with the branch head and the 12-character build ID in Scientific Sources → About this build. Check direct refresh, response types, model integrity and license terms on the target host. Do not treat a local test or GitHub push as a verified Vercel deployment.
