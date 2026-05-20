'use client'
import type { FC } from 'react'
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react'
import cn from 'classnames'
import { useTranslation } from 'react-i18next'
import Textarea from 'rc-textarea'
import s from './style.module.css'
import Answer from './answer'
import Question from './question'
import type { FeedbackFunc } from './type'
import type { ChatItem, VisionFile, VisionSettings } from '@/types/app'
import { TransferMethod } from '@/types/app'
import Tooltip from '@/app/components/base/tooltip'
import Toast from '@/app/components/base/toast'
import ChatImageUploader from '@/app/components/base/image-uploader/chat-image-uploader'
import ImageList from '@/app/components/base/image-uploader/image-list'
import { useImageFiles } from '@/app/components/base/image-uploader/hooks'
import FileUploaderInAttachmentWrapper from '@/app/components/base/file-uploader-in-attachment'
import type { FileEntity, FileUpload } from '@/app/components/base/file-uploader-in-attachment/types'
import { getProcessedFiles } from '@/app/components/base/file-uploader-in-attachment/utils'

export interface IChatProps {
  chatList: ChatItem[]
  /**
   * Whether to display the editing area and rating status
   */
  feedbackDisabled?: boolean
  /**
   * Whether to display the input area
   */
  isHideSendInput?: boolean
  onFeedback?: FeedbackFunc
  checkCanSend?: () => boolean
  onSend?: (message: string, files: VisionFile[]) => void
  useCurrentUserAvatar?: boolean
  isResponding?: boolean
  controlClearQuery?: number
  visionConfig?: VisionSettings
  fileConfig?: FileUpload
  isMobile?: boolean
  sidebarWidth?: number
}

interface ChatMessagesProps {
  chatList: ChatItem[]
  feedbackDisabled: boolean
  onFeedback?: FeedbackFunc
  useCurrentUserAvatar?: boolean
  isResponding?: boolean
  onSuggestionClick: (suggestion: string) => void
}

interface ChatComposerProps {
  isHideSendInput: boolean
  checkCanSend?: () => boolean
  onSend: (message: string, files: VisionFile[]) => void
  isResponding?: boolean
  controlClearQuery?: number
  visionConfig?: VisionSettings
  fileConfig?: FileUpload
  isMobile?: boolean
  sidebarWidth?: number
}

interface ChatComposerHandle {
  submitSuggestion: (suggestion: string) => void
}

const ChatMessages = React.memo(({
  chatList,
  feedbackDisabled,
  onFeedback,
  useCurrentUserAvatar,
  isResponding,
  onSuggestionClick,
}: ChatMessagesProps) => {
  return (
    <div className="h-full space-y-[30px]">
      {chatList.map((item) => {
        if (item.isAnswer) {
          const isLast = item.id === chatList[chatList.length - 1].id
          return <Answer
            key={item.id}
            item={item}
            feedbackDisabled={feedbackDisabled}
            onFeedback={onFeedback}
            isResponding={isResponding && isLast}
            suggestionClick={onSuggestionClick}
          />
        }
        return (
          <Question
            key={item.id}
            id={item.id}
            content={item.content}
            useCurrentUserAvatar={useCurrentUserAvatar}
            imgSrcs={(item.message_files && item.message_files?.length > 0) ? item.message_files.map(item => item.url) : []}
          />
        )
      })}
    </div>
  )
})

ChatMessages.displayName = 'ChatMessages'

