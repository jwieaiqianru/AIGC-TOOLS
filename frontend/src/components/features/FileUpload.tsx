import React, { useState, useRef } from 'react'
import { clsx } from 'clsx'
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '../ui'

interface FileUploadProps {
  accept?: string
  maxSize?: number // MB
  onFileSelect: (file: File) => void
  onUploadComplete?: (result: any) => void
  className?: string
  disabled?: boolean
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = 'video/*',
  maxSize = 100,
  onFileSelect,
  onUploadComplete,
  className,
  disabled = false
}) => {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [uploadResult, setUploadResult] = useState<any>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    setError(null)
    
    // 验证文件大小
    if (file.size > maxSize * 1024 * 1024) {
      setError(`文件大小超过 ${maxSize}MB 限制`)
      return
    }
    
    // 验证文件类型
    if (accept !== '*' && !file.type.match(accept.replace('*', '.*'))) {
      setError('不支持的文件格式')
      return
    }
    
    setSelectedFile(file)
    onFileSelect(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
    setError(null)
    setUploadResult(null)
    setUploadProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={clsx('w-full', className)}>
      {!selectedFile ? (
        // 文件选择区域
        <div
          className={clsx(
            'border-2 border-dashed rounded-apple p-12 text-center transition-all duration-200',
            dragOver ? 'border-primary bg-blue-50' : 'border-separator',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-subtitle mb-2">拖拽文件到此处</h3>
          <p className="text-caption mb-4">或点击选择文件上传</p>
          <p className="text-footnote">
            支持格式: {accept.replace('*', '所有格式')} | 最大大小: {maxSize}MB
          </p>
          
          <div className="mt-6">
            <Button disabled={disabled}>
              <Upload size={16} />
              选择文件
            </Button>
          </div>
        </div>
      ) : (
        // 文件信息展示
        <div className="card p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              {uploadResult ? (
                <CheckCircle className="text-success" size={24} />
              ) : error ? (
                <AlertCircle className="text-error" size={24} />
              ) : (
                <Upload className="text-primary" size={24} />
              )}
              
              <div>
                <h4 className="text-body font-medium">{selectedFile.name}</h4>
                <p className="text-footnote">
                  {formatFileSize(selectedFile.size)} | {selectedFile.type}
                </p>
              </div>
            </div>
            
            <Button
              variant="secondary"
              size="small"
              onClick={clearFile}
              disabled={uploading}
            >
              <X size={16} />
            </Button>
          </div>

          {error && (
            <div className="text-error text-caption mb-4 p-3 bg-red-50 rounded-button">
              {error}
            </div>
          )}

          {uploading && (
            <div className="mb-4">
              <div className="flex justify-between text-caption mb-2">
                <span>上传中...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadResult && (
            <div className="text-success text-caption p-3 bg-green-50 rounded-button">
              上传成功！正在处理中...
            </div>
          )}
        </div>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />
    </div>
  )
}