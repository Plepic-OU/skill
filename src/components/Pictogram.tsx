// plepic.com's pictogram sprite is injected into index.html by vite.config.ts.
export default function Pictogram({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={className ? `cpath-icon ${className}` : 'cpath-icon'} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  )
}
