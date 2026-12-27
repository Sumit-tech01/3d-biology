# Deployment boundary

Build with npm ci and npm test. Serve dist at a path ending in a slash over HTTPS. Serve .bin files as raw bytes, without declaring their internal compression as Content-Encoding. GitHub Pages inherited an unwanted account-level domain. Do not change main, gh-pages or DNS for this milestone. GitHack pins 3b9b571. Check licensing, host behavior, medical review and release authorization before rollout.

The development branch is anatomia-workspace. No CI, DNS or live site was changed. The ordinary build is about 61 MiB including local data. A complete transfer consumes roughly that much bandwidth per uncached client. No optional backend, subscription or hosted model provider is required.

The dedicated preview is generated with npm run standalone and kept outside version control. SHA-256 of the tested single-file edition is c667c517db60b3ee1468934a031befa6b7e0ec649d39ef02f09fbbd0b5789e70. It is for private evaluation subject to the rights register. Running that build again produced identical bytes.