const ChatComposer = React.memo(forwardRef<ChatComposerHandle, ChatComposerProps>(({
  isHideSendInput,
  checkCanSend,
  onSend,
  isResponding,
  controlClearQuery,
  visionConfig,
  fileConfig,
  isMobile = false,
  sidebarWidth = 0,
}, ref) => {
  const { t } = useTranslation()
  const { notify } = Toast
  const isUseInputMethod = useRef(false)

  const [query, setQuery] = React.useState('')
  const queryRef = useRef('')

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setQuery(value)
    queryRef.current = value
  }

  const logError = useCallback((message: string) => {
    notify({ type: 'error', message, duration: 3000 })
  }, [notify])

  useEffect(() => {
    if (controlClearQuery) {
      setQuery('')
      queryRef.current = ''
    }
  }, [controlClearQuery])
  const {
    files,
    onUpload,
    onRemove,
    onReUpload,
    onImageLinkLoadError,
    onImageLinkLoadSuccess,
    onClear,
  } = useImageFiles()

  const [attachmentFiles, setAttachmentFiles] = React.useState<FileEntity[]>([])

  const handleSend = useCallback((messageOverride?: string) => {
    const message = messageOverride ?? queryRef.current
    if (!message || !message.trim()) {
      logError(t('app.errorMessage.valueOfVarRequired'))
      return
    }
    if (checkCanSend && !checkCanSend()) { return }
    const hasPendingImageUploads = files.some(file => file.progress !== -1 && file.progress < 100)
    const hasPendingAttachmentUploads = attachmentFiles.some(file => file.progress !== -1 && file.progress < 100)
    if (hasPendingImageUploads || hasPendingAttachmentUploads) {
      logError(t('app.errorMessage.waitForFileUpload'))
      return
    }
    const imageFiles: VisionFile[] = files.filter(file => file.progress !== -1).map(fileItem => ({
      type: 'image',
      transfer_method: fileItem.type,
      url: fileItem.url,
      upload_file_id: fileItem.fileId,
    }))
    const docAndOtherFiles: VisionFile[] = getProcessedFiles(attachmentFiles)
    const combinedFiles: VisionFile[] = [...imageFiles, ...docAndOtherFiles]
    onSend(message, combinedFiles)
    if (!files.find(item => item.type === TransferMethod.local_file && !item.fileId)) {
      if (files.length) { onClear() }
      if (!isResponding) {
        setQuery('')
        queryRef.current = ''
      }
    }
    if (!attachmentFiles.find(item => item.transferMethod === TransferMethod.local_file && !item.uploadedId)) { setAttachmentFiles([]) }
  }, [attachmentFiles, checkCanSend, files, isResponding, logError, onClear, onSend, t])

  const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.code === 'Enter') {
      e.preventDefault()
      // prevent send message when using input method enter
      if (!e.shiftKey && !isUseInputMethod.current) { handleSend() }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    isUseInputMethod.current = e.nativeEvent.isComposing
    if (e.code === 'Enter' && !e.shiftKey) {
      const result = query.replace(/\n$/, '')
      setQuery(result)
      queryRef.current = result
      e.preventDefault()
    }
  }

  useImperativeHandle(ref, () => ({
    submitSuggestion: (suggestion: string) => {
      setQuery(suggestion)
      queryRef.current = suggestion
      handleSend(suggestion)
    },
  }), [handleSend])

  const composerViewportStyle: React.CSSProperties = isMobile
    ? { left: 0, width: '100vw' }
    : { left: `${sidebarWidth}px`, width: `calc(100vw - ${sidebarWidth}px)` }

  const showAccessoryPanel = (visionConfig?.enabled && files.length > 0) || fileConfig?.enabled

  return !isHideSendInput
    ? (
      <div className='pointer-events-none fixed bottom-0 z-20 pb-4' style={composerViewportStyle}>
        <div className='mx-auto w-full max-w-[794px] px-3.5'>
          <div className='pointer-events-auto max-h-[min(260px,calc(100vh_-_6rem))] overflow-y-auto rounded-[28px] border border-gray-200/90 bg-white/95 shadow-[0_20px_45px_-24px_rgba(15,23,42,0.28),0_12px_24px_-18px_rgba(15,23,42,0.16)] backdrop-blur supports-[backdrop-filter]:bg-white/90'>
            {showAccessoryPanel && (
              <div className='space-y-3 border-b border-gray-100/90 px-4 pt-4 pb-3'>
                {visionConfig?.enabled && files.length > 0 && (
                  <ImageList
                    list={files}
                    onRemove={onRemove}
                    onReUpload={onReUpload}
                    onImageLinkLoadSuccess={onImageLinkLoadSuccess}
                    onImageLinkLoadError={onImageLinkLoadError}
                  />
                )}
                {fileConfig?.enabled && (
                  <FileUploaderInAttachmentWrapper
                    fileConfig={fileConfig}
                    value={attachmentFiles}
                    onChange={setAttachmentFiles}
                  />
                )}
              </div>
            )}

            <div className='flex items-end gap-3 px-4 py-3.5'>
              {visionConfig?.enabled && (
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50/90 shadow-sm'>
                  <ChatImageUploader
                    settings={visionConfig}
                    onUpload={onUpload}
                    disabled={files.length >= visionConfig.number_limits}
                  />
                </div>
              )}

              <Textarea
                className='block max-h-none min-h-[44px] w-full resize-none bg-transparent px-0 py-2 text-[15px] leading-6 text-gray-700 outline-none appearance-none placeholder:text-gray-400'
                value={query}
                onChange={handleContentChange}
                onKeyUp={handleKeyUp}
                onKeyDown={handleKeyDown}
                autoSize
              />

              <div className='flex shrink-0 items-center gap-2 pb-1'>
                <div className='flex h-8 items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 text-xs text-gray-500'>
                  {query.trim().length}
                </div>
                <Tooltip
                  selector='send-tip'
                  htmlContent={
                    <div>
                      <div>{t('common.operation.send')} Enter</div>
                      <div>{t('common.operation.lineBreak')} Shift Enter</div>
                    </div>
                  }
                >
                  <button
                    type='button'
                    aria-label={t('common.operation.send') as string}
                    title={t('common.operation.send') as string}
                    className={cn(
                      s.sendBtn,
                      'h-10 w-10 shrink-0 rounded-2xl border border-gray-200 bg-gray-50 transition-all hover:border-primary-200 hover:bg-primary-50/80 hover:shadow-sm',
                      !query.trim() && 'opacity-70',
                    )}
                    onClick={() => handleSend()}
                  ></button>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
    : null
}))

ChatComposer.displayName = 'ChatComposer'

const Chat: FC<IChatProps> = ({
  chatList,
  feedbackDisabled = false,
  isHideSendInput = false,
  onFeedback,
  checkCanSend,
  onSend = () => { },
  useCurrentUserAvatar,
  isResponding,
  controlClearQuery,
  visionConfig,
  fileConfig,
  isMobile = false,
  sidebarWidth = 0,
}) => {
  const composerRef = useRef<ChatComposerHandle>(null)

  const handleSuggestionClick = useCallback((suggestion: string) => {
    composerRef.current?.submitSuggestion(suggestion)
  }, [])

  return (
    <div className={cn(!feedbackDisabled && 'px-3.5', 'h-full')}>
      <ChatMessages
        chatList={chatList}
        feedbackDisabled={feedbackDisabled}
        onFeedback={onFeedback}
        useCurrentUserAvatar={useCurrentUserAvatar}
        isResponding={isResponding}
        onSuggestionClick={handleSuggestionClick}
      />
      <ChatComposer
        ref={composerRef}
        isHideSendInput={isHideSendInput}
        checkCanSend={checkCanSend}
        onSend={onSend}
        isResponding={isResponding}
        controlClearQuery={controlClearQuery}
        visionConfig={visionConfig}
        fileConfig={fileConfig}
        isMobile={isMobile}
        sidebarWidth={sidebarWidth}
      />
    </div>
  )
}

export default React.memo(Chat)
