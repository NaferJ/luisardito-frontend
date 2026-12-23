// Fallback for the implicit children slot, required alongside parallel
// routes: hard navigations always match a real page in this section, so
// this only covers unrecoverable soft-navigation edge cases.
export default function Default() {
  return null
}
