<template>
  <!-- <div data-theme="dim" class="">
    <NuxtPage />
  </div> -->
  <div data-theme="dim" class="w-full h-screen bg-base-100 flex flex-col justify-between">
    <!-- CONTENT-->
    <div class="flex-1 overflow-y-auto p-4 relative">
      <NewMessageAlert />
      <NuxtPage />
    </div>
    <!-- MENU -->
    <div class="h-10">Bottom</div>
    <!-- <div class="toast toast-top w-full">
      <div class="alert alert-info">
        <span>New message arrived.</span>
      </div>
    </div> -->
  </div>
</template>
<script setup lang="ts"></script>
