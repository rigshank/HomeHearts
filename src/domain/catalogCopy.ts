export type CatalogCopySource = 'bundled' | 'cache' | 'remote';

export function describeCatalogSource(source: CatalogCopySource, failed: boolean) {
  if (source === 'remote') return { icon: 'cloud-done-outline' as const, title: 'Provider list is current', detail: 'Latest verified provider details are loaded.' };
  if (source === 'cache') return { icon: 'cloud-offline-outline' as const, title: 'Using your saved provider list', detail: failed ? 'Couldn’t refresh. Confirm current intake before calling.' : 'Checking for a newer provider list.' };
  return { icon: 'phone-portrait-outline' as const, title: 'Using the built-in provider list', detail: failed ? 'Couldn’t refresh. These leads are still available to browse.' : 'Checking for a newer provider list.' };
}
