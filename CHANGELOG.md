# CHANGELOG — mjbosco.com (folder Tester)

Catatan setiap perubahan, urut dari yang terbaru. Tiap entri: apa yang diubah, kenapa, file apa, commit/deploy mana, dan cara balikinnya.

Info dasar:
- Source asli web live = folder ini (`/Users/mac2337/Tester`), bukan repo GitHub. GitHub (`mjbosco420/vintagestuff`, `origin/main`) berhenti di commit `9609195` (13 Jun 2026) dan ketinggalan jauh dari folder ini.
- Deploy lewat Vercel CLI (`vercel` = preview, `vercel --prod` = production), project `mjbosco420s-projects/vintagestuff`. Domain: mjbosco.com.
- Data produk dari Sanity (project `j7s2sxwm`, dataset `production`). Domain baru yang mau baca data harus ditambah di Sanity → API → CORS origins.

---

## 2026-10-15 — Hapus secret JWT hardcoded di api/_auth.js — BELUM DEPLOY, BELUM PUSH

- Branch: `fix/remove-jwt-fallback` (dari `main`), lalu di-fast-forward ke `main`
- Status: ada di kode lokal; production masih jalan versi lama (aman karena env ada, lihat bawah)

**Ditemukan** waktu cek rahasia sebelum push ke GitHub: `api/_auth.js` punya `process.env.SANITY_SECRET_API_TOKEN || '<string cadangan hardcoded, sengaja disensor di sini>'` (kunci tanda tangan JWT cadangan). Repo GitHub `mjbosco420/vintagestuff` itu PUBLIC.

**Yang diubah** — `api/_auth.js`: fallback hardcoded dihapus. Kunci dibaca dari env saat dipanggil, nilainya persis sama seperti sebelumnya (tanpa `trim`, jadi sesi login yang sudah ada tetap valid). Kalau env kosong: `generateToken` throw (login/signup balas 500 lewat try/catch yang sudah ada), `verifyToken`/`checkAuth` menolak (401). Gagal tertutup.

**Dites lokal:** (1) env ada: token baru == token lama (termasuk env dgn spasi di ujung), token lama lolos di kode baru, token palsu yang ditandatangani string cadangan lama ditolak; (2) env kosong: generateToken throw, verifyToken null, checkAuth 401; (3) string nggak ada lagi di tree (`git grep`).

**Env Vercel (dicek):** `SANITY_SECRET_API_TOKEN` ada di Production dan Development, **tidak ada di Preview** → preview lama/baru memakai fallback; setelah deploy kode ini, login di preview akan error (disengaja, preview nggak dipakai buat login) dan nggak ada lagi kunci tebakan.

**Penting soal riwayat git:** string itu masih ada di commit lama `e717006` (14 Sep, "feat: add MJBOSCO SEO meta tags...") yang ikut ke-push kalau `main` di-push utuh. Menghapus di commit terbaru TIDAK menghapusnya dari riwayat. Setelah kode ini ter-deploy string itu nggak berlaku sebagai kunci di sistem mana pun (production nggak pernah memakainya karena env ada), jadi risikonya sangat kecil, tapi tetap publik di riwayat. Opsi: push utuh, atau push 1 commit squash.

**Cara balikin:** `git revert` commit ini; production belum disentuh.

**Push ke GitHub (16 Okt 2026):** diputuskan push sebagai **1 commit squash** di atas `origin/main` (`9609195`) supaya string fallback nggak ada di riwayat GitHub. Isi pohon file commit itu = `main` lokal (dicek `git diff` kosong); riwayat lengkap (±25 commit) TETAP di `main` lokal dan semua branch `feat/*`. Branch lokal `gh-main` = yang nunjuk ke `origin/main`. **Cara push berikutnya:** `git checkout gh-main && git merge --squash main && git commit && git push origin gh-main:main` (jangan push `main` lokal langsung: riwayatnya beda dan memuat string lama).

---

