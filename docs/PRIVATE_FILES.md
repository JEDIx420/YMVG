# Directory files and campaign receipts

The directory requires a Supabase Storage bucket named `swir-files`. Set it to private, limit each file to 5 MiB and allow only JPEG, PNG, WebP and PDF. Keep browser roles from directly reading, listing or writing in this bucket. The server uses the existing protected service key only after the checks in `app/api/swir-files/[asset]/route.ts`. Verify storage policies in the intended regional project before moving to another environment. The former `payment_proofs` bucket must stay private.

## Publication and review

- Listing files stay in the browser until the member confirms publication and submits the form. The server stages them in private storage. The read route requires a matching entry in the public business directory and looks in the owner's folder. A removed reference stops resolving on the next request. Files are served without shared caching.
- A new receipt requires a matching campaign and an approved regional reviewer or super administrator. The directory never uses receipt links as listing media.
- Older listing links use different public buckets. Removing a reference alone cannot invalidate them. The office should verify requests, check all surviving references and any retention obligations, and coordinate withdrawal with the storage operator. Preserve incident evidence before making changes. Never include names, file URLs, addresses or receipts in general issue histories.
- A failed submission or replaced file can leave an unreferenced private object. Include private staging objects in restricted retention reviews alongside earlier public uploads and backups. Match exact current references before any authorised disposal. Removing files from the site cannot recall copies that visitors already saved.

## Release checks

Run `node --test tests/*.test.mjs` on Node 24 and `npm run cf:build`. The tests use synthetic clients. Keep the regional deployment profile separate. Verify that the three site hosts render the privacy notice, a synthetic unlisted path and anonymous receipt return 404, and the homepage no longer directly contacts the previous image host. In a controlled operator session, check published files, withdrawal and reviewer-only receipt access with nonpersonal test records.
