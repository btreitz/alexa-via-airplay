export function ModelInstructions({ count }: { count: number }) {
  if (count < 2) {
    return (
      <p>
        Replace everything in the editor with this, then press <b>Save</b>.
      </p>
    );
  }
  return (
    <p>
      Your Echos speak {count} languages. Add each one under <b>Language settings</b> first, then
      pick it at the top left of the console and paste its model below. Press <b>Save</b> after
      each.
    </p>
  );
}
