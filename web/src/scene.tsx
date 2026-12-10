// The page sits over a real sky, not a flat fill: soft aurora fields, two depths of stars and a
// slow horizon. The glass in the controls can only bend what is painted here, so everything is
// built from colour and gradients rather than filters or masks.

export function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__aurora scene__aurora--teal" />
      <div className="scene__aurora scene__aurora--violet" />
      <div className="scene__aurora scene__aurora--amber" />
      <div className="starfield starfield--far" />
      <div className="starfield starfield--near" />
      <div className="scene__horizon" />
    </div>
  )
}

export function Planet() {
  return (
    <div className="hero-planet" aria-hidden="true">
      <div className="hero-planet__halo" />
      <div className="hero-planet__disc" />
      <div className="hero-planet__rim" />
      <div className="hero-planet__ring hero-planet__ring--outer" />
      <div className="hero-planet__ring hero-planet__ring--inner" />
    </div>
  )
}

export function OrbitMark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle cx="23" cy="22" r="9.3" fill="currentColor" />
      <ellipse cx="22" cy="23" rx="19" ry="6.1" transform="rotate(-20 22 23)" stroke="currentColor" strokeWidth="2.35" />
      <circle cx="37" cy="13.5" r="1.2" fill="currentColor" />
    </svg>
  )
}
