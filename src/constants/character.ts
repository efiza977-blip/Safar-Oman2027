export const CHARACTER_NAME = 'Sadeeqti' as const;
export const CHARACTER_NAME_AR = 'صديقتي' as const;

export function getCharacterName(lang: 'en' | 'ar'): string {
  return lang === 'ar' ? CHARACTER_NAME_AR : CHARACTER_NAME;
}
