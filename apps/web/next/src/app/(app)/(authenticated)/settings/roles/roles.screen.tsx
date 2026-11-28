"use client";

import {
  Can,
  CreateRoleForm,
  EffectivePermissionsInspector,
  RoleList,
  RoleMatrix,
  useCapabilities,
  useMessages,
} from "~/import.js";

export function RolesScreen() {
  const { t } = useMessages("role");
  const capabilities = useCapabilities();

  return (
    <main>
      <h1>{t("role.title")}</h1>
      {
        // Names and lifecycle first: the matrix below is twenty rows tall, and a create
        // form under it is a form nobody finds.
      }
      <RoleList />
      <Can permission="rbac.role.manage" capabilities={capabilities}>
        <CreateRoleForm />
      </Can>
      {
        // Server state: the half a guard cannot fake, because the API answers FORBIDDEN
        // to the same key the guard checked.
      }
      <RoleMatrix />
      {
        // Client state: answered from the bundled catalog and the session's own
        // `CapabilitySet`. No query, no round trip.
      }
      <EffectivePermissionsInspector />
    </main>
  );
}
