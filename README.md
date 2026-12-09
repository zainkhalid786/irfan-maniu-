# Irfan Pakistani Restaurant (مطعم عرفان باكستاني)

Bilingual (English / Arabic RTL), animated website for **Irfan Pakistani Restaurant** in Riffa East, Bahrain. Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion (`motion`), GSAP + ScrollTrigger, and Lenis smooth scrolling.

---

## Project Structure

- `src/data/menu.ts` — Single source of truth for all menu categories, dishes, English/Arabic names, descriptions, spice levels, tags, and BHD prices.
- `src/data/site.ts` — Restaurant phone numbers, WhatsApp number, Riffa East address, Plus Code, hours, services, offers, Google reviews, and photo paths.
- `src/utils/formatters.ts` — BHD currency formatting (`BHD 1.800` / `1.800 د.ب`) and WhatsApp pre-filled message builders.
- `public/images/` — Local restaurant and food photography.

---

## How to Edit the Menu & Prices

Open `src/data/menu.ts`. Each dish follows the `MenuItem` TypeScript interface:

```ts
{
  id: 'chicken-karahi',
  category: 'chicken',
  nameEn: 'Chicken Karahi',
  nameAr: 'دجاج كراهي',
  price: 1.8, // Set to null to display "Ask us" / "اسألنا"
  descEn: 'Spicy, thick tomato gravy with ginger, garlic and green chilli.',
  descAr: 'صلصة طماطم كثيفة وحارة مع الزنجبيل والثوم والفلفل الأخضر.',
  image: null, // Or '/images/chicken-karahi.webp'
  tags: ['signature', 'karahi'],
  spicy: 2,
  veg: false,
  serves: '1-2',
  isSignature: true,
}
```

- **To update a price**: Change the `price` number (in BHD). Prices render with 3 decimal places automatically.
- **To mark an item as "Ask us"**: Set `price: null`.
- **To add a new item**: Append a new object to `MENU_ITEMS` with a unique `id` and matching `category`.

---

## How to Edit Contact Info, Hours & Offers

Open `src/data/site.ts` and edit `SITE_DATA`:
- `whatsappNumber`: International format without `+` (e.g., `'97333891776'`).
- `phonePrimary`, `phoneDisplay`, `phoneSecondary`, `landline`: Displayed in the navbar and footer.
- `addressEn` / `addressAr` / `googleMapsUrl` / `googleMapsEmbedUrl` / `googleReviewsUrl`.
- `offers`: Edit or reorder the rotating promo banners shown in the Offers Slider.

---

## How to Swap or Add Dish Photos

1. Save WebP or JPG images into `public/images/` using clear kebab-case filenames (e.g., `public/images/chicken-karahi.webp`).
2. In `src/data/menu.ts`, set `image: '/images/chicken-karahi.webp'` on the matching dish.
3. Dishes with `image: null` render a clean maroon plate icon placeholder in the list and custom top-down dish bowls on the interactive tables.

---

## Printed Menu PDF vs. Section 7 Price Differences

All prices on the website strictly match **Section 7**. For reference, the printed menu PDF (`download_6f06a6e1.pdf`) lists older/different prices on several items:

| Item | Printed PDF Price (BHD) | Website Price (Section 7, BHD) |
| --- | --- | --- |
| Plain Paratha | 0.100 | 0.200 |
| Egg / Mooli / Gobi Paratha | 0.500 / 0.400 / 0.400 | 0.700 |
| Chana Masala | 0.800 | 1.000 |
| Omelette / Burji / Tomato Eggs | 0.500 / 0.800 / 0.800 | 0.600 / 1.000 / 1.000 |
| French Toast / Pancakes | 0.600 | 1.000 |
| Chicken Karahi / 1 Kg | 1.500 (Full kg 4.500) | 1.800 (1 Kg 5.000) |
| Chicken Handi / White Handi | 2.000 / 2.200 | 2.500 / 2.600 |
| Chicken Haleem / Nargisi Kofta | 1.500 / 1.500 | 1.800 / 1.800 |
| Mutton Karahi | 2.000 | 2.200 |
| Chicken Biryani / Beef Biryani / Pulao | 1.200 / 1.500 / 1.500 | 1.800 / 1.800 / 1.800 |
| Chapli Kabab | 1.500 | 1.800 |
| Butter / Garlic / Roghni / Aloo Naan | 0.300 / 0.300 / 0.300 / 0.400 | 0.500 |
| Chicken Naan / Qeema Naan | 0.600 / 0.800 | 1.000 |
| Sweet / Mango / Rose / Strawberry Lassi | 0.500 / 1.000 / 0.800 / 1.000 | 1.200 / 1.500 / 1.500 / 1.500 |

---

## Deployment (Vercel / Netlify)

```bash
npm install
npm run build
```

Push this repository to GitHub and connect it to **Vercel** or **Netlify**:
- **Build command**: `npm run build`
- **Output directory**: `dist`
