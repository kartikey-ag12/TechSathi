# Adding New Devices to TechSathi

## Quick Guide

### Step 1: Open the correct data file
- **Mobile phones** → `public/data/mobiles.js`
- **Laptops** → `public/data/laptops.js`

### Step 2: Add a new object to the array

Copy this template and fill in the values:

#### For Mobile Phones:
```js
{
  id: "brand-model-variant",           // e.g., "samsung-s25-ultra"
  name: "Brand Model Name",            // e.g., "Samsung Galaxy S25 Ultra"
  brand: "Samsung",
  category: "mobile",
  variant: "12GB/256GB",
  launchDate: "2025-01",               // Format: YYYY-MM
  price: 134999,                       // Price in INR (no commas)
  image: "https://...",                // Direct image URL from GSMArena or official site
  specs: {
    display: '6.8" QHD+ AMOLED 120Hz',
    processor: "Snapdragon 8 Elite",
    ram: "12GB",
    storage: "256GB",
    camera: "200MP + 12MP + 10MP",
    battery: "5000mAh, 45W charging",
    os: "Android 15 (One UI 7)",
    weight: "218g"
  },
  pros: ["Pro point 1", "Pro point 2", "Pro point 3"],
  cons: ["Con point 1", "Con point 2"],
  buyLinks: {
    amazon: "https://amzn.in/d/your-link",
    flipkart: "https://flipkart.com/..."
  },
  valueScore: 80,    // Score from 0-100 (your judgment on value-for-money)
  tags: ["flagship", "photography", "gaming"]   // Pick from list below
}
```

#### For Laptops:
```js
{
  id: "brand-model-variant",
  name: "Brand Model Name",
  brand: "Dell",
  category: "laptop",
  variant: "16GB/512GB",
  launchDate: "2025-01",
  price: 89990,
  image: "https://...",
  specs: {
    display: '15.6" FHD IPS 144Hz',
    processor: "Intel Core Ultra 7",
    ram: "16GB DDR5",
    storage: "512GB SSD",
    gpu: "NVIDIA RTX 4060",
    battery_life: "8 hours",
    os: "Windows 11",
    weight: "2.1kg"
  },
  pros: ["Pro 1", "Pro 2"],
  cons: ["Con 1", "Con 2"],
  buyLinks: {
    amazon: "https://amzn.in/d/your-link",
    flipkart: "https://flipkart.com/..."
  },
  valueScore: 78,
  tags: ["gaming", "student", "value"]
}
```

### Step 3: Available Tags
Use these tags for the `tags` array (they power the Smart Match feature):

**Mobile tags:** `flagship`, `midrange`, `budget`, `gaming`, `photography`, `camera`, `battery`, `fast-charging`, `clean-android`, `everyday`, `premium`, `value`, `ios`, `unique`, `student`, `business`

**Laptop tags:** `gaming`, `ultrabook`, `student`, `budget`, `value`, `premium`, `professional`, `business`, `content-creation`, `oled`, `2in1`, `macos`, `office`, `performance`, `slim`

### Step 4: Value Score Guide
| Score | Meaning |
|-------|---------|
| 85-100 | Exceptional value, best in class |
| 75-84 | Very good value for money |
| 65-74 | Average, decent option |
| 50-64 | Below average, buy only if specific need |
| < 50 | Poor value, avoid |

### Step 5: Image URLs
Best sources for device images:
- **GSMArena**: `https://fdn2.gsmarena.com/vv/bigpic/brand-model.jpg`
- **Official brand website**: Right-click → Copy Image Address
- Make sure the URL ends in `.jpg`, `.png`, or `.webp`

---

## Common Mistakes to Avoid
1. **Don't duplicate IDs** — each `id` must be unique
2. **Price without commas** — use `134999` not `1,34,999`
3. **launchDate format** — must be `"YYYY-MM"` e.g., `"2025-03"`
4. **Comma after last object** — add a comma `,` after the `}` of the new device before the closing `]`

---

That's it! Save the file and refresh the browser. The new device will automatically appear in search, budget finder, and smart match.
