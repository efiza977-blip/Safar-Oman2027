import { CHARACTER_NAME, CHARACTER_NAME_AR } from '../constants/character';

interface SadeeqtiAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  lang?: 'en' | 'ar';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SadeeqtiAvatarProps['size']>, string> = {
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
};

/**
 * Original illustrated SVG portrait for Sadeeqti in Safar Oman's brand palette
 * (#0E4D52 deep teal, #B56E37 warm ochre, #E4B887 desert gold, #F6F2EA sand).
 * Modest Omani-inspired lahaf drape with geometric silver/gold border trim.
 */
export function SadeeqtiAvatar({
  size = 'md',
  lang = 'en',
  className = '',
}: SadeeqtiAvatarProps) {
  const label = lang === 'ar' ? CHARACTER_NAME_AR : CHARACTER_NAME;
  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-2xl overflow-hidden border border-[#0E4D52]/20 dark:border-[#5DC2C9]/30 bg-[#F6F2EA] dark:bg-[#1B2326] shrink-0 flex items-center justify-center ${className}`}
      aria-label={label}
    >
      <svg
        viewBox="0 0 96 96"
        role="img"
        aria-label={label}
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="sadeeqtiBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0E4D52" />
            <stop offset="100%" stopColor="#146B72" />
          </linearGradient>
          <linearGradient id="sadeeqtiShawl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B56E37" />
            <stop offset="100%" stopColor="#8B4E20" />
          </linearGradient>
        </defs>

        {/* Warm Teal Arch Backdrop */}
        <rect width="96" height="96" fill="#F6F2EA" />
        <path
          d="M12 96 V44 C12 22 28 10 48 10 C68 10 84 22 84 44 V96 Z"
          fill="url(#sadeeqtiBg)"
        />

        {/* Subtle Mountain Horizon Silhouettes */}
        <path
          d="M12 78 L28 63 L42 74 L60 58 L84 76 V96 H12 Z"
          fill="#093539"
          opacity="0.45"
        />

        {/* Modest Outer Robe / Dress Shoulders */}
        <path
          d="M22 96 C23 76 34 69 48 69 C62 69 73 76 74 96 Z"
          fill="#FBF9F5"
        />
        {/* Omani Gold Neckline Trim */}
        <path
          d="M36 72 Q48 79 60 72"
          fill="none"
          stroke="#B56E37"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Outer Headscarf / Lahaf Drape */}
        <path
          d="M26 49 C26 30 35 21 48 21 C61 21 70 30 70 49 C70 61 67 74 63 83 C56 80 51 77 48 77 C45 77 40 80 33 83 C29 74 26 61 26 49 Z"
          fill="url(#sadeeqtiShawl)"
        />

        {/* Geometric Gold Border Accent on Headscarf */}
        <path
          d="M31 46 C31 32 38 25 48 25 C58 25 65 32 65 46"
          fill="none"
          stroke="#E4B887"
          strokeWidth="1.8"
          strokeDasharray="2.5 3"
          strokeLinecap="round"
        />

        {/* Inner Under-scarf Frame */}
        <ellipse cx="48" cy="48" rx="14.5" ry="16.5" fill="#0E4D52" />

        {/* Face */}
        <ellipse cx="48" cy="49" rx="12" ry="14" fill="#F0C7A4" />

        {/* Gentle Cheek Warmth */}
        <circle cx="40.5" cy="52" r="2.2" fill="#D98A6C" opacity="0.35" />
        <circle cx="55.5" cy="52" r="2.2" fill="#D98A6C" opacity="0.35" />

        {/* Friendly Expressive Eyes & Eyebrows */}
        <path
          d="M40.5 43.5 Q43 42 45.5 43.5"
          fill="none"
          stroke="#3B2A1E"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M50.5 43.5 Q53 42 55.5 43.5"
          fill="none"
          stroke="#3B2A1E"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="43" cy="47.2" r="1.5" fill="#1D1B18" />
        <circle cx="53" cy="47.2" r="1.5" fill="#1D1B18" />
        <circle cx="43.5" cy="46.7" r="0.45" fill="#FFFFFF" />
        <circle cx="53.5" cy="46.7" r="0.45" fill="#FFFFFF" />

        {/* Warm Smile */}
        <path
          d="M44 54.5 Q48 58 52 54.5"
          fill="none"
          stroke="#8B4E20"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Delicate Shoulder Scarf Tail */}
        <path
          d="M32 68 Q40 77 52 75 Q60 74 66 84"
          fill="none"
          stroke="#E4B887"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}
