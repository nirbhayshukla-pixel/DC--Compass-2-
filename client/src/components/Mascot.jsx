export default function Mascot({ className = '', title = 'Dream Catalyzer mascot' }) {
  return (
    <img
      className={className}
      src="/dc-mascot.webp"
      alt={title}
      width="300"
      height="432"
      loading="eager"
      decoding="async"
    />
  )
}
