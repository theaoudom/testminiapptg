// Menu data. Edit this file to change products, prices or categories.
// temps: which temperatures can be chosen (omit for food). sugar: show a sugar-level picker.

export type Lang = 'en' | 'km';
export type Text = Record<Lang, string>;
export type Temp = 'hot' | 'iced';

export interface Category extends Text { id: string }

export interface Product {
  id: string;
  cat: string;
  emoji: string;
  tint: string;
  price: number;
  popular?: boolean;
  sizes?: boolean;
  temps?: Temp[];
  sugar?: boolean;
  name: Text;
  desc: Text;
}

export const CATEGORIES: Category[] = [
  { id: 'all', en: 'All', km: 'ទាំងអស់' },
  { id: 'coffee', en: 'Coffee', km: 'កាហ្វេ' },
  { id: 'tea', en: 'Tea', km: 'តែ' },
  { id: 'frappe', en: 'Frappé', km: 'ក្រឡុក' },
  { id: 'bakery', en: 'Bakery', km: 'នំ' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'khmer-iced-coffee', cat: 'coffee', emoji: '🧋', tint: '#E8D3BC', price: 1.75, popular: true,
    sizes: true, temps: ['iced'], sugar: true,
    name: { en: 'Khmer Iced Coffee', km: 'កាហ្វេទឹកដោះគោទឹកកក' },
    desc: { en: 'Dark roast with sweet condensed milk over ice.', km: 'កាហ្វេខ្លាំង លាយទឹកដោះគោខាប់ និងទឹកកក។' },
  },
  {
    id: 'latte', cat: 'coffee', emoji: '☕', tint: '#EADBC8', price: 2.5, popular: true,
    sizes: true, temps: ['hot', 'iced'], sugar: true,
    name: { en: 'Café Latte', km: 'កាហ្វេឡាតេ' },
    desc: { en: 'Double espresso, steamed milk, silky foam.', km: 'អេសប្រេសូពីរដង ទឹកដោះគោ និងពពុះទន់។' },
  },
  {
    id: 'americano', cat: 'coffee', emoji: '☕', tint: '#D9C6B0', price: 2.0,
    sizes: true, temps: ['hot', 'iced'], sugar: true,
    name: { en: 'Americano', km: 'អាមេរិកាណូ' },
    desc: { en: 'Espresso lengthened with water. Bold and clean.', km: 'អេសប្រេសូលាយទឹក រសជាតិខ្លាំង និងស្រស់។' },
  },
  {
    id: 'caramel-macchiato', cat: 'coffee', emoji: '🍮', tint: '#F1D9B5', price: 2.9,
    sizes: true, temps: ['hot', 'iced'], sugar: true,
    name: { en: 'Caramel Macchiato', km: 'ការ៉ាមែលម៉ាគីយ៉ាតូ' },
    desc: { en: 'Vanilla milk, espresso and a caramel drizzle.', km: 'ទឹកដោះគោវ៉ានីឡា អេសប្រេសូ និងការ៉ាមែល។' },
  },
  {
    id: 'matcha-latte', cat: 'tea', emoji: '🍵', tint: '#D6E8CC', price: 2.75, popular: true,
    sizes: true, temps: ['hot', 'iced'], sugar: true,
    name: { en: 'Matcha Latte', km: 'ម៉ាចាឡាតេ' },
    desc: { en: 'Ceremonial-grade matcha whisked with milk.', km: 'ម៉ាចាគុណភាពខ្ពស់ លាយទឹកដោះគោ។' },
  },
  {
    id: 'lemon-tea', cat: 'tea', emoji: '🍋', tint: '#F6EDB4', price: 1.5,
    sizes: true, temps: ['iced'], sugar: true,
    name: { en: 'Iced Lemon Tea', km: 'តែក្រូចឆ្មាទឹកកក' },
    desc: { en: 'Black tea, fresh lime, a little honey.', km: 'តែខ្មៅ ក្រូចឆ្មាស្រស់ និងទឹកឃ្មុំបន្តិច។' },
  },
  {
    id: 'passion-tea', cat: 'tea', emoji: '🍹', tint: '#F8D7C2', price: 2.25,
    sizes: true, temps: ['iced'], sugar: true,
    name: { en: 'Passion Fruit Tea', km: 'តែផាសិនហ្វ្រូត' },
    desc: { en: 'Jasmine green tea with passion fruit pulp.', km: 'តែបៃតងម្លិះ លាយផ្លែផាសិន។' },
  },
  {
    id: 'mocha-frappe', cat: 'frappe', emoji: '🍫', tint: '#DCC7B8', price: 3.25, popular: true,
    sizes: true, sugar: true,
    name: { en: 'Mocha Frappé', km: 'ម៉ូកាក្រឡុក' },
    desc: { en: 'Blended espresso, cocoa and cream.', km: 'អេសប្រេសូ កាកាវ និងក្រែមក្រឡុក។' },
  },
  {
    id: 'mango-smoothie', cat: 'frappe', emoji: '🥭', tint: '#FBE0A8', price: 2.75,
    sizes: true, sugar: true,
    name: { en: 'Mango Smoothie', km: 'ស្វាយក្រឡុក' },
    desc: { en: 'Ripe Cambodian mango blended with ice.', km: 'ស្វាយទុំខ្មែរ ក្រឡុកជាមួយទឹកកក។' },
  },
  {
    id: 'croissant', cat: 'bakery', emoji: '🥐', tint: '#F3DFC1', price: 1.8,
    name: { en: 'Butter Croissant', km: 'នំក្រូសង់ប៊ឺ' },
    desc: { en: 'Flaky, golden, baked every morning.', km: 'ស្រួយ ពណ៌មាស ដុតថ្មីរៀងរាល់ព្រឹក។' },
  },
  {
    id: 'banana-bread', cat: 'bakery', emoji: '🍌', tint: '#F2E6C4', price: 1.6,
    name: { en: 'Banana Bread', km: 'នំចេក' },
    desc: { en: 'Moist loaf with roasted cashews.', km: 'នំចេកទន់ ជាមួយគ្រាប់ស្វាយចន្ទីលីង។' },
  },
  {
    id: 'cookie', cat: 'bakery', emoji: '🍪', tint: '#E9D6C2', price: 1.2,
    name: { en: 'Chocolate Chip Cookie', km: 'នំខូគីសូកូឡា' },
    desc: { en: 'Crisp edges, soft centre.', km: 'ស្រួយគែម ទន់កណ្ដាល។' },
  },
];

export const BY_ID: Record<string, Product> = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export const SIZES = [{ id: 'R', delta: 0 }, { id: 'L', delta: 0.5 }] as const;
export const SUGARS = [0, 25, 50, 75, 100];
export const PICKUPS = [10, 20, 30];
export const STAMP_GOAL = 10;
export const KHR_RATE = 4100;
