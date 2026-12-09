export interface StudioGradientPreset {
  id: string;
  name: string;
  css: string;
  group?: 'pastel' | 'classic';
}

export type BuiltInBackgroundCategory = 'Giấy cưới' | 'Nền trơn hoa văn' | 'Cổ điển';

export interface StudioBackgroundTexturePreset {
  id: string;
  name: string;
  src: string;
  thumb: string;
  category?: BuiltInBackgroundCategory;
  defaultMode?: 'tile' | 'cover' | 'repeat' | 'fixed' | 'scatter';
}

export const STUDIO_SOLID_BACKGROUND_COLORS: string[] = [
  '#FFFFFF', '#FAF7F2', '#F5EFE6', '#E5E5E5', '#78716C', '#1C1917',
  '#7F1D1D', '#581C87', '#1E3A8A', '#134E4A', '#14532D', '#9A3412',
  '#DC2626', '#9333EA', '#2563EB', '#0D9488', '#16A34A', '#EA580C',
  '#FDA4AF', '#C4B5FD', '#7DD3FC', '#86EFAC', '#BEF264', '#FDBA74',
  '#FECDD3', '#BAE6FD', '#A7F3D0', '#DDD6FE', '#FEF08A', '#FED7AA',
  '#FFD1DC', '#BEE6FF', '#C2E1C1', '#C8A2C9', '#FFF4BE', '#FFB59C',
  '#FFE4E1', '#CCCCFF', '#98FE98', '#E0AFFE', '#FFFCCF', '#FFE5B4',
];

