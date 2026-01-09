/**
 * @file stylelint.config.mjs
 * @description Stylelint 配置文件
 * 负责 CSS/Less/Vue 样式
 */

export default {
  extends: [
    'stylelint-config-recess-order', // 属性排序
    'stylelint-config-standard-less', // Less 基础规则
    'stylelint-config-standard-vue', // Vue 基础规则
  ],
  // overrides 理论上可以省略
  // postcss-html、postcss-less 已安装情况下
  // stylelint 16+ 自动加载机制会自动处理
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html', // 确保 Vue 文件被正确解析
    },
    {
      files: ['**/*.less'],
      customSyntax: 'postcss-less', // 确保 Less 文件被正确解析
    },
  ],
  rules: {
    // 允许空
    'no-empty-source': null,
    // 兼容 UnoCSS/Tailwind 指令
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: ['apply', 'unocss', 'theme', 'plugin'],
      },
    ],
    // 强制使用现代颜色函数表示（如 rgb(), hsl() 等）
    'color-function-notation': [
      'modern',
      {
        ignore: ['with-var-inside'],
        // 忽略包含变量的颜色函数
      },
    ],
    // 规则前必须有空行
    'rule-empty-line-before': [
      'always',
      {
        except: ['after-single-line-comment', 'first-nested'],
        // 单行注释后和第一个嵌套规则除外
      },
    ],
  },
};
