const fs=require('node:fs');const tw=require('tailwindcss');
(async()=>{const c=await tw.compile('@theme { --spacing: 0.25rem; } @tailwind utilities;');fs.writeFileSync('assets/tailwind-v7.css',c.build(['flex','items-center','justify-between','gap-2','gap-3','min-w-0','grid','grid-cols-4','tabular-nums']));})();
