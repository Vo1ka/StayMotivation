import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Увеличиваем лимит предупреждения (опционально)
    chunkSizeWarningLimit: 1000,
    outDir: 'dist',
    sourcemap: false, // Отключаем sourcemap для production
    rollupOptions: {
      
      output: {
        manualChunks: {
          // Разделяем vendor библиотеки
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'redux-vendor': [
            '@reduxjs/toolkit',
            'react-redux',
            '@reduxjs/toolkit/query/react',
          ],
          'ui-vendor': [
            'framer-motion',
            '@tabler/icons-react',
          ],
          // Workspace отдельно (lazy load)
          // workspace: [
          //   './src/features/workspace',
          // ],
        },
      },
    },
  },
  // Оптимизация dev сервера
  server: {
    port: 5173,
  },
  
});
