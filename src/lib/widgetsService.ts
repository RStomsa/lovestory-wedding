import fs from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';

export type WidgetCategory = 'event_info' | 'guest_interaction' | 'media';

export interface WidgetStylePreset {
  id: string;
  name: string;
  desc: string;
  previewBadge?: string;
  defaultConfig?: Record<string, any>;
}

export interface SystemWidgetDefinition {
  id: string;
  type: string;
  name: string;
  category: WidgetCategory;
  categoryLabel: string;
  description: string;
  iconType: string;
  defaultWidth: number;
  defaultHeight: number;
  status: 'ACTIVE' | 'DISABLED';
  order: number;
  availableStyles: WidgetStylePreset[];
  defaultConfig: Record<string, any>;
  usageCount: number; // Thực tế từ Database Sites
  updatedAt?: string;
}

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const WIDGET_SETTINGS_FILE = path.join(DATA_DIR, 'widgetSettings.json');
const WIDGET_SETTINGS_DB_KEY = 'system_widget_settings';

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return fallback;
}

async function readCustomWidgetSettings(): Promise<Record<string, Partial<SystemWidgetDefinition>>> {
  const localFallback = readJsonFile<Record<string, Partial<SystemWidgetDefinition>>>(WIDGET_SETTINGS_FILE, {});
  try {
    const dbRecord = await prisma.systemSetting.findUnique({
      where: { key: WIDGET_SETTINGS_DB_KEY },
    });
    if (dbRecord?.value) {
      const parsed = JSON.parse(dbRecord.value);
      if (parsed && typeof parsed === 'object') {
        return { ...localFallback, ...parsed };
      }
    }
  } catch (err) {
    console.warn('Read widget settings from DB fallback to JSON:', err);
  }
  return localFallback;
}

async function writeCustomWidgetSettings(data: Record<string, Partial<SystemWidgetDefinition>>): Promise<void> {
  await prisma.systemSetting.upsert({
    where: { key: WIDGET_SETTINGS_DB_KEY },
    update: { value: JSON.stringify(data) },
    create: { key: WIDGET_SETTINGS_DB_KEY, value: JSON.stringify(data) },
  });
}

