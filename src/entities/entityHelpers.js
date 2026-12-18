/**
 * Shared Arcade Physics pool deactivation helper to avoid duplicating
 * visibility/body-disable boilerplate across pooled entities.
 */
export function deactivateArcadeEntity(entity) {
  entity.setActive(false);
  entity.setVisible(false);
  if (entity.body) {
    entity.body.enable = false;
    entity.body.setVelocity(0, 0);
  }
}
