import { BY_ID, type Lang } from './menu';
import type { Line } from './cart';

const en = {
  morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening',
  guest: 'Guest', search: 'Search drinks & bakery…',
  rewards: 'Mekong Rewards', rewardsTitle: '{n} more to a free drink',
  freeReady: '🎉 You have {n} free drink(s) waiting', stamps: '{n}/{g} stamps',
  menu: 'Menu', orders: 'Orders', profile: 'Profile',
  favs: 'Favourites', popular: 'Popular', popularNow: 'Popular right now',
  noResults: 'Nothing found', noResultsSub: 'Try another word or category.',
  size: 'Size', regular: 'Regular', large: 'Large', temp: 'Temperature', hot: 'Hot', iced: 'Iced',
  sugar: 'Sugar level', sugarN: '{n}% sugar', qty: 'Quantity',
  add: 'Add to order · {p}', viewOrder: 'View order ({n}) · {p}', place: 'Place order · {p}',
  added: '{name} added', yourOrder: 'Your order', clear: 'Clear',
  emptyCart: 'Your order is empty', emptyCartSub: 'Add something delicious from the menu.',
  browse: 'Browse menu', pickup: 'Pickup time', inMin: '{n} min',
  note: 'Note for the barista', notePh: 'e.g. less ice, oat milk…',
  subtotal: 'Subtotal', items: 'Items', earn: 'Stamps you will earn', total: 'Total',
  confirmPlace: 'Place this order for {p}?', confirmClear: 'Remove all items from your order?',
  placed: 'Order placed!', placedSub: 'We are preparing it now.',
  orderNo: 'Order', readyAt: 'Ready at', showCounter: 'Show this number at the counter.',
  backMenu: 'Back to menu', sentChat: 'Receipt sent to your Telegram chat',
  orderFailed: 'Could not place the order. Please try again.',
  noOrders: 'No orders yet', noOrdersSub: 'Your past orders will appear here.',
  reorder: 'Reorder', prep: 'Preparing', ready: 'Ready for pickup', done: 'Completed',
  totalSpent: 'Spent', freeDrinks: 'Free drinks', language: 'Language', theme: 'Theme',
  themeV: 'Follows Telegram', dark: 'Dark', light: 'Light', platform: 'Platform',
  clearData: 'Clear my data', confirmData: 'Delete your cart, orders and stamps?', cleared: 'Data cleared',
  browserMode: 'Browser preview mode', reordered: 'Added to your order',
};

export type Key = keyof typeof en;

const km: Record<Key, string> = {
  morning: 'អរុណសួស្តី', afternoon: 'ទិវាសួស្តី', evening: 'សាយ័ណ្ហសួស្តី',
  guest: 'ភ្ញៀវ', search: 'ស្វែងរកភេសជ្ជៈ និងនំ…',
  rewards: 'កាតសន្សំពិន្ទុ', rewardsTitle: 'នៅសល់ {n} ទៀត ទទួលភេសជ្ជៈឥតគិតថ្លៃ',
  freeReady: '🎉 អ្នកមានភេសជ្ជៈឥតគិតថ្លៃ {n}', stamps: '{n}/{g} ត្រា',
  menu: 'ម៉ឺនុយ', orders: 'ការកុម្ម៉ង់', profile: 'គណនី',
  favs: 'ចំណូលចិត្ត', popular: 'ពេញនិយម', popularNow: 'ពេញនិយមបំផុត',
  noResults: 'រកមិនឃើញ', noResultsSub: 'សាកល្បងពាក្យ ឬប្រភេទផ្សេង។',
  size: 'ទំហំ', regular: 'ធម្មតា', large: 'ធំ', temp: 'សីតុណ្ហភាព', hot: 'ក្តៅ', iced: 'ទឹកកក',
  sugar: 'កម្រិតស្ករ', sugarN: 'ស្ករ {n}%', qty: 'ចំនួន',
  add: 'បន្ថែម · {p}', viewOrder: 'មើលការកុម្ម៉ង់ ({n}) · {p}', place: 'បញ្ជាទិញ · {p}',
  added: 'បានបន្ថែម {name}', yourOrder: 'ការកុម្ម៉ង់របស់អ្នក', clear: 'លុបទាំងអស់',
  emptyCart: 'មិនទាន់មានមុខទំនិញ', emptyCartSub: 'សូមជ្រើសរើសពីម៉ឺនុយ។',
  browse: 'មើលម៉ឺនុយ', pickup: 'ពេលមកយក', inMin: '{n} នាទី',
  note: 'ចំណាំសម្រាប់បារីស្តា', notePh: 'ឧ. ទឹកកកតិច ស្ករតិច…',
  subtotal: 'សរុបរង', items: 'មុខ', earn: 'ត្រាដែលនឹងទទួលបាន', total: 'សរុប',
  confirmPlace: 'បញ្ជាទិញក្នុងតម្លៃ {p}?', confirmClear: 'លុបមុខទំនិញទាំងអស់?',
  placed: 'បញ្ជាទិញជោគជ័យ!', placedSub: 'យើងកំពុងរៀបចំឥឡូវនេះ។',
  orderNo: 'លេខ', readyAt: 'រួចនៅម៉ោង', showCounter: 'បង្ហាញលេខនេះនៅបញ្ជរ។',
  backMenu: 'ត្រឡប់ទៅម៉ឺនុយ', sentChat: 'បានផ្ញើវិក្កយបត្រទៅឆាត Telegram',
  orderFailed: 'មិនអាចបញ្ជាទិញបាន។ សូមព្យាយាមម្តងទៀត។',
  noOrders: 'មិនទាន់មានការកុម្ម៉ង់', noOrdersSub: 'ការកុម្ម៉ង់របស់អ្នកនឹងបង្ហាញនៅទីនេះ។',
  reorder: 'កុម្ម៉ង់ម្តងទៀត', prep: 'កំពុងរៀបចំ', ready: 'រួចរាល់ មកយកបាន', done: 'បានបញ្ចប់',
  totalSpent: 'ចំណាយ', freeDrinks: 'ឥតគិតថ្លៃ', language: 'ភាសា', theme: 'ពណ៌',
  themeV: 'តាម Telegram', dark: 'ងងឹត', light: 'ភ្លឺ', platform: 'ប្រព័ន្ធ',
  clearData: 'លុបទិន្នន័យ', confirmData: 'លុបកន្ត្រក ការកុម្ម៉ង់ និងត្រា?', cleared: 'បានលុប',
  browserMode: 'កំពុងមើលក្នុង Browser', reordered: 'បានបន្ថែមទៅការកុម្ម៉ង់',
};

export const I18N: Record<Lang, Record<Key, string>> = { en, km };

export type T = (k: Key, vars?: Record<string, string | number>) => string;

export function translator(lang: Lang): T {
  return (k, vars) => {
    let s = I18N[lang][k] ?? I18N.en[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, String(b));
    return s;
  };
}

/** "Large · Iced · 50% sugar" */
export function optsText(l: Line, t: T): string {
  const p = BY_ID[l.id];
  const parts: string[] = [];
  if (l.size) parts.push(t(l.size === 'L' ? 'large' : 'regular'));
  if (l.temp && p?.temps && p.temps.length > 1) parts.push(t(l.temp));
  if (l.sugar != null) parts.push(t('sugarN', { n: l.sugar }));
  return parts.join(' · ');
}
