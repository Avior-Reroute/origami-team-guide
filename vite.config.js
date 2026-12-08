import { defineConfig } from 'vite';
// נתיבים יחסיים, כדי שהאתר יעבוד גם כשהוא יושב בתת-תיקייה של אתר אחר ב-GitHub Pages.
export default defineConfig({ base: './', build: { outDir: 'dist', target: 'es2019' } });