## STATUS TERKINI & BACKLOG (diupdate 2026-10-15)

**Yang live di mjbosco.com** (production = deploy `vintagestuff-69oop56pr`, kode di branch `feat/permanent-slugs` @ `90f7dd3`):
1. Optimasi gambar (homepage ±8,1 MB → ±2,4 MB)
2. URL per produk `/product/<slug>`
3. Meta server-side per produk (title, deskripsi, foto share 1200x630, harga, JSON-LD) → preview WhatsApp/Telegram/Google
4. Sitemap dinamis (37 URL)
5. Cart drawer HP (satu area scroll)
6. Halaman 404 branded + favicon persegi
7. Slug produk permanen (registry beku, URL nggak berubah kalau judul diedit)

**Rantai branch** (linear, tiap branch dari yang sebelumnya): `main` → `perf/optimize-images` → `feat/product-urls` → `feat/product-meta` → `feat/dynamic-sitemap` → `fix/cart-drawer-mobile` → `feat/branded-404-favicon` → `feat/permanent-slugs`. **`main` sudah di-fast-forward ke `feat/permanent-slugs` (15 Okt) = isi production.** Branch lain tetap ada sebagai riwayat. GitHub `origin/main`: lihat entri "Push ke GitHub" di bagian atas (squash 1 commit, 16 Okt 2026). `.env*` & `.vercel` di-.gitignore (aman). Satu zip kecil (95 KB) ke-track.

**Backlog (urut kepentingan)**
1. ~~Slug berubah kalau judul produk diedit di Sanity~~ → dikerjakan di `feat/permanent-slugs` (preview, belum production): slug dibekukan di `src/data/slugRegistry.js`; setelah nambah produk baru jalanin `npm run sync-slugs` sebelum deploy.
2. ~~Merge ke `main`~~ selesai (fast-forward). **Tinggal push ke GitHub** (backup di luar laptop) — nunggu keputusan Mj; hanya nambah commit di atas `origin/main`, nggak timpa riwayat.
3. **Pantau Search Console**: Peta Situs harus naik dari 1 → ±37 "ditemukan"; kirim ulang `sitemap.xml` sudah dicoba; cek menu Halaman tiap beberapa hari. Opsional: Inspeksi URL → Minta pengindeksan buat produk andalan.
4. **Teks produk di Sanity** (edit lewat Sanity, bukan kode): typo "he visual centerpiece" (Beatles), sisa "It's Your Vintage/" di spesifikasi Snoop, judul Lennon berakhir titik + kutip nggak ketutup, deskripsi card ngulang judul.
5. **Aksesibilitas HP**: 1 tombol tanpa label, ±6 target sentuh <36 px.
6. **Perf lanjutan**: `Me_transparent.png` masih 1,78 MB (bisa jadi WebP ±150 KB); `bg.jpg` 622 KB (bisa WebP).
7. **Housekeeping kode**: warning `@sanity/image-url` (pakai `createImageUrlBuilder`), 3 error lint lama di `App.jsx` (spasi aneh, setState di effect, `serverOrder` nggak kepakai).
8. **Batas Vercel Hobby**: fungsi API 12/12, slot habis. Fungsi baru = gabung dulu atau upgrade.
9. **Sanity CORS**: wildcard preview sudah ada; `localhost` tidak diizinkan (dev lokal nggak bisa ambil produk).
10. Cache: halaman produk `s-maxage=300`, sitemap `3600`. Produk baru/disembunyiin butuh sampai 5 menit / 1 jam muncul di sisi crawler.

---

## 2026-10-15 — Slug produk permanen — LIVE di production

