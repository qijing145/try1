const { defineConfig } = require('@vue/cli-service');
const webpack = require('webpack');

module.exports = defineConfig({
  transpileDependencies: true,
  // 解决 Windows 下 eslint 缓存 EPERM 权限问题：开发环境禁用 ESLint
  lintOnSave: false,
  devServer: {
    open: {
      app: {
        name: 'msedge'
      }
    }
  },
  chainWebpack: config => {
    // 若已注入 ESLint 插件，强制移除，避免 node_modules/.cache/eslint 读写权限报错
    if (config.plugins.has('eslint')) {
      config.plugins.delete('eslint')
    }
  },
  configureWebpack: {
    plugins: [
      new webpack.DefinePlugin({
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false)
      })
    ]
  }
});
