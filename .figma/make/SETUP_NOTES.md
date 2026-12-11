# Setup notes

The project is configured to run with its built-in seed content because the
Supabase environment-variable request was declined.

The public portfolio remains available, but these features are intentionally
unavailable until their configuration is added in Make settings:

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`: live Supabase content and
  administrator sign-in.
- `SUPABASE_SERVICE_ROLE_KEY`: contact-form persistence to the `enquiries`
  table.

The current branch is `figma/lens-lyric-b00f`; no local or remote `rebuild`
branch was available during setup, so compliance with the repository branch
policy could not be confirmed.
