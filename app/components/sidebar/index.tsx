import React from 'react'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChatBubbleOvalLeftEllipsisIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline'
import { ChatBubbleOvalLeftEllipsisIcon as ChatBubbleOvalLeftEllipsisSolidIcon } from '@heroicons/react/24/solid'
import AppIcon from '@/app/components/base/app-icon'
import type { ConversationItem } from '@/types/app'

function classNames(...classes: Array<string | boolean | undefined | null>) {
  return classes.filter(Boolean).join(' ')
}

const MAX_CONVERSATION_LENTH = 20

export interface ISidebarProps {
  title: string
  copyRight: string
  icon?: string
  iconType?: 'emoji' | 'image'
  iconBackground?: string
  iconUrl?: string
  currentId: string
  onCurrentIdChange: (id: string) => void
  list: ConversationItem[]
  collapsed?: boolean
  isMobile?: boolean
  isTablet?: boolean
  onCollapseToggle?: () => void
}

const Sidebar: FC<ISidebarProps> = ({
  title,
  copyRight,
  icon,
  iconType,
  iconBackground,
  iconUrl,
  currentId,
  onCurrentIdChange,
  list,
  collapsed = false,
  isMobile = false,
  isTablet = false,
  onCollapseToggle,
}) => {
  const { t } = useTranslation()
  const isCollapsed = !isMobile && collapsed
  const collapseLabel = isCollapsed ? t('common.operation.expandSidebar') : t('common.operation.collapseSidebar')
  const visibleList = list.filter(item => item.id !== '-1')
  const canCreateConversation = list.length < MAX_CONVERSATION_LENTH

  return (
    <div
      className={classNames(
        'shrink-0 flex flex-col overflow-hidden border-r border-gray-200 bg-white text-gray-900 transition-[width] duration-200 ease-out',
        isMobile ? 'h-screen w-[320px]' : 'h-screen',
        isCollapsed ? 'w-[96px]' : isTablet ? 'w-[300px]' : 'w-[360px]',
      )}
    >
      <div className={classNames('flex shrink-0 items-center px-5 pt-5', isCollapsed ? 'justify-center' : 'gap-4')}>
        <AppIcon
          icon={icon}
          iconType={iconType}
          background={iconBackground}
          imageUrl={iconUrl}
          className={classNames('!rounded-2xl', isCollapsed ? '!h-12 !w-12 !text-2xl' : '!h-14 !w-14 !text-2xl')}
        />
        {!isCollapsed && (
          <>
            <div className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight text-gray-900">{title}</div>
            {!isMobile && (
              <button
                type="button"
                onClick={onCollapseToggle}
                title={collapseLabel}
                aria-label={collapseLabel}
                aria-expanded={!isCollapsed}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <ChevronDoubleLeftIcon className="h-6 w-6" />
              </button>
            )}
          </>
        )}
      </div>

      {isCollapsed && !isMobile && (
        <div className="flex shrink-0 justify-center px-5 pt-5">
          <button
            type="button"
            onClick={onCollapseToggle}
            title={collapseLabel}
            aria-label={collapseLabel}
            aria-expanded={!isCollapsed}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <ChevronDoubleRightIcon className="h-6 w-6" />
          </button>
        </div>
      )}

      <div className={classNames('flex shrink-0 px-5 pb-5 pt-8', isCollapsed ? 'justify-center' : 'items-center')}>
        {canCreateConversation && (
          <button
            type="button"
            onClick={() => { onCurrentIdChange('-1') }}
            title={t('app.chat.newChat') as string}
            aria-label={t('app.chat.newChat') as string}
            className={classNames(
              'group flex h-12 items-center rounded-2xl border border-gray-200 bg-white text-sm font-medium text-primary-600 shadow-sm transition-all hover:border-primary-200 hover:bg-primary-50/70 hover:shadow-md',
              isCollapsed ? 'w-12 justify-center px-0' : 'w-full justify-center gap-2 px-4',
            )}
          >
            <PencilSquareIcon className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>{t('app.chat.newChat')}</span>}
          </button>
        )}
      </div>

      <nav className={classNames('flex-1 space-y-2 overflow-y-auto px-5 pb-5', isCollapsed ? 'pt-0' : 'pt-1')}>
        {visibleList.map((item) => {
          const isCurrent = item.id === currentId
          const ItemIcon
            = isCurrent ? ChatBubbleOvalLeftEllipsisSolidIcon : ChatBubbleOvalLeftEllipsisIcon
          return (
            <button
              type="button"
              onClick={() => onCurrentIdChange(item.id)}
              key={item.id}
              title={item.name}
              aria-label={item.name}
              aria-current={isCurrent ? 'page' : undefined}
              className={classNames(
                isCurrent
                  ? 'border-primary-100 bg-primary-50 text-primary-600 shadow-sm'
                  : 'border-transparent text-gray-700 hover:bg-gray-100 hover:text-gray-900',
                'group flex w-full items-center rounded-xl border text-sm font-medium transition-all',
                isCollapsed ? 'h-11 justify-center px-0' : 'gap-3 px-3 py-2.5 text-left',
              )}
            >
              <ItemIcon
                className={classNames(
                  isCurrent
                    ? 'text-primary-600'
                    : 'text-gray-400 group-hover:text-gray-500',
                  'h-5 w-5 shrink-0',
                )}
                aria-hidden="true"
              />
              {!isCollapsed && <span className="truncate">{item.name}</span>}
            </button>
          )
        })}
      </nav>

      {!isCollapsed && copyRight && (
        <div className="flex shrink-0 px-5 pb-5 pt-2">
          <div className="truncate text-xs font-normal text-gray-500">© {copyRight} {(new Date()).getFullYear()}</div>
        </div>
      )}
    </div>
  )
}

export default React.memo(Sidebar)
