<template>
  <header class="singer-page-heading">
    <h1 class="page-heading-title">
      <q-icon v-if="headingIcon" :name="headingIcon" class="page-heading-icon" aria-hidden="true" />
      <span>{{ title }}</span>
    </h1>
    <p v-if="description">{{ description }}</p>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getPageIcon } from '../config/navigation'

const props = defineProps<{ title: string; description?: string; icon?: string }>()
const route = useRoute()
const headingIcon = computed(() => props.icon ?? getPageIcon(route.name))
</script>

<style scoped>
.page-heading-title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.page-heading-icon {
  flex: none;
  color: var(--q-primary);
}

.singer-status--success .page-heading-icon {
  color: inherit;
}
</style>
