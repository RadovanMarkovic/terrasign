# Architecture

- Case-related SELECT policies use `public.accessible_case_ids()`, a caller-scoped, fixed-search-path security-definer helper, to keep read permissions consistent without circular cases/participants RLS; email matching uses confirmed authentication records, never editable profile email.