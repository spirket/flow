<div dir="rtl">

# Spirket Flow — فلوچارت و چارت سازمانی برای React، Vue و جاوااسکریپت

پکیج Flow از روی داده‌ی شما فلوچارت یا چارت سازمانی می‌کشد. شما گره‌ها و خط‌های بین آن‌ها را می‌دهید و Flow کارت‌ها را می‌چیند، مسیر خط‌ها را پیدا می‌کند و بزرگ‌نمایی، جست‌وجو و نقشه‌ی کوچک را اضافه می‌کند. این پکیج هیچ وابستگی دیگری ندارد. [English](https://github.com/spirket/flow/blob/main/README.md)

[سایت و آزمایشگاه](https://spirket.github.io/flow/fa/) · [npm](https://www.npmjs.com/package/@spirket/flow) · [مستندات](https://spirket.github.io/flow/fa/docs/) · [تغییرات](https://github.com/spirket/flow/blob/main/CHANGELOG.md) · [گزارش مشکل](https://github.com/spirket/flow/issues)

[![فلوچارت درخواستی که تا تایید شدن برای بازبینی برمی‌گردد](https://raw.githubusercontent.com/spirket/flow/main/site/flow-fa.png)](https://spirket.github.io/flow/fa/)

با آن می‌توانید روند تایید یک درخواست، درخت تصمیم یا افراد یک شرکت را نشان دهید. پکیج Flow برای نمایش است: کاربر در نمودار حرکت می‌کند، تیم‌ها را می‌بندد و باز می‌کند و یک مسیر را دنبال می‌کند، ولی کارت‌ها را جابه‌جا نمی‌کند و خط نمی‌کشد.

- شاخه‌ها، حلقه‌ها و بخش‌های جدا خودکار چیده می‌شوند، از بالا به پایین یا از چپ به راست.
- با انتخاب هر مدیر، افراد زیر او در چارت سازمانی بسته یا باز می‌شوند.
- حالت داستان نمودار را قدم‌به‌قدم نشان می‌دهد.
- ماوس، لمس و صفحه‌کلید، تم روشن و تیره و متن راست‌به‌چپ پشتیبانی می‌شوند.

## نصب

یکی از این دستورها را اجرا کنید.

```sh
npm install @spirket/flow
pnpm add @spirket/flow
yarn add @spirket/flow
bun add @spirket/flow
```

فایل استایل را یک بار در برنامه وارد کنید.

```ts
import '@spirket/flow/style.css'
```

## React

کامپوننت `Flow` گره‌ها و خط‌ها را می‌گیرد. به React 18 یا جدیدتر نیاز دارد.

```tsx
'use client'
import { Flow, type Edge, type FlowNode } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'ثبت درخواست' },
  { id: 2, type: 'decision', label: 'تایید شد؟' },
  { id: 3, type: 'end', label: 'انتشار' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'بله' },
  { from: 2, to: 1, label: 'اصلاح' },
]

export default function Diagram() {
  return <Flow nodes={nodes} edges={edges} dir="rtl" minimap onSelect={(id) => console.log(id)} />
}
```

آرایه‌های `nodes`، `edges`، `data` و `story` را بیرون از کامپوننت، در `useMemo` یا در state نگه دارید. با هر آرایه‌ی جدید، نمودار دوباره کشیده می‌شود و بزرگ‌نمایی به حالت اول برمی‌گردد.

## Vue

همین کامپوننت در `@spirket/flow/vue` هم هست. به Vue 3.5 یا جدیدتر نیاز دارد.

```vue
<script setup lang="ts">
import { Flow, type Edge, type FlowNode } from '@spirket/flow/vue'
import '@spirket/flow/style.css'

const nodes: FlowNode[] = [
  { id: 1, type: 'start', label: 'ثبت درخواست' },
  { id: 2, type: 'decision', label: 'تایید شد؟' },
  { id: 3, type: 'end', label: 'انتشار' },
]
const edges: Edge[] = [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: 'بله' },
  { from: 2, to: 1, label: 'اصلاح' },
]
const select = (id: string | number) => console.log(id)
</script>

<template>
  <Flow :nodes="nodes" :edges="edges" dir="rtl" :minimap="true" @select="select" />
</template>
```

گزینه‌های true و false را با دونقطه بنویسید، مانند `:minimap="true"`. برای تغییر نمودار، یک آرایه‌ی جدید به آن بدهید.

## Next.js

اگر نمودار تابعی مانند `onSelect` دارد، آن را در یک client component بگذارید. بدون این تابع‌ها، Server Component هم می‌تواند `Flow` و `OrgChart` را با داده‌ی ساده نمایش دهد.

```tsx
// app/process/diagram.tsx
'use client'

import { useRouter } from 'next/navigation'
import { Flow } from '@spirket/flow/react'
import '@spirket/flow/style.css'

const nodes = [
  { id: 'request', type: 'start', label: 'درخواست' },
  { id: 'review', type: 'decision', label: 'تایید شد؟' },
  { id: 'release', type: 'end', label: 'انتشار' },
] as const
const edges = [
  { from: 'request', to: 'review' },
  { from: 'review', to: 'release', label: 'بله' },
]

export function Diagram() {
  const router = useRouter()
  return (
    <div style={{ minHeight: 480 }}>
      <Flow nodes={nodes} edges={edges} dir="rtl" onSelect={(id) => router.push(`/process/${id}`)} />
    </div>
  )
}
```

سرور یک المان خالی می‌فرستد و نمودار بعد از بارگذاری جاوااسکریپت صفحه در آن ظاهر می‌شود. گزینه‌ی `min-height` نمی‌گذارد صفحه در آن لحظه جابه‌جا شود. مقدار آن را برابر `--sf-height` بگذارید که پیش‌فرض آن 480px است.

## Nuxt

فایل استایل را به تنظیمات Nuxt اضافه کنید و نمودار را در هر صفحه‌ای به کار ببرید. به `<ClientOnly>` یا پلاگین نیازی نیست.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@spirket/flow/style.css'],
})
```

```vue
<!-- app/pages/process.vue -->
<script setup lang="ts">
import { Flow } from '@spirket/flow/vue'

const nodes = [
  { id: 'request', type: 'start', label: 'درخواست' },
  { id: 'review', type: 'decision', label: 'تایید شد؟' },
  { id: 'release', type: 'end', label: 'انتشار' },
] as const
const edges = [
  { from: 'request', to: 'review' },
  { from: 'review', to: 'release', label: 'بله' },
]
</script>

<template>
  <div style="min-height: 480px">
    <Flow :nodes="nodes" :edges="edges" dir="rtl" @select="(id) => navigateTo(`/process/${id}`)" />
  </div>
</template>
```

سرور یک المان خالی می‌فرستد و نمودار بعد از بارگذاری جاوااسکریپت صفحه در آن ظاهر می‌شود. گزینه‌ی `min-height` نمی‌گذارد صفحه در آن لحظه جابه‌جا شود. مقدار آن را برابر `--sf-height` بگذارید که پیش‌فرض آن 480px است.

## JavaScript

تابع `createFlow` نمودار را در یک المان صفحه می‌کشد و یک viewer برمی‌گرداند.

```js
import { createFlow } from '@spirket/flow'
import '@spirket/flow/style.css'

const viewer = createFlow(document.querySelector('#diagram'), {
  nodes: [
    { id: 'draft', type: 'start', label: 'پیش‌نویس' },
    { id: 'review', type: 'decision', label: 'آماده است؟' },
    { id: 'publish', type: 'end', label: 'انتشار' },
  ],
  edges: [
    { from: 'draft', to: 'review' },
    { from: 'review', to: 'publish', label: 'بله' },
    { from: 'review', to: 'draft', label: 'خیر' },
  ],
  dir: 'rtl',
  searchable: true,
})

viewer.focus('review')
```

| متد | کار |
| --- | --- |
| `fit()` | کل نمودار را نشان می‌دهد |
| `focus(id)` | یک گره را انتخاب می‌کند و به وسط می‌آورد |
| `step(index)` | به یک قدم داستان می‌رود. قدم اول 0 است. `onStep` را صدا نمی‌زند |
| `destroy()` | نمودار را حذف می‌کند. هنگام بسته شدن صفحه آن را صدا بزنید |

برای تغییر داده، `destroy` را صدا بزنید و یک viewer جدید بسازید.

## ساختار داده

هر گره یک `id` و یک `label` لازم دارد. شناسه رشته یا عدد است و `1` و `'1'` دو شناسه‌ی متفاوت هستند.

| فیلد | توضیح |
| --- | --- |
| `id` | شناسه‌ی یکتای گره |
| `label` | عنوان روی کارت |
| `type` | شکل کارت: `process` (پیش‌فرض)، `start`، `end`، `decision`، `document`، `database` یا `person` |
| `detail` | خط دوم کوتاه |
| `avatar` | آدرس یک تصویر. چون مرورگر آن را بارگذاری می‌کند، فقط آدرس قابل اعتماد بدهید |
| `color` | هر رنگ CSS برای کارت |

هر خط `from`، `to` و در صورت نیاز `label` دارد. حلقه، چند نقطه‌ی شروع و گره بدون خط هم کار می‌کنند. ترتیب گره‌ها در هر ردیف همان ترتیب آرایه‌ی شماست. خطی که به عقب برمی‌گردد یا از چند ردیف می‌گذرد از کنار نمودار رد می‌شود، پس در نمودار شلوغ ممکن است این خط‌ها روی هم بیفتند.

متن‌ها همیشه متن ساده هستند، نه HTML. متن بلند فشرده می‌شود تا در کارت جا شود، پس عنوان گره‌های تصمیم را کوتاه بنویسید.

## چارت سازمانی

کامپوننت `OrgChart` یک فهرست از افراد می‌گیرد. هر نفر `id` و `name` دارد و `parentId` شناسه‌ی مدیر اوست. کسی که `parentId` ندارد در بالای چارت قرار می‌گیرد.

```tsx
import { OrgChart, type Person } from '@spirket/flow/react'

const team: Person[] = [
  { id: 1, name: 'سارا محمدی', role: 'مدیرعامل' },
  { id: 2, name: 'امید کریمی', role: 'محصول', parentId: 1 },
  { id: 3, name: 'نگار احمدی', role: 'فنی', parentId: 1 },
  { id: 4, name: 'آرش رضایی', role: 'طراح', parentId: 2 },
]

export const Team = () => <OrgChart data={team} dir="rtl" searchable />
```

```vue
<script setup lang="ts">
import { OrgChart, type Person } from '@spirket/flow/vue'

const team: Person[] = [
  { id: 1, name: 'سارا محمدی', role: 'مدیرعامل' },
  { id: 2, name: 'امید کریمی', role: 'محصول', parentId: 1 },
  { id: 3, name: 'نگار احمدی', role: 'فنی', parentId: 1 },
  { id: 4, name: 'آرش رضایی', role: 'طراح', parentId: 2 },
]
</script>

<template>
  <OrgChart :data="team" dir="rtl" :searchable="true" />
</template>
```

در جاوااسکریپت خالص، به جای `nodes` و `edges` یک فهرست `data` به `createFlow` بدهید. مقدار `role` خط دوم کارت و `avatar` تصویر آن است. با انتخاب یک مدیر، همه‌ی افراد زیر او بسته یا باز می‌شوند. اگر نمی‌خواهید چارت بسته شود، `collapsible` را `false` بگذارید. جست‌وجو فقط افرادی را پیدا می‌کند که دیده می‌شوند.

## حالت داستان

گزینه‌ی `story` فهرست شناسه‌ی گره‌ها به ترتیب نمایش است. دکمه‌های «قبلی» و «بعدی» بین آن‌ها حرکت می‌کنند و خط‌های طی‌شده پررنگ می‌شوند. برای برگشتن به یک گره، شناسه‌ی آن را دوباره بنویسید.

```tsx
<Flow
  nodes={nodes}
  edges={edges}
  story={[1, 2, 1, 2, 3]}
  onStep={(index, id) => console.log(index, id)}
/>
```

مقدار `currentStep` قدم شروع است و قدم اول 0 است. در Vue از `@step` استفاده کنید. چارت سازمانی در حالت داستان بسته نمی‌شود.

## گزینه‌ها

| گزینه | پیش‌فرض | کار |
| --- | --- | --- |
| `direction` | `'vertical'` | با `'horizontal'` نمودار از چپ به راست می‌رود |
| `theme` | `'light'` | مقدار `'dark'` برای صفحه‌ی تیره |
| `dir` | `'ltr'` | مقدار `'rtl'` برای جهت متن و نوار ابزار |
| `labels` | انگلیسی | متن نوار ابزار |
| `controls` | `true` | دکمه‌های بزرگ‌نمایی |
| `fitView` | `true` | در شروع کل نمودار را نشان می‌دهد. با `false` نمودار با اندازه‌ی واقعی شروع می‌شود |
| `minimap` | `false` | نقشه‌ی کوچک در گوشه. کلیک روی آن نما را جابه‌جا می‌کند |
| `searchable` | `false` | کادر جست‌وجو که به اولین نتیجه می‌رود |
| `story`، `currentStep` | | قدم‌های [حالت داستان](#حالت-داستان) |
| `onSelect(id)` | | با انتخاب یک گره اجرا می‌شود. در Vue از `@select` استفاده کنید |
| `onStep(index, id)` | | بعد از «قبلی» یا «بعدی» اجرا می‌شود. در Vue از `@step` استفاده کنید |

برای حرکت، نمودار را بکشید و برای بزرگ‌نمایی از چرخ ماوس یا دو انگشت استفاده کنید. در صفحه‌کلید، Tab بین کارت‌ها حرکت می‌کند و Enter یا Space کارت را انتخاب می‌کند. اگر کاربر در سیستم خود حرکت کمتر را انتخاب کرده باشد، نما بدون انیمیشن جابه‌جا می‌شود.

## زبان‌ها

برای نمودار فارسی، `dir` و `labels` را تنظیم کنید. هر متنی که ننویسید انگلیسی می‌ماند.

```tsx
const labels = {
  diagram: 'نمودار',
  zoomOut: 'کوچک‌تر',
  fit: 'نمای کامل',
  zoomIn: 'بزرگ‌تر',
  search: 'جست‌وجو',
  back: 'قبلی',
  next: 'بعدی',
}

export const Chart = () => (
  <Flow nodes={nodes} edges={edges} dir="rtl" labels={labels} searchable />
)
```

متن `diagram` نامی است که صفحه‌خوان می‌گوید. متن‌های `zoomOut` و `zoomIn` نام دکمه‌های − و + هستند.

## استایل

متغیرهای CSS را داخل المان خودتان تغییر دهید. ارتفاع پیش‌فرض 480px است.

```css
.approval .sf {
  --sf-height: 65vh;
  --sf-font: 'Vazirmatn', sans-serif;
  --sf-bg: #f7fbff;
  --sf-ink: #13223b;
  --sf-card: #fff;
  --sf-line: #587290;
  --sf-accent: #1c48b5;
}
```

## خطاها

پکیج Flow داده را پیش از کشیدن بررسی می‌کند و اگر مشکلی باشد خطا می‌دهد.

| پیام | چه چیزی را درست کنید |
| --- | --- |
| `Duplicate node`، `Duplicate employee` | دو مورد شناسه‌ی یکسان دارند |
| `Unknown endpoint` | یک خط به گره‌ای وصل است که در `nodes` نیست |
| `Unknown manager` | مقدار `parentId` شناسه‌ی هیچ‌کس در `data` نیست |
| `Cyclic organization` | یک نفر مستقیم یا با واسطه مدیر خودش است |
| `Unknown story node` | در `story` شناسه‌ای هست که در نمودار نیست |
| `Invalid story index` | مقدار `currentStep` بیرون از داستان است |

در React این خطاها به [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) می‌رسند. برای بررسی داده پیش از نمایش، تابع `layout` را صدا بزنید. این تابع به مرورگر نیاز ندارد و در سرور هم کار می‌کند.

```ts
import { layout, organization } from '@spirket/flow'

const { positions, width, height } = layout({ nodes, edges }, 'vertical')
positions.get(1) // { x: 160, y: 100 }

layout(organization(team)) // همین کار برای فهرست افراد
```

</div>
