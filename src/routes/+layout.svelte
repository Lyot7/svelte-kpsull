<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Header from '../ui/components/Header.svelte';
	
	let { data, children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Header user={data.user} creatorStats={data.stats} />

<!-- Contenu de la page -->
{@render children?.()}