// 14 TIỆN ÍCH TIÊU CHUẨN CỦA HỆ THỐNG LOVESTORY STUDIO
export const SYSTEM_WIDGETS_CATALOG: Omit<SystemWidgetDefinition, 'usageCount'>[] = [
  {
    id: 'calendar',
    type: 'calendar',
    name: 'Lịch Ngày Cưới',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Hiển thị lịch tháng với ngày cưới nổi bật, kèm nút đánh dấu lịch và đếm ngày',
    iconType: 'calendar',
    defaultWidth: 420,
    defaultHeight: 330,
    status: 'ACTIVE',
    order: 1,
    availableStyles: [
      {
        id: 'heart-handdrawn',
        name: 'Khoanh Trái Tim Viết Tay',
        desc: 'Hot trend Pinterest/Hàn Quốc: nét trái tim vẽ tay khoanh tròn ngày cưới',
        defaultConfig: {
          style: 'heart-handdrawn',
          backgroundColor: '#FAF7F2',
          textColor: '#1C1917',
          accentColor: '#9F1239',
          markerColor: '#9F1239',
          markerShape: 'heart-sketch',
          borderWidth: 0,
          borderRadius: 20,
          fontFamily: 'Cormorant Garamond',
          typoFont: 'Corinthia',
          scriptHeader: "We're Getting Married",
          ornament: 'none',
          backdropBlur: false,
          shadowStyle: 'none',
        },
      },
      {
        id: 'swiss-minimal',
        name: 'Tối Giản Thụy Sĩ (Bliss)',
        desc: 'Trend 2026: số ngày cỡ đại xếp bất đối xứng cùng lưới lịch hairline',
        defaultConfig: {
          style: 'swiss-minimal',
          backgroundColor: '#FFFFFF',
          textColor: '#111827',
          accentColor: '#18181B',
          markerColor: '#18181B',
          markerShape: 'badge',
          headerFormat: 'numeric',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 8,
          fontFamily: 'Montserrat',
          typoFont: 'Corinthia',
          scriptHeader: 'Save Our Date',
          ornament: 'none',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'ticket-pass',
        name: 'Vé Cưới Boarding Pass',
        desc: 'Trend thiệp vé VIP xé góc kèm mã số kỷ niệm & dải lịch mini',
        defaultConfig: {
          style: 'ticket-pass',
          backgroundColor: '#FFFBF5',
          textColor: '#292524',
          accentColor: '#9E5B42',
          markerColor: '#9E5B42',
          markerShape: 'badge',
          borderWidth: 1,
          borderColor: '#E7DDD0',
          borderRadius: 16,
          fontFamily: 'Playfair Display',
          typoFont: 'Great Vibes',
          scriptHeader: 'Admit Two',
          ornament: 'none',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'polaroid-torn',
        name: 'Bưu Ảnh Washi Tape',
        desc: 'Băng dính washi nghệ thuật, khoanh bút mực & chữ thư pháp mềm mại',
        defaultConfig: {
          style: 'polaroid-torn',
          backgroundColor: '#FFFFFF',
          textColor: '#1C1917',
          accentColor: '#14532D',
          markerColor: '#14532D',
          markerShape: 'circle-ink',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 12,
          fontFamily: 'Cormorant Garamond',
          typoFont: 'Pinyon Script',
          scriptHeader: 'Save the Date',
          ornament: 'none',
          backdropBlur: false,
          shadowStyle: 'elevated',
        },
      },
      {
        id: 'arch-mirror',
        name: 'Gương Vòm Hoàng Gia',
        desc: 'Khung vòm gương Old Money bao trọn tiêu đề & ngày trọng đại',
        defaultConfig: {
          style: 'arch-mirror',
          backgroundColor: '#F9F7F3',
          textColor: '#1F2937',
          accentColor: '#881337',
          markerColor: '#881337',
          markerShape: 'ring',
          borderWidth: 1,
          borderColor: '#E7E0D6',
          borderRadius: 24,
          fontFamily: 'Playfair Display',
          typoFont: 'Great Vibes',
          scriptHeader: 'Our Eternal Day',
          ornament: 'arch_gold',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'floating-pill',
        name: 'Kính Lỏng Digital UI',
        desc: 'Hot trend Dribbble 2026 kèm nút Lưu ngày vào Google/Apple Calendar',
        defaultConfig: {
          style: 'floating-pill',
          backgroundColor: 'rgba(255,255,255,0.72)',
          textColor: '#111827',
          accentColor: '#BE185D',
          markerColor: '#BE185D',
          markerShape: 'heart-fill',
          showAddCalendarBtn: true,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.9)',
          borderRadius: 24,
          fontFamily: 'Be Vietnam Pro',
          typoFont: 'Corinthia',
          scriptHeader: 'Forever Begins',
          ornament: 'none',
          backdropBlur: true,
          shadowStyle: 'elevated',
        },
      },
      {
        id: 'editorial-poster',
        name: 'Tạp Chí Vogue Poster',
        desc: 'Số ngày khổng lồ bên trái kết hợp thư pháp Save the Date & lịch mini',
        defaultConfig: {
          style: 'editorial-poster',
          backgroundColor: '#FFFFFF',
          textColor: '#111827',
          accentColor: '#9F1239',
          markerColor: '#9F1239',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 8,
          fontFamily: 'Cormorant Garamond',
          scriptHeader: 'Save the Date',
          ornament: 'editorial_crest',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'botanical-arch',
        name: 'Vòm Hoa Lá Botanical',
        desc: 'Cành hoa góc thiệp tinh tế kết hợp chữ viết tay nghệ thuật & khung vòm',
        defaultConfig: {
          style: 'botanical-arch',
          backgroundColor: '#F9F7F3',
          textColor: '#1C1917',
          accentColor: '#14532D',
          markerColor: '#14532D',
          borderWidth: 1,
          borderColor: '#E7E2D8',
          borderRadius: 24,
          fontFamily: 'Playfair Display',
          scriptHeader: 'Ngày Chung Đôi',
          ornament: 'floral_corners',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'frosted-glass',
        name: 'Pha Lê Kính Mờ',
        desc: 'Kính mờ Glassmorphism nổi khối, hiệu ứng ánh sương 2026',
        defaultConfig: {
          style: 'frosted-glass',
          backgroundColor: 'rgba(255,255,255,0.68)',
          textColor: '#111827',
          accentColor: '#BE185D',
          markerColor: '#BE185D',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.85)',
          borderRadius: 24,
          fontFamily: 'Be Vietnam Pro',
          scriptHeader: 'Our Wedding Day',
          ornament: 'sakura_drift',
          backdropBlur: true,
          shadowStyle: 'elevated',
        },
      },
      {
        id: 'mini-strip',
        name: 'Thanh Ngang Tuần Lễ',
        desc: 'Tuần lễ đám cưới mini 7 ngày tối giản kiểu Hàn Quốc',
        defaultConfig: {
          style: 'mini-strip',
          backgroundColor: 'transparent',
          textColor: '#292524',
          accentColor: '#9F1239',
          markerColor: '#9F1239',
          borderWidth: 0,
          borderRadius: 16,
          fontFamily: 'Montserrat',
          ornament: 'botanical_branch',
          backdropBlur: false,
          shadowStyle: 'none',
        },
      },
      {
        id: 'card-pin',
        name: 'Bưu Thiếp Đóng Dấu',
        desc: 'Thiệp bưu thiếp cổ điển với tem Save The Date nghiêng nghệ thuật',
        defaultConfig: {
          style: 'card-pin',
          backgroundColor: '#FAF6EE',
          textColor: '#3E2F2B',
          accentColor: '#9E5B42',
          markerColor: '#9E5B42',
          borderWidth: 1,
          borderColor: '#D6C7B2',
          borderRadius: 12,
          fontFamily: 'Playfair Display',
          ornament: 'arch_gold',
          backdropBlur: false,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'classic-grid',
        name: 'Lưới Tháng Cổ Điển',
        desc: 'Lưới 31 ngày truyền thống với vòng tròn đánh dấu ngày cưới thanh lịch',
        defaultConfig: {
          style: 'classic-grid',
          backgroundColor: 'transparent',
          textColor: '#1C1917',
          accentColor: '#9F1239',
          markerColor: '#9F1239',
          borderWidth: 0,
          borderRadius: 16,
          fontFamily: 'Playfair Display',
          ornament: 'none',
          backdropBlur: false,
          shadowStyle: 'none',
        },
      },
    ],
    defaultConfig: {
      style: 'classic-grid',
      selectedDay: 28,
      selectedMonth: 12,
      selectedYear: 2026,
      markerColor: '#e11d48',
      monthTitle: 'THÁNG 12 / 2026',
      subtitle: 'SAVE THE DATE',
    },
  },
  {
    id: 'countdown',
    type: 'countdown',
    name: 'Đếm Ngược Ngày Cưới',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Đồng hồ đếm ngược từng ngày, giờ, phút, giây đến thời khắc trao nhau lời thề',
    iconType: 'countdown',
    defaultWidth: 420,
    defaultHeight: 120,
    status: 'ACTIVE',
    order: 2,
    availableStyles: [
      { id: 'boxes', name: 'Hộp Số Hiện Đại', desc: 'Khối hộp số bo góc nổi bật' },
      { id: 'editorial-split', name: 'Tạp Chí Chia Cột Vogue', desc: 'Số lớn sắc nét phân tách đường kẻ mảnh chuẩn 2026' },
      { id: 'glass', name: 'Pha Lê Kính Mờ', desc: 'Hiệu ứng kính mờ ánh kim hiện đại' },
      { id: 'circles', name: 'Vòng Tròn Đồng Hồ', desc: 'Hình tròn hiển thị thời gian' },
      { id: 'flip-card', name: 'Thẻ Lật Cổ Điển', desc: 'Hiệu ứng đồng hồ lật vintage' },
      { id: 'minimal', name: 'Tối Giản Tinh Tế', desc: 'Dãy số thanh mảnh không viền hộp' },
      { id: 'romantic', name: 'Trái Tim Lãng Mạn', desc: 'Hộp số nhịp đập trái tim tình yêu' },
    ],
    defaultConfig: {
      style: 'boxes',
      quote: 'Cùng đếm ngược đến khoảnh khắc trọng đại của chúng mình',
      targetDate: '2026-12-28T18:00',
      accentColor: '#d97706',
    },
  },
  {
    id: 'map',
    type: 'map',
    name: 'Bản Đồ & Chỉ Đường',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Bản đồ vị trí tổ chức tiệc cưới, tích hợp Google Maps 1-chạm mở điều hướng GPS',
    iconType: 'map',
    defaultWidth: 420,
    defaultHeight: 250,
    status: 'ACTIVE',
    order: 3,
    availableStyles: [
      { id: 'interactive-card', name: 'Thẻ Tương Tác Kèm Nút', desc: 'Hiển thị bản đồ kèm nút chỉ đường Google Maps & Hotline' },
      { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Bố cục tối giản sang trọng chuẩn Paperless Post' },
      { id: 'dark-luxury-map', name: 'Thẻ Sảnh Tiệc Sang Trọng', desc: 'Huy hiệu sảnh tiệc kèm nút chỉ đường GPS nổi bật' },
      { id: 'split-venue', name: 'Chia Đôi Giờ & Địa Điểm', desc: 'Cột trái giờ đón khách, cột phải địa chỉ & link bản đồ' },
      { id: 'minimal-pin', name: 'Ghim Vị Trí Tối Giản', desc: 'Tên địa điểm và nút mở ứng dụng bản đồ trên điện thoại' },
      { id: 'directions-card', name: 'Chỉ Đường Chi Tiết', desc: 'Thẻ thông tin dẫn đường sang trọng kèm ảnh địa điểm' },
    ],
    defaultConfig: {
      venueName: 'Trung Tâm Tiệc Cưới Trống Đồng Palace',
      address: 'Số 489 Hoàng Quốc Việt, Cổ Nhuế 1, Bắc Từ Liêm, Hà Nội',
      googleMapsUrl: 'https://maps.google.com',
      hotline: '0988 888 888',
    },
  },
  {
    id: 'story_timeline',
    type: 'story_timeline',
    name: 'Dòng Thời Gian Tình Yêu',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Kể lại hành trình tình yêu ngọt ngào qua các mốc thời gian đặc biệt của cặp đôi',
    iconType: 'timeline',
    defaultWidth: 420,
    defaultHeight: 340,
    status: 'ACTIVE',
    order: 4,
    availableStyles: [
      {
        id: 'vertical-dots',
        name: 'Trục Dọc Điểm Chấm',
        desc: 'Đường line dọc thanh thoát với các điểm mốc tình yêu',
        defaultConfig: {
          style: 'vertical-dots',
          accentColor: '#9F1239',
          ornament: 'none',
          shadowStyle: 'none',
        },
      },
      {
        id: 'milestone-cards',
        name: 'Thẻ Cột Mốc Xen Kẽ',
        desc: 'Các thẻ mốc thời gian bố trí zigzag trái phải quanh trục tim',
        defaultConfig: {
          style: 'milestone-cards',
          backgroundColor: '#F9F7F3',
          accentColor: '#14532D',
          borderRadius: 20,
          ornament: 'floral_corners',
          scriptHeader: 'Our Love Story',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'editorial-chronicle',
        name: 'Biên Niên Sử Tạp Chí',
        desc: 'Bố cục tạp chí Vogue năm lớn bên trái kết hợp mô tả thanh lịch',
        defaultConfig: {
          style: 'editorial-chronicle',
          backgroundColor: '#FFFFFF',
          accentColor: '#18181B',
          textColor: '#111827',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 8,
          fontFamily: 'Cormorant Garamond',
          ornament: 'editorial_crest',
          scriptHeader: 'The Chronicle',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'floral-ribbon',
        name: 'Nhánh Hoa Kỷ Niệm',
        desc: 'Thẻ bo tròn hiện đại kết hợp kính mờ & badge năm nổi bật',
        defaultConfig: {
          style: 'floral-ribbon',
          backgroundColor: 'rgba(255,255,255,0.68)',
          accentColor: '#BE185D',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.85)',
          borderRadius: 22,
          ornament: 'sakura_drift',
          scriptHeader: 'Our Eternal Love',
          backdropBlur: true,
          shadowStyle: 'elevated',
        },
      },
      {
        id: 'polaroid-story',
        name: 'Thẻ Cột Mốc 3 Cột',
        desc: 'Chia 3 thẻ kỷ niệm nằm ngang hiện đại chuẩn tạp chí ảnh',
        defaultConfig: {
          style: 'polaroid-story',
          backgroundColor: '#FFFBF5',
          accentColor: '#9E5B42',
          borderRadius: 16,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'minimal-chapters',
        name: 'Chương Tình Yêu (01.02.03)',
        desc: 'Đánh số chương 01, 02, 03 tối giản kiểu sách ảnh nghệ thuật',
        defaultConfig: {
          style: 'minimal-chapters',
          backgroundColor: '#FFFFFF',
          accentColor: '#18181B',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 10,
          shadowStyle: 'soft',
        },
      },
    ],
    defaultConfig: {
      title: 'Hành Trình Yêu Thương',
      milestones: [
        { year: '2022', title: 'Lần Đầu Gặp Gỡ', desc: 'Một buổi chiều thu Hà Nội tại quán cà phê quen' },
        { year: '2024', title: 'Lời Cầu Hôn', desc: 'Dưới bầu trời hoàng hôn rực rỡ ở Đà Lạt' },
        { year: '2026', title: 'Ngày Về Chung Một Nhà', desc: 'Khởi đầu cho một chương mới đong đầy yêu thương' },
      ],
    },
  },
  {
    id: 'dresscode',
    type: 'dresscode',
    name: 'Bảng Màu Trang Phục (Dresscode)',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Gợi ý bảng màu trang phục để khách mời có những bức hình đồng điệu tuyệt đẹp',
    iconType: 'dresscode',
    defaultWidth: 420,
    defaultHeight: 180,
    status: 'ACTIVE',
    order: 5,
    availableStyles: [
      {
        id: 'color-swatches',
        name: 'Bảng Mẫu Tròn Màu',
        desc: 'Các chấm tròn màu sắc kèm tên gọi gợi ý',
        defaultConfig: { style: 'color-swatches', ornament: 'none' },
      },
      {
        id: 'palette-cards',
        name: 'Thẻ Pantone Thời Trang',
        desc: 'Thẻ bảng màu thời trang cao cấp kèm nhãn tên màu',
        defaultConfig: {
          style: 'palette-cards',
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 12,
          fontFamily: 'Cormorant Garamond',
          ornament: 'editorial_crest',
          scriptHeader: 'Attire Guide',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'editorial-strip',
        name: 'Dải Màu Tạp Chí',
        desc: 'Dải thanh màu tối giản kiểu Lookbook 2026',
        defaultConfig: {
          style: 'editorial-strip',
          backgroundColor: '#F9F7F3',
          borderRadius: 20,
          ornament: 'botanical_branch',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'lookbook-arch',
        name: 'Vòm Lookbook Thời Trang',
        desc: '4 khung vòm màu sắc tinh tế chuẩn phong cách Hàn Quốc',
        defaultConfig: {
          style: 'lookbook-arch',
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          shadowStyle: 'soft',
        },
      },
      {
        id: 'fabric-tags',
        name: 'Thẻ Nhãn Vải (Color Tags)',
        desc: 'Các nhãn màu bo tròn thanh lịch kèm tên chất liệu/tông màu',
        defaultConfig: {
          style: 'fabric-tags',
          backgroundColor: 'rgba(255,255,255,0.7)',
          backdropBlur: true,
          borderRadius: 20,
        },
      },
      {
        id: 'minimal-dots',
        name: 'Chấm Màu Tối Giản',
        desc: 'Siêu gọn nhẹ không khung, tập trung các chấm màu trang phục',
        defaultConfig: { style: 'minimal-dots', backgroundColor: 'transparent' },
      },
    ],
    defaultConfig: {
      title: 'Gợi Ý Trang Phục (Dress Code)',
      note: 'Quý khách vui lòng chọn trang phục theo tông màu để ngày vui thêm phần đồng điệu',
      colors: ['#FFFFFF', '#FDF2E9', '#E8D5C4', '#A89F91', '#D4AF37'],
    },
  },
  {
    id: 'family_info',
    type: 'family_info',
    name: 'Thông Tin Hai Bên Gia Đình',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Hôn phối trang trọng kính báo, danh tính thân phụ thân mẫu nhà trai và nhà gái',
    iconType: 'family',
    defaultWidth: 420,
    defaultHeight: 220,
    status: 'ACTIVE',
    order: 6,
    availableStyles: [
      {
        id: 'editorial-vogue',
        name: 'Tạp Chí Vogue & Dấu Nối',
        desc: 'Hai họ đối xứng không khung hộp với dấu & thư pháp cỡ đại ở giữa',
        defaultConfig: {
          style: 'editorial-vogue',
          backgroundColor: '#FFFFFF',
          accentColor: '#18181B',
          borderWidth: 1,
          borderColor: '#E5E7EB',
          borderRadius: 10,
          fontFamily: 'Cormorant Garamond',
          scriptHeader: 'Two Families Become One',
          ornament: 'none',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'quiet-luxury',
        name: 'Quiet Luxury Song Ngữ',
        desc: 'Hai khung đường viền mảnh thanh lịch cùng nhãn song ngữ Việt - Anh',
        defaultConfig: {
          style: 'quiet-luxury',
          backgroundColor: '#F9F7F3',
          accentColor: '#14532D',
          borderWidth: 1,
          borderColor: '#E5E2DC',
          borderRadius: 20,
          fontFamily: 'Playfair Display',
          scriptHeader: 'Ngày Chung Đôi',
          ornament: 'floral_corners',
          shadowStyle: 'soft',
        },
      },
      {
        id: 'royal-arch',
        name: 'Khung Vòm Song Hỷ',
        desc: 'Hai vòm cong mềm mại đồng bộ màu nhấn chủ đạo của thiệp',
        defaultConfig: {
          style: 'royal-arch',
          backgroundColor: 'rgba(255,255,255,0.72)',
          accentColor: '#9F1239',
          borderRadius: 24,
          backdropBlur: true,
          ornament: 'arch_gold',
          shadowStyle: 'elevated',
        },
      },
      {
        id: 'envelope-seal',
        name: 'Thư Mời Dấu Sáp Hỷ',
        desc: 'Biểu tượng dấu sáp Song Hỷ ở đỉnh, đường kẻ ngang tinh tế',
        defaultConfig: {
          style: 'envelope-seal',
          backgroundColor: '#FFFBF5',
          accentColor: '#881337',
          borderWidth: 1,
          borderColor: '#EADFD0',
          borderRadius: 16,
          fontFamily: 'Cormorant Garamond',
          ornament: 'editorial_crest',
          shadowStyle: 'soft',
        },
      },
      { id: 'two-column-card', name: 'Hai Cột Trang Trọng', desc: 'Nhà trai bên trái, Nhà gái bên phải cân xứng chuẩn lễ nghi' },
      { id: 'minimal-divider', name: 'Đường Kẻ Tối Giản', desc: 'Không đóng khung, chỉ đường hairline chia đôi tinh gọn' },
      { id: 'stacked-flow', name: 'Xếp Tầng Đứng Hiện Đại', desc: 'Nhà Trai phía trên - Nhà Gái phía dưới nối tim' },
    ],
    defaultConfig: {
      style: 'two-column-card',
      header: 'HÔN PHỐI TRÂN TRỌNG KÍNH BÁO',
      subheader: 'Gia Đình Hai Bên',
      invitationNote: 'Kính mời quý quan viên hai họ và bạn bè thân hữu tới dự',
      groomFather: 'Ông: Nguyễn Văn An',
      groomMother: 'Bà: Trần Thị Mai',
      groomTitle: 'Trưởng Nam',
      groomName: 'Minh Trí',
      brideFather: 'Ông: Lê Hoàng Long',
      brideMother: 'Bà: Phạm Thu Cúc',
      brideTitle: 'Út Nữ',
      brideName: 'Ngọc Anh',
      accentColor: '#be185d',
    },
  },
  {
    id: 'reminder',
    type: 'reminder',
    name: 'Lời Nhắc Lịch (Add to Calendar)',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Nút bấm 1-chạm lưu tự động sự kiện cưới vào Google Calendar, Apple Calendar, Outlook',
    iconType: 'reminder',
    defaultWidth: 420,
    defaultHeight: 70,
    status: 'ACTIVE',
    order: 7,
    availableStyles: [
      { id: 'pill-button', name: 'Nút Bo Tròn Nổi Bật', desc: 'Nút icon chuông kèm chữ Thêm vào lịch' },
      { id: 'editorial-date-bar', name: 'Thanh Tạp Chí Vogue', desc: 'Thanh đường kẻ mảnh kèm nhãn + LƯU LỊCH' },
      { id: 'floating-glass', name: 'Nút Nổi Đậm Sắc Màu', desc: 'Nút bo tròn nổi bật đồng bộ màu nhấn chủ đạo' },
      { id: 'minimal-outline', name: 'Viền Mảnh Tối Giản', desc: 'Nút trong suốt viền mảnh nhẹ nhàng' },
    ],
    defaultConfig: {
      buttonText: 'Thêm Lịch Nhắc Sự Kiện Cưới',
      accentColor: '#e11d48',
    },
  },
  {
    id: 'call',
    type: 'call',
    name: 'Nút Gọi Hotline Đón Tiếp',
    category: 'event_info',
    categoryLabel: 'Thông tin sự kiện',
    description: 'Nút gọi điện thoại trực tiếp cho chú rể, cô dâu hoặc phụ trách đón tiếp khách',
    iconType: 'call',
    defaultWidth: 420,
    defaultHeight: 70,
    status: 'ACTIVE',
    order: 8,
    availableStyles: [
      { id: 'hotline-bar', name: 'Thanh Pill Đôi', desc: 'Hai nút tròn đồng bộ màu nhấn của thiệp' },
      { id: 'editorial-concierge', name: 'Thẻ Concierge Tạp Chí', desc: 'Thanh nhãn HOTLINE kèm nút Nhà Trai / Nhà Gái' },
      { id: 'glass-buttons', name: 'Nút Kính Mờ Hiện Đại', desc: 'Hai nút kính mờ bo góc dịu mắt' },
      { id: 'minimal-line', name: 'Gạch Chân Tối Giản', desc: 'Đường gạch dưới thanh mảnh tinh tế' },
    ],
    defaultConfig: {
      label: 'Liên Hệ Đón Tiếp: 0988 888 888',
      phone: '0988888888',
    },
  },
  {
    id: 'rsvp',
    type: 'rsvp',
    name: 'Form Xác Nhận Tham Dự (RSVP)',
    category: 'guest_interaction',
    categoryLabel: 'Tương tác khách mời',
    description: 'Thu thập thông tin khách tham dự tiệc, số người đi cùng, yêu cầu ăn uống và xe đưa đón',
    iconType: 'rsvp',
    defaultWidth: 420,
    defaultHeight: 340,
    status: 'ACTIVE',
    order: 9,
    availableStyles: [
      { id: 'elegant-form', name: 'Form Sang Trọng Bo Góc', desc: 'Thiết kế form tinh tế kèm nút xác nhận nổi bật' },
      { id: 'compact-modal', name: 'Thanh Nút Bật Nhanh', desc: 'Thanh nút xác nhận mini kèm số lượng người tham dự' },
      { id: 'classic-card', name: 'Thẻ Cổ Điển Viền Vàng', desc: 'Phong cách thiệp cưới hoàng gia Châu Âu viền vàng' },
      { id: 'glass-morphism', name: 'Kính Mờ Hiện Đại', desc: 'Mặt kính xuyên thấu ánh sáng hiện đại tinh tế' },
    ],
    defaultConfig: {
      title: 'Xác Nhận Tham Dự (RSVP)',
      subtitle: 'Sự hiện diện của quý khách là niềm vinh hạnh lớn của gia đình chúng tôi',
      enablePartySize: true,
      enableDietary: true,
    },
  },
  {
    id: 'wishes',
    type: 'wishes',
    name: 'Sổ Lưu Bút & Lời Chúc',
    category: 'guest_interaction',
    categoryLabel: 'Tương tác khách mời',
    description: 'Nơi khách mời để lại những lời chúc phúc ấm áp và xem lời chúc của bạn bè người thân',
    iconType: 'wishes',
    defaultWidth: 420,
    defaultHeight: 340,
    status: 'ACTIVE',
    order: 10,
    availableStyles: [
      { id: 'bubble-wall', name: 'Tường Lời Chúc Bong Bóng', desc: 'Hiển thị các lời chúc dạng bong bóng tin nhắn mềm mại' },
      { id: 'glass-card', name: 'Pha Lê Kính Mờ', desc: 'Hiệu ứng kính mờ ánh kim sang trọng hiện đại' },
      { id: 'vintage-scroll', name: 'Thiệp Giấy Thư Tay', desc: 'Giấy Kraft cổ điển hoài niệm kèm con dấu sáp đỏ' },
      { id: 'minimal-list', name: 'Danh Sách Tinh Gọn', desc: 'Giao diện phẳng tối giản hiện đại với đường phân cách' },
    ],
    defaultConfig: {
      title: 'Sổ Lưu Bút Mừng Cưới',
      placeholder: 'Gửi lời chúc phúc tốt đẹp nhất đến cô dâu & chú rể...',
    },
  },
  {
    id: 'giftbox',
    type: 'giftbox',
    name: 'Hộp Mừng Cưới & QR VietQR',
    category: 'guest_interaction',
    categoryLabel: 'Tương tác khách mời',
    description: 'Hộp mừng cưới trực tuyến tích hợp mã QR ngân hàng VietQR chuyển khoản nhanh chóng',
    iconType: 'giftbox',
    defaultWidth: 420,
    defaultHeight: 280,
    status: 'ACTIVE',
    order: 11,
    availableStyles: [
      { id: 'qr-card', name: 'Thẻ Mã QR VietQR', desc: 'Thẻ hiển thị QR code chuyển khoản mừng cưới 1-chạm' },
      { id: 'dual-qr', name: '2 Mã QR Nhà Trai & Gái', desc: 'Tách biệt tài khoản mừng cưới bên Nhà Trai và Nhà Gái' },
      { id: 'red-envelope', name: 'Bao Lì Xì May Mắn', desc: 'Phong bao đỏ chữ Hỷ truyền thống may mắn' },
      { id: 'bank-card', name: 'Thẻ Ngân Hàng Sang Trọng', desc: 'Phong cách thẻ kim loại VIP mạ vàng' },
    ],
    defaultConfig: {
      title: 'Hộp Mừng Cưới Chúc Phúc',
      bankName: 'MB Bank',
      accountNumber: '9999888866',
      accountName: 'NGUYEN MINH TRI',
    },
  },
  {
    id: 'guest_name',
    type: 'guest_name',
    name: 'Tên Khách Mời Tự Động (?to=)',
    category: 'guest_interaction',
    categoryLabel: 'Tương tác khách mời',
    description: 'Tự động hiển thị tên khách mời đích danh khi mở thiệp từ link cá nhân hóa (?to=Tên+Khách)',
    iconType: 'guest_name',
    defaultWidth: 420,
    defaultHeight: 100,
    status: 'ACTIVE',
    order: 12,
    availableStyles: [
      { id: 'gold-badge', name: 'Huy Hiệu Mạ Vàng', desc: 'Khung mạ vàng trang trọng hiển thị Thân gửi: [Tên khách]' },
      { id: 'calligraphy', name: 'Thư Pháp Bay Bổng', desc: 'Chữ viết tay nghệ thuật bay bổng mềm mại' },
      { id: 'ticket-seal', name: 'Vé Mời Vintage Đóng Dấu', desc: 'Vé mời cổ điển có tem niêm phong và mã số khách' },
      { id: 'editorial-name', name: 'Nhãn Tên Tạp Chí', desc: 'Đường kẻ ngang Vogue trang trọng 2 bên' },
      { id: 'ribbon-banner', name: 'Dải Ruy Băng Danh Thiếp', desc: 'Nhãn chữ nổi bật phía trên tên khách mời' },
      { id: 'glass-name', name: 'Thẻ Kính Mờ VIP', desc: 'Khung kính mờ bo góc hiện đại' },
    ],
    defaultConfig: {
      prefix: 'Thân gửi:',
      defaultName: 'Quý Khách & Người Thương',
    },
  },
  {
    id: 'music_player',
    type: 'music_player',
    name: 'Đĩa Than Phát Nhạc (Vinyl Player)',
    category: 'media',
    categoryLabel: 'Âm thanh & Video',
    description: 'Trình phát nhạc phong cách đĩa than cổ điển, xoay 360 độ khi phát nhạc kèm sóng âm thanh',
    iconType: 'music_player',
    defaultWidth: 420,
    defaultHeight: 240,
    status: 'ACTIVE',
    order: 13,
    availableStyles: [
      { id: 'vinyl-retro', name: 'Đĩa Than Retro Xoay 360', desc: 'Đĩa than vinyl có cần gạt và chuyển động xoay sống động' },
      { id: 'cassette', name: 'Băng Cassette Vintage', desc: 'Băng từ cổ điển cuộn băng quay liên tục vintage' },
      { id: 'compact-bar', name: 'Thanh Mini Nổi Tối Giản', desc: 'Thanh sóng âm thanh waveform thanh mảnh' },
      { id: 'glass-pill-player', name: 'Thanh Kính Mờ Playing', desc: 'Thanh pill kính mờ hiện đại kèm nút nhạc' },
      { id: 'editorial-track', name: 'Thẻ Tạp Chí Minimalist', desc: 'Thẻ nhạc tối giản phong cách Apple Music Editorial' },
    ],
    defaultConfig: {
      autoPlay: false,
      trackTitle: 'Until I Found You - Stephen Sanchez',
    },
  },
  {
    id: 'video',
    type: 'video',
    name: 'Video Kỷ Niệm Cưới (Youtube / Clip)',
    category: 'media',
    categoryLabel: 'Âm thanh & Video',
    description: 'Khung phát video Youtube đám cưới, video pre-wedding hoặc clip kỷ niệm tình yêu',
    iconType: 'video',
    defaultWidth: 420,
    defaultHeight: 280,
    status: 'ACTIVE',
    order: 14,
    availableStyles: [
      { id: 'cinema-frame', name: 'Rạp Phim Màn Ảnh Rộng', desc: 'Khung tối điện ảnh 16:9 sang trọng' },
      { id: 'editorial-arch', name: 'Vòm Nghệ Thuật Hàn Quốc', desc: 'Khung vòm bo cong thanh lịch' },
      { id: 'polaroid-film', name: 'Thước Phim Polaroid', desc: 'Viền giấy kem kèm chú thích phim' },
      { id: 'glass-player', name: 'Pha Lê Kính Mờ', desc: 'Thẻ kính mờ hiện đại tinh tế' },
      { id: 'minimal-clean', name: 'Tối Giản Không Viền', desc: 'Video tràn viền gọn đẹp' },
    ],
    defaultConfig: {
      videoUrl: '',
      videoTitle: 'Our Wedding Film',
      videoSubtitle: 'Khoảnh khắc hạnh phúc của chúng mình',
      style: 'cinema-frame',
      aspectRatio: '16:9',
      loop: true,
    },
  },
];

export async function getAllSystemWidgets(): Promise<SystemWidgetDefinition[]> {
  const customSettings = await readCustomWidgetSettings();

  // Thống kê thật từ Database (Zero-mock policy)
  const widgetUsageCounts: Record<string, number> = {};
  try {
    const allSites = await prisma.site.findMany({
      select: { draftData: true },
    });

    for (const site of allSites) {
      if (!site.draftData) continue;
      try {
        const parsed = JSON.parse(site.draftData);
        const elements = parsed.elements || [];
        for (const el of elements) {
          if (el.type === 'widget' && el.widgetType) {
            widgetUsageCounts[el.widgetType] = (widgetUsageCounts[el.widgetType] || 0) + 1;
          }
        }
      } catch {
        // Ignored
      }
    }
  } catch (err) {
    console.warn('Error querying site widgets usage from DB:', err);
  }

  const baseWidgets = SYSTEM_WIDGETS_CATALOG.map((base) => {
    const override = customSettings[base.id] || {};
    // Kết hợp thông minh: Giữ trọn bộ kiểu dáng gốc của hệ thống và bổ sung/ghi đè các kiểu dáng tuỳ biến
    const baseStyleMap = new Map((base.availableStyles || []).map((s) => [s.id, s]));
    if (override.availableStyles && Array.isArray(override.availableStyles)) {
      for (const s of override.availableStyles) {
        baseStyleMap.set(s.id, { ...(baseStyleMap.get(s.id) || {}), ...s });
      }
    }
    const mergedStyles = Array.from(baseStyleMap.values());

    return {
      ...base,
      ...override,
      availableStyles: mergedStyles,
      usageCount: widgetUsageCounts[base.type] || 0,
      defaultConfig: {
        ...base.defaultConfig,
        ...(override.defaultConfig || {}),
      },
    };
  });

  // Nạp thêm các tiện ích tuỳ chỉnh do Quản trị viên tự thêm mới
  const baseIds = new Set(SYSTEM_WIDGETS_CATALOG.map((b) => b.id));
  const customList: SystemWidgetDefinition[] = [];
  for (const [id, def] of Object.entries(customSettings)) {
    if (!baseIds.has(id) && (def as any).name) {
      customList.push({
        id,
        type: (def as any).type || id,
        name: def.name || 'Tiện ích tuỳ chỉnh',
        category: def.category || 'event_info',
        categoryLabel: def.categoryLabel || 'Thông tin sự kiện',
        description: def.description || '',
        iconType: def.iconType || 'calendar',
        defaultWidth: def.defaultWidth || 420,
        defaultHeight: def.defaultHeight || 250,
        status: def.status || 'ACTIVE',
        order: def.order || 99,
        availableStyles: def.availableStyles || [
          { id: 'standard', name: 'Tiêu Chuẩn', desc: 'Kiểu hiển thị mặc định' },
        ],
        defaultConfig: def.defaultConfig || {},
        usageCount: widgetUsageCounts[(def as any).type || id] || 0,
        updatedAt: def.updatedAt,
      });
    }
  }

  return [...baseWidgets, ...customList];
}

export async function updateSystemWidget(
  widgetId: string,
  updates: Partial<SystemWidgetDefinition>
): Promise<SystemWidgetDefinition | null> {
  const customSettings = await readCustomWidgetSettings();
  customSettings[widgetId] = {
    ...(customSettings[widgetId] || {}),
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await writeCustomWidgetSettings(customSettings);

  const all = await getAllSystemWidgets();
  return all.find((w) => w.id === widgetId) || null;
}

export async function addOrUpdateWidgetStyle(
  widgetId: string,
  style: WidgetStylePreset
): Promise<SystemWidgetDefinition | null> {
  const all = await getAllSystemWidgets();
  const target = all.find((w) => w.id === widgetId);
  if (!target) return null;

  const currentStyles = [...(target.availableStyles || [])];
  const existingIdx = currentStyles.findIndex((s) => s.id === style.id);

  if (existingIdx >= 0) {
    currentStyles[existingIdx] = { ...currentStyles[existingIdx], ...style };
  } else {
    currentStyles.push(style);
  }

  return updateSystemWidget(widgetId, { availableStyles: currentStyles });
}

export async function deleteWidgetStyle(
  widgetId: string,
  styleId: string
): Promise<SystemWidgetDefinition | null> {
  const all = await getAllSystemWidgets();
  const target = all.find((w) => w.id === widgetId);
  if (!target) return null;

  const filteredStyles = (target.availableStyles || []).filter((s) => s.id !== styleId);
  if (filteredStyles.length === 0) {
    throw new Error('Không thể xóa kiểu hiển thị duy nhất còn lại của tiện ích');
  }

  return updateSystemWidget(widgetId, { availableStyles: filteredStyles });
}

export async function createCustomWidget(
  widgetData: Partial<SystemWidgetDefinition>
): Promise<SystemWidgetDefinition> {
  const customSettings = await readCustomWidgetSettings();
  const id = widgetData.id || `custom_${Date.now()}`;

  const newWidget: SystemWidgetDefinition = {
    id,
    type: widgetData.type || id,
    name: widgetData.name || 'Tiện ích mới',
    category: widgetData.category || 'event_info',
    categoryLabel: widgetData.categoryLabel || 'Thông tin sự kiện',
    description: widgetData.description || '',
    iconType: widgetData.iconType || 'calendar',
    defaultWidth: widgetData.defaultWidth || 420,
    defaultHeight: widgetData.defaultHeight || 250,
    status: widgetData.status || 'ACTIVE',
    order: widgetData.order || 99,
    availableStyles: widgetData.availableStyles || [
      { id: 'standard', name: 'Tiêu Chuẩn', desc: 'Kiểu hiển thị mặc định' },
    ],
    defaultConfig: widgetData.defaultConfig || {},
    usageCount: 0,
    updatedAt: new Date().toISOString(),
  };

  customSettings[id] = newWidget;
  await writeCustomWidgetSettings(customSettings);
  return newWidget;
}
