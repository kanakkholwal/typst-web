<script lang="ts">
  import '@fontsource-variable/inter';
  import '@fontsource/jetbrains-mono/400.css';
  import '@fontsource/jetbrains-mono/500.css';
  import '@fontsource/jetbrains-mono/600.css';
  import '../app.css';
  import { onMount } from 'svelte';
  import { initTheme } from '$lib/stores/theme';

  onMount(() => {
    initTheme();
  });
</script>

<slot />
