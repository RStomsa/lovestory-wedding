export interface StudioFont {
  id: string;
  name: string;
  family: string;
  googleFont: string;
  desc: string;
  category: 'script' | 'serif' | 'sans';
  fileUrl?: string;
  isCustom?: boolean;
}

export const STUDIO_FONTS: StudioFont[] = [
  {
    id: 'corinthia',
    name: 'Corinthia',
    family: "'Corinthia', 'Great Vibes', cursive, serif",
    googleFont: 'Corinthia:wght@400;700',
    desc: 'Viết tay quý phái chuẩn tiếng Việt',
    category: 'script',
  },
  {
    id: 'paris-regular',
    name: 'Paris Regular',
    family: "'Corinthia', 'Beau Rivage', cursive, serif",
    googleFont: 'Corinthia:wght@400;700',
    desc: 'Mềm mại thanh lịch (hỗ trợ đầy đủ tiếng Việt)',
    category: 'script',
  },
  {
    id: 'pinyon-script',
    name: 'Pinyon Script',
    family: "'Pinyon Script', cursive, serif",
    googleFont: 'Pinyon+Script',
    desc: 'Cổ điển hoàng gia sang trọng',
    category: 'script',
  },
  {
    id: 'great-vibes',
    name: 'Great Vibes',
    family: "'Great Vibes', cursive, serif",
    googleFont: 'Great+Vibes',
    desc: 'Lãng mạn bay bổng',
    category: 'script',
  },
  {
    id: 'alex-brush',
    name: 'Alex Brush',
    family: "'Alex Brush', cursive, serif",
    googleFont: 'Alex+Brush',
    desc: 'Nét cọ tự nhiên phóng khoáng',
    category: 'script',
  },
  {
    id: 'beau-rivage',
    name: 'Beau Rivage',
    family: "'Beau Rivage', cursive, serif",
    googleFont: 'Beau+Rivage',
    desc: 'Thư pháp bay bổng chuẩn tiếng Việt',
    category: 'script',
  },
  {
    id: 'carattere',
    name: 'Carattere',
    family: "'Carattere', cursive, serif",
    googleFont: 'Carattere',
    desc: 'Chữ ký thanh tao chuẩn tiếng Việt',
    category: 'script',
  },
  {
    id: 'mea-culpa',
    name: 'Mea Culpa',
    family: "'Mea Culpa', cursive, serif",
    googleFont: 'Mea+Culpa',
    desc: 'Thư pháp cưới sang trọng tiếng Việt',
    category: 'script',
  },
  {
    id: 'fleur-de-leah',
    name: 'Fleur De Leah',
    family: "'Fleur De Leah', cursive, serif",
    googleFont: 'Fleur+De+Leah',
    desc: 'Hoa văn hoàng gia chuẩn tiếng Việt',
    category: 'script',
  },
  {
    id: 'chillatos',
    name: 'Chillatos',
    family: "'Alex Brush', cursive, serif",
    googleFont: 'Alex+Brush',
    desc: 'Thư pháp nghệ thuật tiếng Việt',
    category: 'script',
  },
  {
    id: 'edwardian',
    name: 'Edwardian',
    family: "'Great Vibes', cursive, serif",
    googleFont: 'Great+Vibes',
    desc: 'Uốn lượn phong cách Châu Âu',
    category: 'script',
  },
  {
    id: 'allura',
    name: 'Allura',
    family: "'Allura', cursive, serif",
    googleFont: 'Allura',
    desc: 'Nhẹ nhàng duyên dáng',
    category: 'script',
  },
  {
    id: 'monte-carlo',
    name: 'MonteCarlo',
    family: "'MonteCarlo', cursive, serif",
    googleFont: 'MonteCarlo',
    desc: 'Cổ tích trang trọng',
    category: 'script',
  },
  {
    id: 'dancing-script',
    name: 'Dancing Script',
    family: "'Dancing Script', cursive, serif",
    googleFont: 'Dancing+Script:wght@500;700',
    desc: 'Trẻ trung tươi vui',
    category: 'script',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    family: "'Playfair Display', serif",
    googleFont: 'Playfair+Display:ital,wght@0,400;0,600;0,700;1,400',
    desc: 'Serif hiện đại tinh tế chuẩn tiếng Việt',
    category: 'serif',
  },
  {
    id: 'cormorant-sc',
    name: 'Cormorant SC',
    family: "'Cormorant SC', 'Playfair Display', serif",
    googleFont: 'Cormorant+SC:wght@500;600;700',
    desc: 'Tiêu đề in hoa cổ điển chuẩn tiếng Việt',
    category: 'serif',
  },
  {
    id: 'playfair-sc',
    name: 'Playfair Display SC',
    family: "'Playfair Display SC', 'Playfair Display', serif",
    googleFont: 'Playfair+Display+SC:wght@400;700',
    desc: 'Chữ in hoa tạp chí Vogue chuẩn tiếng Việt',
    category: 'serif',
  },
  {
    id: 'ephesis',
    name: 'Ephesis',
    family: "'Ephesis', cursive, serif",
    googleFont: 'Ephesis',
    desc: 'Uốn lượn mềm mại thướt tha',
    category: 'script',
  },
  {
    id: 'lovers-quarrel',
    name: 'Lovers Quarrel',
    family: "'Lovers Quarrel', cursive, serif",
    googleFont: 'Lovers+Quarrel',
    desc: 'Thư pháp hoàng gia cực kỳ bay bổng',
    category: 'script',
  },
  {
    id: 'italianno',
    name: 'Italianno',
    family: "'Italianno', cursive, serif",
    googleFont: 'Italianno',
    desc: 'Thư pháp Ý cổ điển chuẩn tiếng Việt',
    category: 'script',
  },
  {
    id: 'sacramento',
    name: 'Sacramento',
    family: "'Sacramento', 'Ephesis', cursive, serif",
    googleFont: 'Sacramento',
    desc: 'Thanh lịch lãng mạn bay bổng',
    category: 'script',
  },
  {
    id: 'windsong',
    name: 'WindSong',
    family: "'WindSong', cursive, serif",
    googleFont: 'WindSong:wght@400;500',
    desc: 'Nét cọ bay bổng tự do',
    category: 'script',
  },
  {
    id: 'prata',
    name: 'Prata',
    family: "'Prata', serif",
    googleFont: 'Prata',
    desc: 'Serif thanh tao cổ điển',
    category: 'serif',
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    family: "'Cormorant Garamond', serif",
    googleFont: 'Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400',
    desc: 'Cổ điển thơ mộng chuẩn tiếng Việt',
    category: 'serif',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    family: "'Montserrat', sans-serif",
    googleFont: 'Montserrat:ital,wght@0,300;0,400;0,600;0,700;1,400',
    desc: 'Không chân tối giản dễ đọc',
    category: 'sans',
  },
  {
    id: 'be-vietnam-pro',
    name: 'Be Vietnam Pro',
    family: "'Be Vietnam Pro', sans-serif",
    googleFont: 'Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400',
    desc: 'Hiện đại chuẩn tiếng Việt sắc nét',
    category: 'sans',
  },
  {
    id: 'sans-serif',
    name: 'Mặc định (Sans)',
    family: 'var(--font-sans), system-ui, -apple-system, sans-serif',
    googleFont: '',
    desc: 'Hệ thống chuẩn',
    category: 'sans',
  },
];

