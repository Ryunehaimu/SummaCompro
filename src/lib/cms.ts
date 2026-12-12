import { draftMode } from 'next/headers';
import { prisma } from './prisma';
import cmsFallback from '@/data/cms.json';

export type CmsData = Record<string, any>;

/**
 * Fetches CMS content from the database, merged over the cms.json defaults.
 * The JSON file acts as a fallback so pages keep rendering when the database
 * is unreachable or a section has not been stored yet.
 *
 * When Next.js draft mode is enabled (admin live preview), the unsaved
 * editor draft is merged on top of everything else.
 */
export async function getCmsData(): Promise<CmsData> {
  const data: CmsData = { ...(cmsFallback as object) };

  try {
    const contents = await prisma.cmsContent.findMany();
    contents.forEach((item) => {
      const fallback = data[item.key];
      data[item.key] =
        fallback && item.data && typeof fallback === 'object' && typeof item.data === 'object' && !Array.isArray(fallback) && !Array.isArray(item.data)
          ? { ...fallback, ...item.data }
          : item.data;
    });

    const { isEnabled } = await draftMode();
    if (isEnabled) {
      const draft = await prisma.cmsDraft.findUnique({ where: { id: 1 } });
      if (draft?.data && typeof draft.data === 'object') {
        Object.assign(data, draft.data);
      }
      // Flag the admin preview so SiteChrome skips the maintenance screen —
      // the draft contains site.maintenance=true and would otherwise render
      // "Under Construction" instead of the page being edited.
      data.__preview = true;
    }
  } catch (error) {
    console.error('Error fetching CMS data from DB:', error);
  }

  return data;
}
