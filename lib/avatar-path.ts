/** Only the member’s own Supabase avatar can be retired on a profile change. */
export function avatarPath(url: string, owner: string, origin = process.env.NEXT_PUBLIC_SUPABASE_URL) {
  if (!origin || !/^[a-f0-9-]{36}$/i.test(owner)) return null;
  try {
    const parsed = new URL(url);
    const base = new URL(origin);
    const prefix = `/storage/v1/object/public/avatars/${owner}/`;
    if (parsed.origin !== base.origin || parsed.protocol !== "https:" || parsed.username || parsed.password ||
        !parsed.pathname.startsWith(prefix) || parsed.search || parsed.hash) return null;
    const filename = parsed.pathname.slice(prefix.length);
    if (!/^avatar-(?:[0-9]{10,16}|[a-f0-9-]{36})[.](?:png|jpe?g|webp)$/i.test(filename)) return null;
    return `${owner}/${filename}`;
  } catch {
    return null;
  }
}
