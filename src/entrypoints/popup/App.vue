<script lang="ts" setup>
  import { Icon } from "@iconify/vue";
  import { useActivation } from "@/composables/useActivation";

  const { isActive, toggle, load } = useActivation();
  load(); // load saved state on mount
</script>

<template>
  <div
    class="w-80 h-80 bg-gray-900 flex items-center justify-center rounded-2xl shadow-lg relative overflow-hidden"
  >
    <!-- Glow only when active -->
    <div
      v-if="isActive"
      class="absolute inset-0 bg-green-500/30 animate-pulse"
    ></div>

    <button
      @click="toggle"
      class="relative z-10 flex flex-col items-center justify-center w-44 h-44 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 focus:outline-none"
      :class="
        isActive ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-800'
      "
    >
      <Icon
        icon="streamline-sharp-color:button-power-circle-1"
        class="w-20 h-20 mb-2"
      />
      <span class="text-3xl font-extrabold tracking-wide">
        {{ isActive ? "ON" : "OFF" }}
      </span>
    </button>

    <p class="absolute bottom-4 text-sm text-gray-300 text-center px-4">
      Click to {{ isActive ? "deactivate" : "activate" }} PG-Guardian
    </p>
  </div>
</template>
