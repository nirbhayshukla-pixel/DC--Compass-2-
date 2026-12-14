import mascotData from '../assets/dc-mascot.webp.b64?raw'

export default function Mascot({ className = '', title = 'Dream Catalyzer mascot' }) {
  return (
    <img
      className={className}
      src={`data:image/webp;base64,${mascotData.trim()}`}
      alt={title}
      width="300"
      height="432"
      loading="eager"
      decoding="async"
    />
  )
}
