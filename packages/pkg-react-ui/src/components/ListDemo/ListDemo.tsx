export default function ListDemo() {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  return <div>{(window as Window & { name?: string }).name ?? 'ListDemo'.toUpperCase()}</div>
}
