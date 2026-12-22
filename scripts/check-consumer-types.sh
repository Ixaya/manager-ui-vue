#!/usr/bin/env bash
# Consumer proof: a project that installs the packed tarballs and type-checks against them.
#
# It answers what package.json advertises and nothing had verified: does
# `import { MgrButton } from '@ixaya/manager-ui-vue'` resolve its types, and are the props
# actually enforced? The second run asserts that a wrong variant is a compile error, so a
# declaration that resolved to `any` would fail this script instead of passing it.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
consumer="${CONSUMER_DIR:-$root/.consumer-check}"
tokens_dir="${TOKENS_DIR:-$root/../deliverables/manager-design-tokens}"

rm -rf "$consumer"
mkdir -p "$consumer"
cd "$consumer"

echo "== packing =="
# Both packages have a `prepack` that builds and logs, so `npm pack --silent` prints the
# build output too: the tarball name is the last line, and it is the only line we want.
ui_tgz="$(cd "$root" && npm pack --silent --pack-destination "$consumer" | tail -n 1)"
tk_tgz="$(cd "$tokens_dir" && npm pack --silent --pack-destination "$consumer" | tail -n 1)"
echo "ui: $ui_tgz"
echo "tokens: $tk_tgz"

cat > package.json <<'JSON'
{ "name": "consumer-check", "private": true, "type": "module" }
JSON

npm install --silent --no-audit --no-fund "./$ui_tgz" "./$tk_tgz" vue@3 typescript@5.9 >/dev/null

for target in ok bad; do
  cat > "tsconfig.$target.json" <<JSON
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": []
  },
  "include": ["$target.ts"]
}
JSON
done

cat > ok.ts <<'TS'
import { h } from 'vue';
import { MgrButton, MgrState, MgrDataTable, MgrPermissionGate, MgrModuleSlot, MgrModuleChip } from '@ixaya/manager-ui-vue';
import type { RestError, ManagerListResponse, TableColumn } from '@ixaya/manager-ui-vue';

const error: RestError = { status: 1, message: 'The session expired.', httpStatus: 401 };
const columns: TableColumn[] = [{ key: 'name', label: 'Name', sortable: true }];
const result: ManagerListResponse<{ name: string }> = { data: [{ name: 'Ada' }], total: 214, filtered: 8 };

h(MgrState, { variant: 'forbidden', permission: 'users.read' });
h(MgrState, { variant: 'error', error });
h(MgrPermissionGate, { require: 'users.read', fallback: 'state' }, () => 'content');
h(MgrModuleSlot, { slot: 'admin.nav.secondary', registry: { slots: {} } });
h(MgrModuleChip, { name: 'content_wiki', category: ['content'], size: 'lg' });

// `h()` accepts any prop bag, so the contract is checked on the instance props: this is the
// shape a consumer must pass, and it only compiles if the declarations survived the build.
type ButtonProps = InstanceType<typeof MgrButton>['$props'];
type StateProps = InstanceType<typeof MgrState>['$props'];
type TableProps = InstanceType<typeof MgrDataTable>['$props'];
type ChipProps = InstanceType<typeof MgrModuleChip>['$props'];

const buttonProps: Partial<ButtonProps> = { variant: 'primary', size: 'lg', disabled: false };
const stateProps: Partial<StateProps> = { variant: 'empty', description: 'Nothing yet.' };
const tableProps: Partial<TableProps> = { label: 'Modules', result, columns };
const chipProps: Partial<ChipProps> = { name: 'passkeys', icon: '<svg/>', category: 'identity', size: 'bare' };

export { result, buttonProps, stateProps, tableProps, chipProps };
TS

cat > bad.ts <<'TS'
import { MgrButton, MgrState, MgrDataTable, MgrModuleChip } from '@ixaya/manager-ui-vue';

// Each line must be a compile error, and the directive above it is what proves it: if a
// declaration degrades to `any`, that directive becomes unused and tsc fails here.
type ButtonProps = InstanceType<typeof MgrButton>['$props'];
type StateProps = InstanceType<typeof MgrState>['$props'];
type TableProps = InstanceType<typeof MgrDataTable>['$props'];
type ChipProps = InstanceType<typeof MgrModuleChip>['$props'];

// @ts-expect-error — `purple` is not a ButtonVariant
const badButton: Partial<ButtonProps> = { variant: 'purple' };
// @ts-expect-error — `oops` is not a StateVariant
const badState: Partial<StateProps> = { variant: 'oops' };
// @ts-expect-error — total is a number on ManagerListResponse
const badTotal: Partial<TableProps> = { label: 'Modules', result: { data: [], total: 'many' }, columns: [] };
// @ts-expect-error — a table column needs a label
const badColumn: Partial<TableProps> = { label: 'Modules', result: { data: [], total: 0 }, columns: [{ key: 'name' }] };
// @ts-expect-error — a table without an accessible name is not in the system
const noLabel: Pick<TableProps, 'result' | 'columns' | 'label'> = { result: { data: [], total: 0 }, columns: [] };
// @ts-expect-error — `xl` is not a chip size: it is md, lg or bare
const badChip: Partial<ChipProps> = { name: 'wiki', size: 'xl' };

export { badButton, badState, badTotal, badColumn, noLabel, badChip };
TS

# skipLibCheck is on, as in every Vite template: declarations emitted by vue-tsc keep
# references to vue's internal GlobalComponents, which do not survive being re-checked
# inside node_modules. The files type-checked here are ok.ts / bad.ts, which is where the
# props contract of this package lives.
echo "== typecheck: valid usage must pass =="
npx tsc -p tsconfig.ok.json && echo "ok.ts: types resolve against the packed tarball, strict, no errors"

echo "== typecheck: wrong variants must be rejected =="
# Each error below is expected and suppressed by an @ts-expect-error directive, so a correct
# run exits 0. If a declaration degraded to `any`, the directive would be unused and tsc
# would fail with TS2578 — which is how this file detects a props contract that stopped working.
if ! npx tsc -p tsconfig.bad.json > bad.log 2>&1; then
  echo "FAIL: the expected compile errors did not all happen (a prop type stopped being enforced):"
  grep -E "error TS" bad.log | sed 's/^/  /'
  exit 1
fi
echo "bad.ts: every wrong variant, wrong total, missing column label and missing table name was a compile error"
