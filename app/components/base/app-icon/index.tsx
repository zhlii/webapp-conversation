import type { FC } from 'react'
import classNames from 'classnames'
import style from './style.module.css'

export interface AppIconProps {
  size?: 'xs' | 'tiny' | 'small' | 'medium' | 'large'
  rounded?: boolean
  icon?: string
  iconType?: 'emoji' | 'image'
  background?: string
  imageUrl?: string
  className?: string
}

const AppIcon: FC<AppIconProps> = ({
  size = 'medium',
  rounded = false,
  icon,
  iconType = 'emoji',
  background,
  imageUrl,
  className,
}) => {
  const resolvedImageUrl = imageUrl || (iconType === 'image' ? icon : '')

  return (
    <span
      className={classNames(
        style.appIcon,
        size !== 'medium' && style[size],
        rounded && style.rounded,
        className ?? '',
      )}
      style={{
        background,
      }}
    >
      {resolvedImageUrl
        ? <img src={resolvedImageUrl} alt="" className="h-full w-full object-cover" style={{ borderRadius: 'inherit' }} />
        : (icon || '🤖')}
    </span>
  )
}

export default AppIcon
