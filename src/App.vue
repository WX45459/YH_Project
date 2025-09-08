<script setup>
import OrgChart from './components/OrgChart.vue'
import './styles/org-chart.css'
</script>

<template>
  <div id="app">
    <OrgChart />
  </div>
</template>

<style>
#app {
  height: 100vh;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