- Branch: `feat/permanent-slugs` (dari `feat/branded-404-favicon`)
- Commit: `90f7dd3`
- Preview tes: `vintagestuff-9td5pbim5-mjbosco420s-projects.vercel.app` (sitemap = production, 36 produk 200)
- Deploy production: `vintagestuff-69oop56pr-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy: sitemap production sebelum vs sesudah deploy **identik** (37 URL); semua 36 URL produk → 200; `/`, `/sitemap.xml`, `/robots.txt`, `/google778f...html`, `/favicon.ico` 200; `/nope` & `/product/ngawur` 404; `/api/login` 405; meta produk (title + canonical) benar; popup produk kebuka di browser

**Kenapa:** slug dulu dihitung dari judul produk tiap kali. Edit judul di Sanity → URL berubah → link yang sudah dishare dan halaman yang sudah di-index Google jadi 404 (backlog #1).

**Cara kerja:** tiap produk punya slug "beku" di `src/data/slugRegistry.js` (`{idSanity: slug}`). Produk yang ada di registry selalu pakai slug itu, berapa kali pun judulnya diedit. Produk yang belum ada di registry dapat slug dari judulnya (judul kembar atau bentrok dengan slug beku → ditambah 4 huruf akhir id). Tanpa perubahan apa pun di Sanity.

**Yang diubah**
| File | Perubahan |
|---|---|
| `src/data/slugRegistry.js` (baru) | 36 slug beku = 36 URL yang sudah live (dibandingkan dgn `sitemap.xml` production: identik) |
| `src/utils/slug.js` | `buildSlugMap(products, registry)`: pakai slug beku dulu, sisanya dari judul; dipakai app, `api/product-page.js`, `api/sitemap.js` (satu sumber) |
| `scripts/sync-slugs.mjs` (baru) + `package.json` | `npm run sync-slugs` = bekukan slug produk baru (tambah saja, nggak pernah ubah yang lama); `-- --check` = cuma lapor (exit 1 kalau ada yang belum). Produk hidden sengaja nggak dimasukkan (judulnya jangan masuk bundle publik) |

**CARA KERJA:** produk baru di Sanity langsung jalan tanpa langkah apa pun (data live dari Sanity, slug dari judul). Slug "beku"-nya cuma melindungi kalau judul produk diedit SETELAH link-nya dishare/di-index. Karena semua deploy lewat Claude: **sebelum tiap deploy production, jalanin `npm run sync-slugs` (`-- --check` buat cek) lalu commit `src/data/slugRegistry.js`** — Mj nggak perlu ngapa-ngapain. Efek kalau terlewat: produk baru belum beku; kalau judulnya diedit sebelum sync berikutnya, URL-nya berubah.

**Dites lokal:** registry = URL live (36/36 identik); judul diedit total → slug tetap; produk baru bentrok nama dgn slug beku → dapat suffix & slug beku nggak dicuri; judul kembar → suffix id; produk subset; tanpa registry = perilaku lama; `sync-slugs --check` → 0 baru; build lolos; handler produk + sitemap jalan dgn data Sanity asli.

**Catatan:** mengubah URL produk sengaja = edit entri di registry (URL lama akan 404 — tambahkan redirect kalau perlu).

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-lijv2i934...`, slug dihitung dari judul).

---

## 2026-10-15 — Halaman 404 branded + favicon — LIVE di production

