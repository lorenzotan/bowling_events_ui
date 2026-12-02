import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import {
  defineConfigWithVueTs,
  vueTsConfigs,
} from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'
import globals from 'globals'

const inProduction = process.env.NODE_ENV === 'production'

// Flat config (ESLint 9+). Same rule sets as the old .eslintrc.cjs:
// vue3-essential, eslint:recommended and @vue/typescript/recommended.
export default defineConfigWithVueTs(
  // Build output and generated native projects.
  globalIgnores(['dist/**', 'coverage/**', 'ios/**', 'android/**']),
  pluginVue.configs['flat/essential'],
  js.configs.recommended,
  vueTsConfigs.recommended,
  {
    // Was `env: { node: true }`: config files read process.env.
    languageOptions: { globals: globals.node },
    rules: {
      'no-console': inProduction ? 'warn' : 'off',
      'no-debugger': inProduction ? 'warn' : 'off',
      'vue/no-deprecated-slot-attribute': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
