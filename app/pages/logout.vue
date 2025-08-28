<template>
  <div>LOGOUT</div>
</template>

<script lang="ts" setup>
  onMounted(() => {
    useUserSession().clear();
    navigateTo('/login');
  });
</script>

<style></style>
