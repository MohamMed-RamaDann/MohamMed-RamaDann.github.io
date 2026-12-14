import { useEffect, useRef } from 'react'
import { observeReveal } from './motion.js'

/** غلاف بسيط بيظهر العنصر بهدوء لما يدخل الشاشة. */
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null)
  useEffect(() => observeReveal(ref.current), [])
  return (
    <Tag
      {...rest}
      ref={ref}
      className={'reveal ' + className}
      style={delay ? { transitionDelay: delay + 'ms', ...style } : style}
    >
      {children}
    </Tag>
  )
}
