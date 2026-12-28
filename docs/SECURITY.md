# Security and privacy

No account, identifying medical upload, analytics or inference service. Local storage can be read by other users of the same browser profile. Keep personal and patient information out. External readings and YouTube receive connection metadata when opened. Clear site data to remove local state. Future services need authorization, consent, retention controls and rate limiting.

The built site's meta CSP restricts scripts and connections to same origin, permits local styles and dynamic position attributes, and limits embedded media to YouTube's privacy-enhanced frame origin. The single-file build uses an exact script hash and embedded assets. Set frame-ancestors in HTTP headers on a future host. No CSP can compensate for a compromised distribution origin.

Saved offers local JSON export and confirmed bookmark deletion. Notebook offers JSON export and confirmed individual scene deletion. Export files can contain study notes and are unencrypted. All personal storage is browser-local. Scene data is schema checked before use. Clearing site data removes all stored information. npm audit reported zero known vulnerabilities in the final check.
