# GamingChair Frontend (React + Tailwind CSS)

    npm install
    npm run dev

## Folder guide

    src/
    ├─ main.jsx            starts React
    ├─ App.jsx             routes + data loading
    ├─ index.css           Tailwind + your colors (page, surface, line, accent, muted)
    ├─ api/                api.js, adminApi.js   (unchanged)
    ├─ hooks/useCart.js    cart logic            (unchanged)
    ├─ utils/              priceOf, slugify, shrinkImage, emptyVariant
    ├─ pages/              one file per page (admin pages in pages/admin)
    └─ components/
       ├─ ui/              Button, Input, Select, Tag, Card ... (use everywhere)
       ├─ layout/          Header
       ├─ shop/            ProductCard, ShopFilters
       ├─ product/         ImageGallery, VariantPicker, SpecsTable, ReviewList
       ├─ cart/            CartRow
       ├─ checkout/        PaymentMethods, OrderSummary
       ├─ orders/          OrderCard
       └─ admin/           ProductForm, ProductRow, OrderRow, Modal ...

Colors: bg-surface, bg-page, border-line, text-muted, bg-accent, text-accent.
Change them once in src/index.css under @theme.
