<script lang="ts">
  export let message: string | null = null;
</script>

{#if message}
  <aside class="panel">
    <strong>Compile issue</strong>
    <p>{message}</p>
  </aside>
{/if}

<style>
  .panel {
    padding: 1rem 1.1rem;
    border-radius: 1rem;
    border: 1px solid rgba(255, 107, 124, 0.18);
    background: rgba(255, 107, 124, 0.07);
    color: #ffd3d9;
  }

  strong,
  p {
    margin: 0;
  }

  p {
    margin-top: 0.45rem;
  }
</style>