export const STUDIO_GRADIENT_BACKGROUNDS: StudioGradientPreset[] = [
  // Hot Pastel Wedding Gradients
  {
    id: 'pastel-01',
    name: 'Hồng Phấn Sương Mai',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FFF5F7 0%, #FFE4EC 52%, #FAD0E0 100%)',
  },
  {
    id: 'pastel-02',
    name: 'Đào Kem Ngọt Ngào',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FFF8F1 0%, #FFE8D6 50%, #FFD6C2 100%)',
  },
  {
    id: 'pastel-03',
    name: 'Anh Đào Mộng Mơ',
    group: 'pastel',
    css: 'radial-gradient(circle at 20% 20%, #FFEAF2 0%, transparent 55%), radial-gradient(circle at 80% 80%, #FCE1FF 0%, transparent 55%), linear-gradient(135deg, #FFF7FA 0%, #FFE4EE 100%)',
  },
  {
    id: 'pastel-04',
    name: 'Xanh Bơ Sương Mù',
    group: 'pastel',
    css: 'linear-gradient(135deg, #F4FBF6 0%, #E1F4E8 52%, #D2EBD9 100%)',
  },
  {
    id: 'pastel-05',
    name: 'Oải Hương Sữa',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FAF6FF 0%, #EFE4FF 52%, #E4D4FC 100%)',
  },
  {
    id: 'pastel-06',
    name: 'Champagne Ngọc Trai',
    group: 'pastel',
    css: 'linear-gradient(145deg, #FFFDF8 0%, #FAF0DF 52%, #F2E2CA 100%)',
  },
  {
    id: 'pastel-07',
    name: 'Bình Minh Kẹo Bông',
    group: 'pastel',
    css: 'linear-gradient(125deg, #FFE4EC 0%, #FFF2DE 50%, #E2F2FF 100%)',
  },
  {
    id: 'pastel-08',
    name: 'Trà Sữa Matcha',
    group: 'pastel',
    css: 'linear-gradient(135deg, #F9FAF3 0%, #EBF2DF 52%, #DCE8CB 100%)',
  },
  {
    id: 'pastel-09',
    name: 'Xanh Trời Mây Trắng',
    group: 'pastel',
    css: 'linear-gradient(135deg, #F4FAFF 0%, #E1F2FF 52%, #D0E8FF 100%)',
  },
  {
    id: 'pastel-10',
    name: 'Hồng Thạch Anh Lụa',
    group: 'pastel',
    css: 'radial-gradient(circle at 80% 15%, #FFE3E9 0%, transparent 52%), radial-gradient(circle at 18% 85%, #FFF0E1 0%, transparent 55%), linear-gradient(160deg, #FFF9FA 0%, #FCE6EC 100%)',
  },
  {
    id: 'pastel-11',
    name: 'Hoàng Hôn Pastel',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FFE6DE 0%, #FFD6E8 50%, #EAE2FF 100%)',
  },
  {
    id: 'pastel-12',
    name: 'Bạc Hà Ngọt',
    group: 'pastel',
    css: 'linear-gradient(135deg, #F2FCF9 0%, #DCF7EE 52%, #CBEFE4 100%)',
  },
  {
    id: 'pastel-13',
    name: 'Tím Tử Đinh Hương',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FDF4FA 0%, #F5E1F6 52%, #E8CFF3 100%)',
  },
  {
    id: 'pastel-14',
    name: 'Kem Bơ Nắng Sớm',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FFFCF0 0%, #FFF5CF 52%, #FCEBB6 100%)',
  },
  {
    id: 'pastel-15',
    name: 'Hồng Cánh Sen Nhạt',
    group: 'pastel',
    css: 'linear-gradient(160deg, #FFF9FB 0%, #FFEBF2 48%, #F8D4E2 100%)',
  },
  {
    id: 'pastel-16',
    name: 'Ánh Ngọc Hồng Lam',
    group: 'pastel',
    css: 'radial-gradient(circle at 25% 25%, #E3F5FF 0%, transparent 55%), radial-gradient(circle at 82% 78%, #FFE4F0 0%, transparent 55%), linear-gradient(135deg, #F9FCFF 0%, #F5ECFA 100%)',
  },
  {
    id: 'pastel-17',
    name: 'Lụa Kem Hồng Đào',
    group: 'pastel',
    css: 'linear-gradient(135deg, #FDF8F3 0%, #FBEAE2 52%, #F6D8CE 100%)',
  },
  {
    id: 'pastel-18',
    name: 'Sương Mù Xanh Ngọc',
    group: 'pastel',
    css: 'radial-gradient(circle at 75% 20%, #DFF7F2 0%, transparent 50%), radial-gradient(circle at 20% 80%, #EAF3FF 0%, transparent 50%), linear-gradient(145deg, #F7FCFB 0%, #E7F5F2 100%)',
  },
  // Classic Gradients
  { id: 'grad-01', name: 'Đỏ Cam San Hô', group: 'classic', css: 'linear-gradient(90deg, #FF4B2B 0%, #FF416C 100%)' },
  { id: 'grad-02', name: 'Cam Đào Ánh Nắng', group: 'classic', css: 'linear-gradient(135deg, #F7CE68 0%, #FBAB7E 100%)' },
  { id: 'grad-03', name: 'Xanh Băng Tuyết', group: 'classic', css: 'linear-gradient(135deg, #A1C4FD 0%, #C2E9FB 100%)' },
  { id: 'grad-04', name: 'Cam Hồng Hoàng Hôn', group: 'classic', css: 'linear-gradient(45deg, #FF6B6B 0%, #FF8E53 100%)' },
  { id: 'grad-05', name: 'Tím Lam Chiều Tà', group: 'classic', css: 'linear-gradient(45deg, #9357B4 0%, #3A95D9 100%)' },
  { id: 'grad-06', name: 'Xanh Ngọc Đại Dương', group: 'classic', css: 'linear-gradient(45deg, #4A95E1 0%, #52E0C4 100%)' },
  { id: 'grad-07', name: 'Xanh Mint Tươi Mát', group: 'classic', css: 'linear-gradient(45deg, #43E97B 0%, #38F9D7 100%)' },
  { id: 'grad-08', name: 'Xanh Bơ Pastel Cổ Điển', group: 'classic', css: 'linear-gradient(45deg, #A8E6CF 0%, #DCEDC1 100%)' },
  { id: 'grad-09', name: 'Hồng Đào Lãng Mạn', group: 'classic', css: 'linear-gradient(45deg, #FFCDA5 0%, #FF6B8B 100%)' },
  { id: 'grad-10', name: 'Tím Hoàng Gia', group: 'classic', css: 'linear-gradient(45deg, #8E2DE2 0%, #4A00E0 100%)' },
  { id: 'grad-11', name: 'Hồng Sen Quyến Rũ', group: 'classic', css: 'linear-gradient(45deg, #F551C4 0%, #BC1E78 100%)' },
  { id: 'grad-12', name: 'Xanh Biển Sâu', group: 'classic', css: 'linear-gradient(45deg, #02B3DC 0%, #0085AD 100%)' },
  { id: 'grad-13', name: 'Vàng Hổ Phách', group: 'classic', css: 'linear-gradient(45deg, #F7971E 0%, #FFD200 100%)' },
  { id: 'grad-14', name: 'Xanh Thiên Thanh', group: 'classic', css: 'linear-gradient(45deg, #56CCF2 0%, #2F80ED 100%)' },
  { id: 'grad-15', name: 'Tím Oải Hương', group: 'classic', css: 'linear-gradient(45deg, #A770EF 0%, #CF8BF3 100%)' },
];

