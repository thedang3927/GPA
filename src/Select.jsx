import React from 'react'
import { ChevronDown } from 'lucide-react'
export function Select({ icon: Icon, children, ...props }) {
  return (
    <div className={'pick ' + (Icon ? 'hasIcon' : '')}>
      {Icon && <Icon size={17} />}
      <select {...props}>{children}</select>
      <ChevronDown size={15} />
    </div>
  )
}