export const GOOGLE_FONTS_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Allura&family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Beau+Rivage&family=Carattere&family=Corinthia:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Cormorant+SC:wght@500;600;700&family=Dancing+Script:wght@500;700&family=Ephesis&family=Fleur+De+Leah&family=Great+Vibes&family=Italianno&family=Lovers+Quarrel&family=Mea+Culpa&family=MonteCarlo&family=Montserrat:ital,wght@0,300;0,400;0,600;0,700;1,400&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Playfair+Display+SC:wght@400;700&family=Prata&family=Sacramento&family=WindSong:wght@400;500&display=swap';

export function resolveFontFamily(family?: string): string {
  if (!family) {
    return 'var(--font-sans), system-ui, -apple-system, sans-serif';
  }
  // Safely extract primary font family name even if comma-separated or wrapped with quotes
  const primaryName = family.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
  const clean = primaryName;
  const norm = clean.toLowerCase().replace(/^font-/, '').replace(/[-_]/g, ' ').trim();

  if (norm === 'sans serif' || norm === 'sans') {
    return 'var(--font-sans), system-ui, -apple-system, sans-serif';
  }
  if (norm === 'serif') {
    return 'var(--font-playfair), Georgia, serif';
  }
  if (norm === 'sacramento') {
    return "'Sacramento', 'Ephesis', cursive, serif";
  }

  // Look up in configured studio fonts catalog
  const matchedFont = STUDIO_FONTS.find(
    (f) => f.name.toLowerCase() === norm || f.id.toLowerCase() === norm
  );
  if (matchedFont) {
    return matchedFont.family;
  }

  if (norm === 'corinthia') {
    return "'Corinthia', 'Great Vibes', cursive, serif";
  }
  if (norm === 'paris regular' || norm === 'parisienne') {
    return "'Corinthia', 'Beau Rivage', 'Great Vibes', cursive, serif";
  }
  if (norm === 'beau rivage') {
    return "'Beau Rivage', 'Corinthia', cursive, serif";
  }
  if (norm === 'carattere') {
    return "'Carattere', 'Corinthia', cursive, serif";
  }
  if (norm === 'mea culpa') {
    return "'Mea Culpa', 'Pinyon Script', cursive, serif";
  }
  if (norm === 'fleur de leah') {
    return "'Fleur De Leah', 'Great Vibes', cursive, serif";
  }
  if (norm === 'chillatos') {
    return "'Alex Brush', cursive, serif";
  }
  if (norm === 'edwardiankt' || norm === 'edwardian') {
    return "'Great Vibes', cursive, serif";
  }
  if (norm === 'pinyon script' || norm === 'pinyon') {
    return "'Pinyon Script', cursive, serif";
  }
  if (norm === 'playfair display' || norm === 'playfair') {
    return "'Playfair Display', serif";
  }
  if (norm === 'playfair display sc' || norm === 'playfair sc') {
    return "'Playfair Display SC', 'Playfair Display', serif";
  }
  if (norm === 'great vibes') {
    return "'Great Vibes', cursive, serif";
  }
  if (norm === 'cormorant garamond' || norm === 'cormorant') {
    return "'Cormorant Garamond', serif";
  }
  if (norm === 'cormorant sc') {
    return "'Cormorant SC', 'Playfair Display', serif";
  }
  if (norm === 'alex brush') {
    return "'Alex Brush', cursive, serif";
  }
  if (norm === 'cinzel decorative' || norm === 'cinzel') {
    return "'Cormorant SC', 'Playfair Display SC', serif";
  }
  if (norm === 'dancing script') {
    return "'Dancing Script', cursive, serif";
  }
  if (norm === 'montserrat') {
    return "'Montserrat', sans-serif";
  }
  if (norm === 'be vietnam pro' || norm === 'vietnam pro') {
    return "'Be Vietnam Pro', var(--font-sans), sans-serif";
  }
  if (norm === 'allura') {
    return "'Allura', cursive, serif";
  }
  if (norm === 'montecarlo' || norm === 'monte carlo') {
    return "'MonteCarlo', cursive, serif";
  }
  if (norm === 'ephesis') {
    return "'Ephesis', cursive, serif";
  }
  if (norm === 'lovers quarrel') {
    return "'Lovers Quarrel', cursive, serif";
  }
  if (norm === 'marck script') {
    return "'Dancing Script', cursive, serif";
  }
  if (norm === 'italianno') {
    return "'Italianno', cursive, serif";
  }
  if (norm === 'rouge script') {
    return "'Great Vibes', cursive, serif";
  }
  if (norm === 'windsong') {
    return "'WindSong', cursive, serif";
  }
  if (norm === 'prata') {
    return "'Prata', serif";
  }
  if (norm === 'bodoni moda' || norm === 'bodoni') {
    return "'Playfair Display', serif";
  }

  // Fallback
  return `'${clean}', 'Be Vietnam Pro', serif`;
}

/**
 * Dynamically loads and registers a custom font file (.ttf, .otf, .woff, .woff2) in the browser
 * so that both the DOM and Canvas export render it immediately without reload.
 */
export async function loadCustomFontFile(fontName: string, fileUrl: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const cleanFamily = fontName.trim().replace(/^['"]+|['"]+$/g, '');
    
    // 1. Inject @font-face CSS rule for reliable DOM rendering
    const styleId = `font-face-${cleanFamily.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @font-face {
          font-family: '${cleanFamily}';
          src: url('${fileUrl}') format('woff2'),
               url('${fileUrl}') format('woff'),
               url('${fileUrl}') format('truetype'),
               url('${fileUrl}') format('opentype');
          font-display: swap;
        }
      `;
      document.head.appendChild(style);
    }

    // 2. Use document.fonts FontFace API so canvas contexts acknowledge it
    if ('fonts' in document && typeof FontFace !== 'undefined') {
      const font = new FontFace(cleanFamily, `url('${fileUrl}')`);
      const loadedFont = await font.load();
      document.fonts.add(loadedFont);
      await document.fonts.ready;
    }

    return true;
  } catch (err) {
    console.error(`Failed to load custom font "${fontName}":`, err);
    return false;
  }
}
