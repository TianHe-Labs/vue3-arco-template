/**
 * @file eslint.config.mjs
 * @description ESLint 配置文件
 * 负责 JS/TS 逻辑
 * 负责 Vue 模板结构
 * 负责 class="..." 里的原子化类名排序（保存时自动按语义排序）
 */

import antfu from '@antfu/eslint-config';

// https://github.com/antfu/eslint-config/blob/main/src/globs.ts
export default antfu({
  imports: true,
  stylistic: true,
  unocss: true,
  vue: true,
  jsx: true,
  typescript: true,
  ignores: ['**/public/**'],
  rules: {},
});
