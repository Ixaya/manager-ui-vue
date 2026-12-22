/**
 * @ixaya/manager-ui-vue — the interface of Ixaya Manager, for Vue 3.
 *
 * Styles come in two files, both required:
 *
 *   import '@ixaya/manager-design-tokens/css'   // the tokens: colour, type, space, motion
 *   import '@ixaya/manager-ui-vue/css'          // the components
 *
 * They are separate on purpose. The tokens are their own package and their own
 * release; a host that already loads them (or themes them) should not get a
 * second copy of the variables.
 *
 * Two layers:
 *   - the substrate (`MgrButton`, `MgrInput`, `MgrTable`…), the atoms and the
 *     furniture every screen needs;
 *   - the Manager layer (`MgrModuleSlot`, `MgrPermissionGate`, `MgrState`,
 *     `MgrDataTable`, `MgrModuleCard`, `MgrModuleChip`, `MgrSessionList`,
 *     `MgrLoginForm`), which encodes the concepts that only exist here: the
 *     modules registry, `can()`, the REST error envelope, the list response shape
 *     and the auth endpoint.
 */
import type { App, Plugin } from 'vue';

import MgrBadge from './components/MgrBadge.vue';
import MgrBreadcrumbs from './components/MgrBreadcrumbs.vue';
import MgrButton from './components/MgrButton.vue';
import MgrCard from './components/MgrCard.vue';
import MgrCheckbox from './components/MgrCheckbox.vue';
import MgrCombobox from './components/MgrCombobox.vue';
import MgrDataTable from './components/MgrDataTable.vue';
import MgrDrawer from './components/MgrDrawer.vue';
import MgrFormField from './components/MgrFormField.vue';
import MgrInput from './components/MgrInput.vue';
import MgrLoginForm from './components/MgrLoginForm.vue';
import MgrMenu from './components/MgrMenu.vue';
import MgrModal from './components/MgrModal.vue';
import MgrModuleCard from './components/MgrModuleCard.vue';
import MgrModuleChip from './components/MgrModuleChip.vue';
import MgrModuleSlot from './components/MgrModuleSlot.vue';
import MgrPagination from './components/MgrPagination.vue';
import MgrPermissionGate from './components/MgrPermissionGate.vue';
import MgrRadio from './components/MgrRadio.vue';
import MgrRadioGroup from './components/MgrRadioGroup.vue';
import MgrSelect from './components/MgrSelect.vue';
import MgrSessionList from './components/MgrSessionList.vue';
import MgrSpinner from './components/MgrSpinner.vue';
import MgrState from './components/MgrState.vue';
import MgrTable from './components/MgrTable.vue';
import MgrTabs from './components/MgrTabs.vue';
import MgrTextarea from './components/MgrTextarea.vue';
import MgrUpload from './components/MgrUpload.vue';

export {
  MgrBadge,
  MgrBreadcrumbs,
  MgrButton,
  MgrCard,
  MgrCheckbox,
  MgrCombobox,
  MgrDataTable,
  MgrDrawer,
  MgrFormField,
  MgrInput,
  MgrLoginForm,
  MgrMenu,
  MgrModal,
  MgrModuleCard,
  MgrModuleChip,
  MgrModuleSlot,
  MgrPagination,
  MgrPermissionGate,
  MgrRadio,
  MgrRadioGroup,
  MgrSelect,
  MgrSessionList,
  MgrSpinner,
  MgrState,
  MgrTable,
  MgrTabs,
  MgrTextarea,
  MgrUpload,
};

export * from './types';
export { providePermissions, usePermissionsGate, PERMISSIONS_KEY } from './composables/usePermissions';
export type { PermissionsContext, GateResult } from './composables/usePermissions';

/** Everything, for `app.use(ManagerUi)`: prototype-style registration. */
export const components = {
  MgrBadge,
  MgrBreadcrumbs,
  MgrButton,
  MgrCard,
  MgrCheckbox,
  MgrCombobox,
  MgrDataTable,
  MgrDrawer,
  MgrFormField,
  MgrInput,
  MgrLoginForm,
  MgrMenu,
  MgrModal,
  MgrModuleCard,
  MgrModuleChip,
  MgrModuleSlot,
  MgrPagination,
  MgrPermissionGate,
  MgrRadio,
  MgrRadioGroup,
  MgrSelect,
  MgrSessionList,
  MgrSpinner,
  MgrState,
  MgrTable,
  MgrTabs,
  MgrTextarea,
  MgrUpload,
};

export const ManagerUi: Plugin = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component);
    }
  },
};

export default ManagerUi;
