<script setup lang="ts">
import { MgrBadge, MgrCard } from '@ixaya/manager-ui-vue';
</script>

<template>
  <section class="docs" aria-labelledby="docs-title">
    <h2 id="docs-title" class="docs__title">Using the package</h2>

    <div class="docs__meta">
      <MgrBadge tone="info">0.1.0</MgrBadge>
      <MgrBadge>MIT</MgrBadge>
      <MgrBadge tone="success" dot>Published</MgrBadge>
    </div>

    <MgrCard title="Install" subtitle="Two packages, two stylesheets">
      <pre class="docs__code"><code>npm install @ixaya/manager-ui-vue @ixaya/manager-design-tokens</code></pre>
      <pre class="docs__code"><code>import { createApp } from 'vue';
import '@ixaya/manager-design-tokens/css';   // tokens: colour, type, space, motion
import '@ixaya/manager-ui-vue/css';          // components
import ManagerUi from '@ixaya/manager-ui-vue';

createApp(App).use(ManagerUi).mount('#app');</code></pre>
      <p class="docs__note">
        Both stylesheets are required and they are separate on purpose: the tokens have their own release,
        and a host that already loads or themes them should not get a second copy of the variables.
      </p>
    </MgrCard>

    <MgrCard title="Wire the permissions once" subtitle="Then every gate below reads from there">
      <pre class="docs__code"><code>import { providePermissions } from '@ixaya/manager-ui-vue';

// at the root of the admin
providePermissions({ can: (permission) =&gt; session.permissions.includes(permission) });</code></pre>
      <p class="docs__note">
        A gate with no <code>can()</code> above it hides its content. It fails closed: showing a control
        because the wiring was missing is how a 403 becomes a mystery.
      </p>
    </MgrCard>

    <MgrCard title="A list screen" subtitle="Search, rows and the four states in one component">
      <pre class="docs__code"><code>&lt;MgrPermissionGate require="users.view" fallback="state"&gt;
  &lt;MgrDataTable
    v-model:search="search"
    :result="{ data, total, filtered }"
    :columns="columns"
    label="Users"
    noun="users"
    :state="state"
    @update:page="page = $event"
    @update:sort="sort = $event"
  /&gt;
&lt;/MgrPermissionGate&gt;</code></pre>
      <p class="docs__note">
        <code>result</code> is the shape the API already returns. <code>total</code> is always passed down, so
        paging asks the server instead of sorting one page and lying about it.
      </p>
    </MgrCard>

    <MgrCard title="What the build refuses" subtitle="The guards are part of the deliverable">
      <ul class="docs__list">
        <li>A colour pair below WCAG AA in either mode (29 pairs × 2 modes, in the tokens package).</li>
        <li>A colour, font stack, shadow, z-index or duration typed by hand, in the library or the gallery.</li>
        <li>A <code>var(--mgr-*)</code> the token stylesheet does not define.</li>
        <li>A class typed in markup and defined in no stylesheet.</li>
        <li>An axe violation in any component, or a keyboard path the documentation promises and the code does not do.</li>
      </ul>
    </MgrCard>

    <MgrCard title="Where everything lives" subtitle="Repository, documentation and contracts">
      <ul class="docs__list">
        <li><code>docs/api-manager-ui-vue.md</code> — every component, prop, default and keyboard note, generated from the same registry this gallery reads.</li>
        <li><code>docs/direccion-de-arte.md</code> — the two visual routes, the measurements behind the choice, and the two layers.</li>
        <li><code>docs/paridad-react.md</code> — the contract <code>@ixaya/manager-ui-react</code> mirrors, including the traps that already cost time.</li>
        <li><code>docs/pesos.md</code> — what each component costs, measured on the build.</li>
      </ul>
    </MgrCard>
  </section>
</template>

<style scoped>
.docs {
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-16);
  padding-top: var(--mgr-space-8);
}

.docs__title {
  margin: 0;
  font-size: var(--mgr-font-size-3xl);
  font-weight: var(--mgr-font-weight-semibold);
  letter-spacing: var(--mgr-tracking-tight);
  line-height: var(--mgr-line-height-tight);
  color: var(--mgr-color-text-primary);
}

.docs__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--mgr-space-6);
}

.docs__code {
  margin: 0;
  padding: var(--mgr-space-12);
  overflow-x: auto;
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-primary);
  background-color: var(--mgr-color-surface-sunken);
  border: var(--mgr-size-border) solid var(--mgr-color-border-subtle);
  border-radius: var(--mgr-radius-sm);
  tab-size: 2;
}

.docs__note {
  margin: var(--mgr-space-8) 0 0;
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}

.docs__note code,
.docs__list code {
  font-family: var(--mgr-font-family-mono);
  font-size: var(--mgr-font-size-xs);
}

.docs__list {
  margin: 0;
  padding-left: var(--mgr-space-20);
  display: flex;
  flex-direction: column;
  gap: var(--mgr-space-4);
  font-size: var(--mgr-font-size-sm);
  line-height: var(--mgr-line-height-relaxed);
  color: var(--mgr-color-text-secondary);
}
</style>