- Branch: `feat/branded-404-favicon` (dari `fix/cart-drawer-mobile`)
- Commit: `5f50919`
- Preview tes: `vintagestuff-nwxtnxu46-mjbosco420s-projects.vercel.app` (`/nope` → 404 + halaman branded, favicon 200)
- Deploy production: `vintagestuff-lijv2i934-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy: `/nope`, `/abc/def`, `/product/ngawur` → 404; halaman 404 benar (judul + tombol BACK TO SHOP); `/favicon.ico` (image/vnd.microsoft.icon), `favicon-32/192.png`, `apple-touch-icon.png` → 200; homepage punya 4 link ikon baru; `/`, `/sitemap.xml`, `/robots.txt`, `/google778f...html`, `/api/*` normal; semua 36 URL produk di sitemap → 200

**Kenapa:** link ngawur (`mjbosco.com/abc`) menampilkan teks polos Vercel; `favicon.ico` 404; favicon lama = logo lebar (bukan kotak) jadi jelek di tab/Google.

**Yang diubah**
| File | Perubahan |
|---|---|
| `public/404.html` (baru) | Halaman 404 bertema MJBOSCO (hitam, logo, "PAGE NOT FOUND.", tombol "BACK TO SHOP" ke `/`), `noindex`, CSS inline. Vercel menyajikannya dengan status 404 untuk path yang nggak ada |
| `public/favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` (baru) | Logo oval merah diletakkan di kotak `#0a0a0a`, margin 7% (dibuat dari `mjbosco_vtg_logo.png` dgn Pillow). ICO berisi 16/32/48 px; apple-touch 180 px |
| `index.html` | `<link rel="icon">` PNG logo lebar diganti 4 link: ico 48, png 32, png 192, apple-touch 180 |

**Dites lokal:** build lolos (`dist/` berisi semua file); 404.html di HP 375x812: nggak overflow, logo ke-load, tombol ke `/`.

**Catatan:** favicon di tab/Google bisa butuh beberapa hari buat berubah karena cache browser & Google. `/product/<slug>` ngawur tetap dilayani fungsi (404 + app shell), bukan 404.html. `public/favicon.svg` lama (tidak dipakai di index.html) dibiarkan.

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-1uw3hdab0...`, cart HP baru, 404 lama + tanpa favicon.ico).

---

## 2026-10-15 — Cart drawer di HP — LIVE di production

- Branch: `fix/cart-drawer-mobile` (dari `feat/dynamic-sitemap`)
- Commit: `a1263df`
- Preview tes: `vintagestuff-5mrtogo3v-mjbosco420s-projects.vercel.app` (dicek di Vercel, ukuran HP, produk asli)
- Deploy production: `vintagestuff-1uw3hdab0-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy (mjbosco.com, 375x812): drawer jadi satu area scroll, header sticky, form (nama/alamat/catatan) dan tombol Checkout + WhatsApp kelihatan tanpa scroll; item tes dihapus lagi; `/`, `/sitemap.xml`, `/robots.txt`, `/google778f...html`, `/product/<slug>`, `/api/*` normal

**Kenapa:** di HP, panel tombol bawah (Checkout / WhatsApp / PayPal / Login) makan `55vh` dan area barang + form cuma dapat sisanya (form "Buyer name" kepotong, harus scroll di area sempit).

**Yang diubah** — `src/components/CartDrawer.jsx`, 5 class Tailwind saja, logika/order/PayPal tidak disentuh:
| Elemen | Sebelum | Sesudah |
|---|---|---|
| `<aside>` | `flex flex-col` tanpa scroll | + `overflow-y-auto md:overflow-hidden` |
| Header | statis | `sticky top-0 z-10 bg-[#080808] md:static` (tetap kelihatan saat scroll) |
| Daftar barang + form | `flex-1 overflow-y-auto` | `md:flex-1 md:overflow-y-auto` |
| Footer tombol | `shrink-0 overflow-y-auto max-h-[55vh]` | `md:max-h-[55vh] md:shrink-0 md:overflow-y-auto` |
| Keranjang kosong | `h-full` | + `min-h-[40vh]` |

**Efek:** di HP (<768px) seluruh drawer jadi satu area scroll: barang → form (nama, alamat, catatan) → tombol checkout → PayPal. Layar 375x812: barang + seluruh form + Checkout + WhatsApp kelihatan tanpa scroll. Desktop (≥768px) sama persis seperti sebelumnya.

**Dites:** build lolos; lint = baseline (tanpa masalah baru); di browser dengan data produk tiruan (salinan build di luar project): HP 375x812 (isi + scroll ke PayPal/Login, header tetap) dan desktop 1280x800 (layout lama utuh). Belum dites: klik checkout/PayPal sungguhan (sengaja tidak).

**Catatan:** di laptop dengan layar pendek (±800px tinggi) drawer desktop tetap relatif sempit untuk daftar barang (perilaku lama, tidak diubah).

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-kh1c6z2bx...`, sitemap dinamis, cart lama).

---

## 2026-10-15 — Sitemap dinamis — LIVE di production

- Branch: `feat/dynamic-sitemap` (dari `feat/product-meta`)
- Commit: `b5bb5a8`
- Preview tes: `vintagestuff-l3e1kty8o-mjbosco420s-projects.vercel.app` (dites Mj)
- Deploy production: `vintagestuff-kh1c6z2bx-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy: `/sitemap.xml` 200 `application/xml`, XML valid, 37 URL unik (1 homepage + 36 produk); semua 36 URL produk di sitemap balas 200; `/`, `/robots.txt`, `/google778f...html`, `/api/*` normal; `robots.txt` tetap nunjuk `https://mjbosco.com/sitemap.xml`

**Kenapa:** `sitemap.xml` lama cuma isi homepage (Search Console: "halaman ditemukan 1"). Sekarang berisi semua produk dan ikut otomatis kalau produk ditambah/disembunyiin di Sanity (tahap 4 rencana SEO).

**Yang diubah**
| File | Perubahan |
|---|---|
| `api/sitemap.js` (baru) | Ambil produk yang nggak disembunyiin dari Sanity, bikin XML: homepage (`daily`, 1.0) + `/product/<slug>` per produk (`weekly`, 0.8, `lastmod` dari `_updatedAt`). Slug dari `src/utils/slug.js` (sama persis dgn app & `api/product-page.js`). Cache CDN 1 jam. Sanity error → 503 (Google coba lagi, bukan sitemap kosong) |
| `vercel.json` | Rewrite `/sitemap.xml` → `/api/sitemap` |
| `public/sitemap.xml` | DIHAPUS (file statis mengalahkan rewrite). Isi lama: cuma homepage |

**Dites lokal (data Sanity asli):** 37 URL (36 produk + homepage), semua unik, 2 produk hidden tidak ikut.

**Catatan:** fungsi API sekarang 12/12 (batas Hobby) — slot habis. Setelah live: di Search Console → Peta Situs, `sitemap.xml` sudah terdaftar, Google baca ulang sendiri (bisa klik/kirim ulang biar cepat).

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-ehapltdfc...`, sitemap statis cuma homepage).

---

## 2026-10-15 — Meta per produk untuk Google & WhatsApp — LIVE di production

- Branch: `feat/product-meta` (dari `feat/product-urls`)
- Commit: `cb8d512` + `50b0f28` (fix app shell)
- Preview tes: `vintagestuff-2n6zdts1l-mjbosco420s-projects.vercel.app` (dites Mj, OK)
- Deploy production: `vintagestuff-ehapltdfc-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy: dua produk → 200, title/OG image 1200x630/JSON-LD (harga, InStock) benar; user-agent WhatsApp, Googlebot, TelegramBot dapat meta yang sama; slug ngawur → 404 + app; di browser popup produk tetap kebuka; `/`, `/sitemap.xml`, `/robots.txt`, `/google778f...html`, `/api/*` normal
- Catatan cache: WhatsApp/Telegram/IG nyimpen preview link lama; link yang pernah dishare bisa tetap nampilin tampilan lama. Tes pakai produk lain atau tambah `?v=1`

**Kenapa:** HTML awal web kosong, jadi Google dan preview WhatsApp/IG nggak bisa baca nama, foto, harga produk (tahap 3 rencana SEO).

**Yang diubah**
| File | Perubahan |
|---|---|
| `vercel.json` | `/product/:slug` sekarang diarahkan ke fungsi `/api/product-page?slug=:slug` (sebelumnya langsung ke `index.html`); `functions.includeFiles: dist/index.html` buat `api/product-page.js` |
| `api/product-page.js` (baru) | Ambil produk (yang nggak disembunyiin) dari Sanity, cocokin slug (logika sama dgn `src/utils/slug.js`), baca `dist/index.html` yang dibundel bareng fungsi (`includeFiles`; fallback fetch dari deploy yang sama), cek benar-benar app shell (ada `<div id="root">` + `/assets/index-`), suntik meta ke `<head>`, kirim balik. Slug nggak ada → 404 + app biasa. Sanity error → app biasa (200, no-store). Cache CDN 5 menit |
| `api/_productMeta.js` (baru) | Fungsi murni: `<title>`, description (≤155 char dari deskripsi produk), canonical `https://mjbosco.com/product/<slug>`, `og:*`/`twitter:*`, `product:price:*`, JSON-LD `Product` (nama, foto, harga USD, stok InStock/OutOfStock) |

**Detail:** foto share (`og:image`) = foto pertama produk, 1200x630 dipad latar gelap `#0a0a0a` (produk utuh, nggak ke-crop). Harga = harga Sanity / 16000 (sama kayak di web). App React tetap jalan seperti biasa di browser.

**Dites lokal:** unit test injeksi (escape kutip/`<`, tanpa tag dobel, OutOfStock) + handler jalan dgn data Sanity asli (Anthrax, Mambo, slug ngawur → 404).

**Bug ketemu di tes preview:** versi pertama ngambil `index.html` lewat fetch ke deploy sendiri; di preview yang diproteksi login Vercel hasilnya halaman login (meta nyuntik ke halaman salah). Diganti baca file langsung + validasi app shell. Dicek ulang di preview `vintagestuff-2n6zdts1l-...`: app shell asli (4,3 KB), 0 penanda login, slug ngawur → 404 + app biasa.

**Catatan:** jumlah fungsi API sekarang 11 (batas Vercel Hobby 12) — sisa 1 slot; sitemap dinamis butuh 1 fungsi lagi.

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-8e9pu4maq...`, URL produk tanpa meta server).

**Backlog tersisa:** sitemap dinamis (fungsi ke-12, slot Hobby terakhir), cart drawer HP, 404 halaman branded + favicon.ico, teks produk di Sanity.

---

## 2026-10-15 — URL per produk (/product/<slug>) — LIVE di production

- Branch: `feat/product-urls` (dari `perf/optimize-images`)
- Commit: `116bfcf`
- Preview tes: `vintagestuff-mjh9zdkka-mjbosco420s-projects.vercel.app` (dites Mj, OK)
- Deploy production: `vintagestuff-8e9pu4maq-mjbosco420s-projects.vercel.app` → aliased ke mjbosco.com
- Dicek setelah deploy: klik produk → URL `/product/<slug>` + judul tab ikut; link langsung buka produknya; Back balik ke `/`; `/google778f...html`, `/sitemap.xml`, `/robots.txt`, `/api/*` tetap normal; path asal tetap 404

**Kenapa:** produk dibuka lewat popup tanpa URL sendiri, jadi nggak bisa dishare dan Google cuma kenal homepage (tahap 1-2 dari rencana SEO produk).

**Yang diubah**
| File | Perubahan |
|---|---|
| `src/utils/slug.js` (baru) | `slugify` (huruf kecil, tanpa aksen, `&` jadi `and`, maks ±80 karakter di batas kata), `buildSlugMap` (judul kembar dapat ujung id biar unik & stabil), `slugFromPath` |
| `src/App.jsx` | Klik produk → URL jadi `/product/<slug>` (history API, tanpa router). Buka link langsung / reload / tombol back-forward ikut buka produknya. Slug nggak dikenal → balik ke `/`. Tutup popup, klik logo, ganti kategori → URL balik `/`. `document.title` ikut nama produk |
| `vercel.json` (baru) | Rewrite `/product/:slug` → `/index.html` supaya nggak 404. File lain (`/google778f...html`, `/api/*`, aset, sitemap, robots) tetap dilayani apa adanya |

**Belum:** HTML per produk untuk Google (meta/OG/JSON-LD server-side) dan sitemap dinamis — itu tahap berikutnya. Sekarang URL-nya sudah bisa dishare, tapi preview WhatsApp/Google masih baca meta homepage.

**Catatan tes:** preview butuh domain-nya ditambah di Sanity CORS (disarankan wildcard `https://*-mjbosco420s-projects.vercel.app`), kalau nggak daftar produk kosong.

**Cara balikin:** Vercel → Deployments → Promote deploy production sebelumnya (`vintagestuff-rfnhysidi...`, versi optimasi gambar) → live balik tanpa URL produk.

**Pengaturan di luar kode (Mj):** Sanity CORS origin ditambah `https://*-mjbosco420s-projects.vercel.app` (wildcard preview project ini, tanpa credentials).

---

## 2026-10-15 — Optimasi gambar (perf)

- Branch: `perf/optimize-images`
- Commit: `623e61c` (di atas `a5c46cf`)
- Deploy production: `dpl_Cy1BjmqNuS9rFQePjMJSZPKdMmRw` (`vintagestuff-rfnhysidi-mjbosco420s-projects.vercel.app`) → aliased ke mjbosco.com
- Deploy preview (tes): `dpl_A5GXWEkE2W2GxdL3XoP63h6t8jKY`

**Kenapa:** audit mjbosco.com nemu halaman pertama ngunduh ±8,1 MB (gambar mentah gede, tanpa lazy-load), berat di HP.

**Yang diubah**
| File | Perubahan |
|---|---|
| `public/bg.jpg` | 5,8 MB (3992 px) → 622 KB (2000 px, kualitas 65). Dipakai hero dengan opacity 30%, jadi tidak keliatan bedanya |
| `public/mjbosco_vtg_logo.png` | 305 KB → 94 KB (512 px). Dipakai favicon |
| `public/Me_transparent.png` | 2,3 MB → 1,78 MB (1200 px). Foto About |
| `src/services/products.js` | Foto Sanity diminta resize: card 800 px (`image`), detail/modal 1600 px (`images`), `.auto('format').quality(80)`. Contoh: 1,19 MB → 51 KB (card) / 178 KB (detail) |
| `src/components/Hero.jsx` | `fetchPriority="high"` + `decoding="async"` di gambar hero |
| `src/components/ProductCard.jsx` | `loading="lazy"` + `decoding="async"` |
| `src/components/PromoBanner.jsx` | `loading="lazy"` |
| `src/components/AboutSection.jsx` | `loading="lazy"` |

**Hasil (dicek di mjbosco.com setelah deploy):** muatan homepage ±8,1 MB → ±2,4 MB; 9 produk + 11 gambar muncul, 0 gambar rusak, tanpa error console. Tampilan tidak berubah.

**Pengaturan di luar kode (dilakuin manual oleh Mj):** tambah CORS origin Sanity `https://vintagestuff-8j63t547d-mjbosco420s-projects.vercel.app` (buat tes preview). Boleh dihapus kapan aja; tidak mempengaruhi production.

**Cara balikin**
- Cepat (live): dashboard Vercel → Deployments → pilih deploy production sebelumnya → Promote to Production.
- Lewat git: `git checkout main` (di `main` gambar aslinya masih utuh), lalu `vercel --prod`.

**Belum dilakukan / backlog dari audit**
- Cart drawer di HP: panel tombol bawah makan ±60% layar.
- SEO produk: web SPA, HTML awal kosong, sitemap cuma homepage, nggak ada JSON-LD Product / URL per produk.
- Halaman 404 masih teks polos; `favicon.ico` 404.
- Teks produk di Sanity (edit via Sanity, bukan kode): typo "he visual centerpiece" (Beatles), sisa "It's Your Vintage/" di spesifikasi Snoop, judul Lennon berakhir titik, deskripsi card mengulang judul.
- Aksesibilitas: 1 tombol tanpa label, 6 target sentuh kekecilan di HP.
- Branch ini belum dipush ke GitHub (belum ada backup remote).