export const STUDIO_PRESET_BACKGROUND_TEXTURES: StudioBackgroundTexturePreset[] = [
  // Curated Wedding Papers & Subtle Embossed Patterns
  {
    id: 'curated-paper-01',
    name: 'Giấy mỹ thuật kem sợi',
    src: '/assets/backgrounds/curated/giay-my-thuat-kem-soi.jpg',
    thumb: '/assets/backgrounds/curated/giay-my-thuat-kem-soi.jpg',
    category: 'Giấy cưới',
    defaultMode: 'tile',
  },
  {
    id: 'curated-paper-02',
    name: 'Giấy Dó ngà thủ công',
    src: '/assets/backgrounds/curated/giay-do-nga.svg',
    thumb: '/assets/backgrounds/curated/giay-do-nga.svg',
    category: 'Giấy cưới',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-paper-03',
    name: 'Giấy Linen lụa kem',
    src: '/assets/backgrounds/curated/giay-linen-lua-kem.svg',
    thumb: '/assets/backgrounds/curated/giay-linen-lua-kem.svg',
    category: 'Giấy cưới',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-paper-04',
    name: 'Giấy phấn hồng pastel',
    src: '/assets/backgrounds/curated/giay-phan-hong-pastel.svg',
    thumb: '/assets/backgrounds/curated/giay-phan-hong-pastel.svg',
    category: 'Giấy cưới',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-paper-05',
    name: 'Giấy xanh Sage mịn',
    src: '/assets/backgrounds/curated/giay-xanh-sage-min.svg',
    thumb: '/assets/backgrounds/curated/giay-xanh-sage-min.svg',
    category: 'Giấy cưới',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-paper-06',
    name: 'Giấy ánh kim Champagne',
    src: '/assets/backgrounds/curated/giay-anh-kim-champagne.svg',
    thumb: '/assets/backgrounds/curated/giay-anh-kim-champagne.svg',
    category: 'Giấy cưới',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-01',
    name: 'Vân hoa hồng chìm kem',
    src: '/assets/backgrounds/curated/van-hoa-hong-chim-kem.svg',
    thumb: '/assets/backgrounds/curated/van-hoa-hong-chim-kem.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-02',
    name: 'Vân lá bạch đàn chìm',
    src: '/assets/backgrounds/curated/van-la-bach-dan-chim.svg',
    thumb: '/assets/backgrounds/curated/van-la-bach-dan-chim.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-03',
    name: 'Vân vòm cưới tối giản',
    src: '/assets/backgrounds/curated/van-vom-cuoi-toi-gian.svg',
    thumb: '/assets/backgrounds/curated/van-vom-cuoi-toi-gian.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-04',
    name: 'Hoa văn Damask cổ điển',
    src: '/assets/backgrounds/curated/hoa-van-damask-co-dien.svg',
    thumb: '/assets/backgrounds/curated/hoa-van-damask-co-dien.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-05',
    name: 'Họa tiết chữ Hỷ chìm',
    src: '/assets/backgrounds/curated/hoa-tiet-chu-hy-chim.svg',
    thumb: '/assets/backgrounds/curated/hoa-tiet-chu-hy-chim.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-06',
    name: 'Chấm kim tuyến nhũ vàng',
    src: '/assets/backgrounds/curated/cham-kim-tuyen-nhu-vang.svg',
    thumb: '/assets/backgrounds/curated/cham-kim-tuyen-nhu-vang.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-07',
    name: 'Vân lụa sóng nước ngọc',
    src: '/assets/backgrounds/curated/van-lua-song-nuoc-ngoc.svg',
    thumb: '/assets/backgrounds/curated/van-lua-song-nuoc-ngoc.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    id: 'curated-pattern-08',
    name: 'Kẻ caro mảnh kiểu Hàn',
    src: '/assets/backgrounds/curated/ke-caro-manh-kieu-han.svg',
    thumb: '/assets/backgrounds/curated/ke-caro-manh-kieu-han.svg',
    category: 'Nền trơn hoa văn',
    defaultMode: 'repeat',
  },
  {
    "id": "preset-bg-01",
    "name": "Nền nhung đỏ",
    "src": "/assets/backgrounds/presets/mne7lk7ns8yufmup.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mne7lk7ns8yufmup.webp"
  },
  {
    "id": "preset-bg-02",
    "name": "Nền giấy kem",
    "src": "/assets/backgrounds/presets/mldw1mdn28infjta.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mldw1mdn28infjta.webp",
    "category": "Giấy cưới"
  },
  {
    "id": "preset-bg-03",
    "name": "Nền giấy vân kem",
    "src": "/assets/backgrounds/presets/mkskz4ny8ruhppa9.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mkskz4ny8ruhppa9.webp",
    "category": "Giấy cưới"
  },
  {
    "id": "preset-bg-04",
    "name": "Nền trắng kem trơn",
    "src": "/assets/backgrounds/presets/mj63stx45kzeibis.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mj63stx45kzeibis.webp",
    "category": "Giấy cưới"
  },
  {
    "id": "preset-bg-05",
    "name": "Nền giấy trắng",
    "src": "/assets/backgrounds/presets/miwpfurobs21mzu3.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/miwpfurobs21mzu3.webp",
    "category": "Giấy cưới"
  },
  {
    "id": "preset-bg-06",
    "name": "Nền sóng đỏ",
    "src": "/assets/backgrounds/presets/mguzaa22nosse89l.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguzaa22nosse89l.webp"
  },
  {
    "id": "preset-bg-07",
    "name": "Nền mây xanh pastel",
    "src": "/assets/backgrounds/presets/mguza9yx8fw31ery.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9yx8fw31ery.webp"
  },
  {
    "id": "preset-bg-08",
    "name": "Nền xám đen trơn",
    "src": "/assets/backgrounds/presets/mguza9e5o1ohy1kp.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9e5o1ohy1kp.webp"
  },
  {
    "id": "preset-bg-09",
    "name": "Nền xanh xám",
    "src": "/assets/backgrounds/presets/mguza9dv5mnao1q3.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9dv5mnao1q3.webp"
  },
  {
    "id": "preset-bg-10",
    "name": "Nền xám đậm",
    "src": "/assets/backgrounds/presets/mguza9dxxbgqsk7o.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9dxxbgqsk7o.webp"
  },
  {
    "id": "preset-bg-11",
    "name": "Nền xanh navy",
    "src": "/assets/backgrounds/presets/mguza9dzi80xsaxw.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9dzi80xsaxw.webp"
  },
  {
    "id": "preset-bg-12",
    "name": "Nền đen tối",
    "src": "/assets/backgrounds/presets/mguza9ebm28lpdqd.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza9ebm28lpdqd.webp"
  },
  {
    "id": "preset-bg-13",
    "name": "Nền xanh đen",
    "src": "/assets/backgrounds/presets/mguza8n2z8f2w0pu.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza8n2z8f2w0pu.webp"
  },
  {
    "id": "preset-bg-14",
    "name": "Nền lá bạch đàn",
    "src": "/assets/backgrounds/presets/mguza8mki8rddo13.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza8mki8rddo13.webp"
  },
  {
    "id": "preset-bg-15",
    "name": "Nền kẻ sọc",
    "src": "/assets/backgrounds/presets/mguza7v9xkubfhib.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza7v9xkubfhib.webp"
  },
  {
    "id": "preset-bg-16",
    "name": "Nền sọc chéo gấp",
    "src": "/assets/backgrounds/presets/mguza7vc5ep3h1bb.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza7vc5ep3h1bb.webp"
  },
  {
    "id": "preset-bg-17",
    "name": "Nền núi kẻ ngang",
    "src": "/assets/backgrounds/presets/mguza7uwf436z5hv.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza7uwf436z5hv.webp"
  },
  {
    "id": "preset-bg-18",
    "name": "Nền xanh chấm vàng",
    "src": "/assets/backgrounds/presets/mguza724f5k94zkx.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza724f5k94zkx.webp"
  },
  {
    "id": "preset-bg-19",
    "name": "Nền tím hoa vàng",
    "src": "/assets/backgrounds/presets/mguza72o7t7pq1h1.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza72o7t7pq1h1.webp"
  },
  {
    "id": "preset-bg-20",
    "name": "Nền xanh nước",
    "src": "/assets/backgrounds/presets/mguza6z51zwch0wr.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza6z51zwch0wr.webp"
  },
  {
    "id": "preset-bg-21",
    "name": "Nền vàng brush",
    "src": "/assets/backgrounds/presets/mguza6yk8ayf6hll.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza6yk8ayf6hll.webp"
  },
  {
    "id": "preset-bg-22",
    "name": "Nền sọc dấu chân",
    "src": "/assets/backgrounds/presets/mguza6y9uai9rfhz.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza6y9uai9rfhz.webp"
  },
  {
    "id": "preset-bg-23",
    "name": "Nền hồng ánh nhũ",
    "src": "/assets/backgrounds/presets/mguza5z4ngejgy2n.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza5z4ngejgy2n.webp"
  },
  {
    "id": "preset-bg-24",
    "name": "Nền dải sóng ánh kim",
    "src": "/assets/backgrounds/presets/mguza5x5jwzpokib.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza5x5jwzpokib.webp"
  },
  {
    "id": "preset-bg-25",
    "name": "Nền nâu ngũ giác",
    "src": "/assets/backgrounds/presets/mguza5ykrfgul9bj.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza5ykrfgul9bj.webp"
  },
  {
    "id": "preset-bg-26",
    "name": "Nền gợn sóng vàng hồng",
    "src": "/assets/backgrounds/presets/mguza5wnno90mh4j.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza5wnno90mh4j.webp"
  },
  {
    "id": "preset-bg-27",
    "name": "Nền sọc chéo ánh kim",
    "src": "/assets/backgrounds/presets/mguza5v21bc9ynqk.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza5v21bc9ynqk.webp"
  },
  {
    "id": "preset-bg-28",
    "name": "Nền vân đá xanh",
    "src": "/assets/backgrounds/presets/mguza51ihek4zns3.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza51ihek4zns3.webp"
  },
  {
    "id": "preset-bg-29",
    "name": "Nền sóng ánh kim",
    "src": "/assets/backgrounds/presets/mguza4yt6gstebns.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza4yt6gstebns.webp"
  },
  {
    "id": "preset-bg-30",
    "name": "Nền vân đá xanh",
    "src": "/assets/backgrounds/presets/mguza519nee4c5dh.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza519nee4c5dh.webp"
  },
  {
    "id": "preset-bg-31",
    "name": "Nền vân xoáy hồng",
    "src": "/assets/backgrounds/presets/mguza4zdh6g5mvcu.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza4zdh6g5mvcu.webp"
  },
  {
    "id": "preset-bg-32",
    "name": "Nền vân đá hồng",
    "src": "/assets/backgrounds/presets/mguza4y0fr5saogm.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza4y0fr5saogm.webp"
  },
  {
    "id": "preset-bg-33",
    "name": "Nền vân sóng xanh",
    "src": "/assets/backgrounds/presets/mguza3vjwhruidnk.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza3vjwhruidnk.webp"
  },
  {
    "id": "preset-bg-34",
    "name": "Nền vân sóng xanh",
    "src": "/assets/backgrounds/presets/mguza3vn3bbvubz5.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza3vn3bbvubz5.webp"
  },
  {
    "id": "preset-bg-35",
    "name": "Nền hoa văn đỏ",
    "src": "/assets/backgrounds/presets/mguza3s9k4l0v4sl.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza3s9k4l0v4sl.webp"
  },
  {
    "id": "preset-bg-36",
    "name": "Nền hoa văn đỏ",
    "src": "/assets/backgrounds/presets/mguza3sq455agzij.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza3sq455agzij.webp"
  },
  {
    "id": "preset-bg-37",
    "name": "Nền đỏ hoa văn",
    "src": "/assets/backgrounds/presets/mguza3sbva5umz4h.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza3sbva5umz4h.webp"
  },
  {
    "id": "preset-bg-38",
    "name": "Nền vân gỗ sáng",
    "src": "/assets/backgrounds/presets/mguza2sy5x6osm6n.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza2sy5x6osm6n.webp"
  },
  {
    "id": "preset-bg-39",
    "name": "Nền vân gỗ",
    "src": "/assets/backgrounds/presets/mguza2t2i0h9a456.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza2t2i0h9a456.webp"
  },
  {
    "id": "preset-bg-40",
    "name": "Nền hoa văn ô chéo đỏ",
    "src": "/assets/backgrounds/presets/mguza2p7asah68en.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza2p7asah68en.webp"
  },
  {
    "id": "preset-bg-41",
    "name": "Nền đỏ hoa văn tròn",
    "src": "/assets/backgrounds/presets/mguza2om7nufu08x.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza2om7nufu08x.webp"
  },
  {
    "id": "preset-bg-42",
    "name": "Hoa văn nền đỏ",
    "src": "/assets/backgrounds/presets/mguza2opixgbkfpg.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza2opixgbkfpg.webp"
  },
  {
    "id": "preset-bg-43",
    "name": "Nền sọc chéo pastel",
    "src": "/assets/backgrounds/presets/mguza1swlf9n6usw.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza1swlf9n6usw.webp"
  },
  {
    "id": "preset-bg-44",
    "name": "Nền pastel trừu tượng",
    "src": "/assets/backgrounds/presets/mguza1sv1qm0tjth.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza1sv1qm0tjth.webp"
  },
  {
    "id": "preset-bg-45",
    "name": "Nền sóng pastel",
    "src": "/assets/backgrounds/presets/mguza1tlw9c9k6pf.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza1tlw9c9k6pf.webp"
  },
  {
    "id": "preset-bg-46",
    "name": "Nền khối pastel",
    "src": "/assets/backgrounds/presets/mguza1t6t0i0na09.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza1t6t0i0na09.webp"
  },
  {
    "id": "preset-bg-47",
    "name": "Nền khối trừu tượng",
    "src": "/assets/backgrounds/presets/mguza1t7ticv6mkg.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza1t7ticv6mkg.webp"
  },
  {
    "id": "preset-bg-48",
    "name": "Nền hoàng hôn pastel",
    "src": "/assets/backgrounds/presets/mguza12rj2kyoihm.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza12rj2kyoihm.webp"
  },
  {
    "id": "preset-bg-49",
    "name": "Nền núi hoàng hôn",
    "src": "/assets/backgrounds/presets/mguza12ennmgufwq.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza12ennmgufwq.webp"
  },
  {
    "id": "preset-bg-50",
    "name": "Nền núi xanh",
    "src": "/assets/backgrounds/presets/mguza13c9fhuy9aw.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza13c9fhuy9aw.webp"
  },
  {
    "id": "preset-bg-51",
    "name": "Nền kẻ chéo",
    "src": "/assets/backgrounds/presets/mguza12clws4i17g.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza12clws4i17g.webp"
  },
  {
    "id": "preset-bg-52",
    "name": "Nền trời hồng pastel",
    "src": "/assets/backgrounds/presets/mguza12m9lg31jp0.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza12m9lg31jp0.webp"
  },
  {
    "id": "preset-bg-53",
    "name": "Nền xám xước",
    "src": "/assets/backgrounds/presets/mguza03hon1sapt7.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza03hon1sapt7.webp"
  },
  {
    "id": "preset-bg-54",
    "name": "Nền bê tông xám",
    "src": "/assets/backgrounds/presets/mguza03bwvankwen.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza03bwvankwen.webp"
  },
  {
    "id": "preset-bg-55",
    "name": "Nền hoàng hôn pastel",
    "src": "/assets/backgrounds/presets/mguz9zxojrg1ut3i.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguz9zxojrg1ut3i.webp"
  },
  {
    "id": "preset-bg-56",
    "name": "Nền vân đá",
    "src": "/assets/backgrounds/presets/mguza0193rfyrxev.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguza0193rfyrxev.webp"
  },
  {
    "id": "preset-bg-57",
    "name": "Nền xám vân gỗ",
    "src": "/assets/backgrounds/presets/mguz9z7wivjw13x5.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguz9z7wivjw13x5.webp"
  },
  {
    "id": "preset-bg-58",
    "name": "Nền bê tông xám",
    "src": "/assets/backgrounds/presets/mguz9z6la7und4bt.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguz9z6la7und4bt.webp"
  },
  {
    "id": "preset-bg-59",
    "name": "Nền bê tông xám",
    "src": "/assets/backgrounds/presets/mguz9z610v4hl4cb.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguz9z610v4hl4cb.webp"
  },
  {
    "id": "preset-bg-60",
    "name": "Nền chấm tròn pastel",
    "src": "/assets/backgrounds/presets/mguz9yyj3q7dzpam.webp",
    "thumb": "/assets/backgrounds/presets/thumbs/mguz9yyj3q7dzpam.webp"
  }
];
