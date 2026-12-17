<script setup lang="ts">
import zhCn from "element-plus/es/locale/lang/zh-cn";
import ConsoleShell from "./layouts/ConsoleShell.vue";
</script>

<template>
  <!-- 抽屉关闭按钮这类内置文案要中文，语言包挂在这一层 -->
  <el-config-provider :locale="zhCn">
    <ConsoleShell />
  </el-config-provider>
</template>
