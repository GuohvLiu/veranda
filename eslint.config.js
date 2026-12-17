import js from "@eslint/js";
import vue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";

// 只上基础规则：官方推荐集 + Vue 的 essential，排版交给 Prettier
export default [
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/.wrangler/**", "**/*.d.ts"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...vue.configs["flat/essential"],
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".vue"]
      }
    }
  },
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      // 一个仓库同时躺着浏览器端、Worker 端和构建脚本，三套全局都放开
      globals: {
        ...globals.browser,
        ...globals.worker,
        ...globals.node
      }
    },
    rules: {
      // 页面里的组件是按路由起的单名，强制两段反而要改名
      "vue/multi-word-component-names": "off",
      // 占位参数用下划线开头就不算没用
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }
      ]
    }
  },
  prettier
];
