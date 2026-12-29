/** A heading whose words come up one after the other when it arrives */
export function Title({ children, className }: { children: string; className: string }) {
  return (
    <h2 data-arrive className={`rise ${className}`}>
      {children.split(' ').map((word, i, all) => (
        <span key={i}>
          <span className="word-box"><span style={{ '--i': i } as React.CSSProperties}>{word}</span></span>
          {i < all.length - 1 && ' '}
        </span>
      ))}
    </h2>
  )
}
