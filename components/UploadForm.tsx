'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, X, ImageIcon } from 'lucide-react';

// Define validation schema
const bookFormSchema = z.object({
  pdf: z
    .instanceof(File)
    .refine((file) => file.size <= 50 * 1024 * 1024, {
      message: 'PDF file must be less than 50MB',
    })
    .optional(),
  coverImage: z.instanceof(File).optional(),
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author name is required'),
  voice: z.enum(['dave', 'daniel', 'chris', 'rachel', 'sarah']),
});

type BookFormData = z.infer<typeof bookFormSchema>;

const VOICE_OPTIONS = {
  maleVoices: [
    {
      id: 'dave',
      name: 'Dave',
      description: 'Young male, British-Essex, casual & conversational',
    },
    {
      id: 'daniel',
      name: 'Daniel',
      description: 'Middle-aged male, British, authoritative but warm',
    },
    {
      id: 'chris',
      name: 'Chris',
      description: 'Male, casual & easy-going',
    },
  ],
  femaleVoices: [
    {
      id: 'rachel',
      name: 'Rachel',
      description: 'Young female, American, calm & clear',
    },
    {
      id: 'sarah',
      name: 'Sarah',
      description: 'Young female, American, soft & approachable',
    },
  ],
};

interface LoadingOverlayProps {
  isVisible: boolean;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className='loading-wrapper'>
      <div
        className='loading-shadow-wrapper'
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className='loading-shadow bg-white'>
          <div className='loading-animation'>
            <svg
              className='w-12 h-12'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M12 6v6m0 0v6m0-6h6m0 0h6m0 0v6m0 0v6m0-6h-6m0 0h-6'
              />
            </svg>
          </div>
          <h3 className='loading-title'>Processing your book...</h3>
          <div className='loading-progress'>
            <div className='loading-progress-item'>
              <div className='loading-progress-status' />
              <span>Extracting content...</span>
            </div>
            <div className='loading-progress-item'>
              <div className='loading-progress-status' />
              <span>Generating interview...</span>
            </div>
            <div className='loading-progress-item'>
              <div className='loading-progress-status' />
              <span>Preparing synthesis...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UploadForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      voice: 'rachel',
    },
  });

  const selectedVoice = watch('voice');

  const handlePdfDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        setPdfFile(file);
        setValue('pdf', file);
      }
    }
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf') {
        setPdfFile(file);
        setValue('pdf', file);
      }
    }
  };

  const handleCoverDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setCoverFile(file);
        setValue('coverImage', file);
      }
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setCoverFile(file);
        setValue('coverImage', file);
      }
    }
  };

  const onSubmit = async (data: BookFormData) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log('Form submitted:', data);
      // TODO: Send to API
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <LoadingOverlay isVisible={isLoading} />

      <div className='new-book-wrapper'>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-8'>
          {/* PDF Upload */}
          <div className='space-y-3'>
            <label className='form-label'>Book PDF File</label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={handlePdfDrop}
              className='upload-dropzone group'
              role='presentation'
            >
              {pdfFile ? (
                <div className='upload-dropzone-uploaded w-full flex items-center justify-between px-4 py-3'>
                  <div className='flex items-center gap-3 flex-1'>
                    <Upload className='upload-dropzone-icon' />
                    <div className='text-left'>
                      <p className='upload-dropzone-text text-sm font-medium'>
                        {pdfFile.name}
                      </p>
                      <p className='upload-dropzone-hint text-xs'>
                        {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type='button'
                    onClick={() => {
                      setPdfFile(null);
                      setValue('pdf', undefined);
                    }}
                    className='upload-dropzone-remove'
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type='file'
                    accept='.pdf'
                    onChange={handlePdfChange}
                    className='hidden'
                    id='pdf-input'
                  />
                  <label
                    htmlFor='pdf-input'
                    className='cursor-pointer w-full h-full flex flex-col items-center justify-center'
                  >
                    <Upload className='upload-dropzone-icon' />
                    <p className='upload-dropzone-text'>Click to upload PDF</p>
                    <p className='upload-dropzone-hint'>PDF file (max 50MB)</p>
                  </label>
                </>
              )}
            </div>
            {errors.pdf && (
              <p className='text-red-500 text-sm'>{errors.pdf.message}</p>
            )}
          </div>

          {/* Cover Image Upload */}
          <div className='space-y-3'>
            <label className='form-label'>Cover Image (Optional)</label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={handleCoverDrop}
              className='upload-dropzone group'
              role='presentation'
            >
              {coverFile ? (
                <div className='upload-dropzone-uploaded w-full flex items-center justify-between px-4 py-3'>
                  <div className='flex items-center gap-3 flex-1'>
                    <Upload className='upload-dropzone-icon' />
                    <div className='text-left'>
                      <p className='upload-dropzone-text text-sm font-medium'>
                        {coverFile.name}
                      </p>
                      <p className='upload-dropzone-hint text-xs'>
                        {(coverFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type='button'
                    onClick={() => {
                      setCoverFile(null);
                      setValue('coverImage', undefined);
                    }}
                    className='upload-dropzone-remove'
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleCoverChange}
                    className='hidden'
                    id='cover-input'
                  />
                  <label
                    htmlFor='cover-input'
                    className='cursor-pointer w-full h-full flex flex-col items-center justify-center'
                  >
                    <ImageIcon className='upload-dropzone-icon' />
                    <p className='upload-dropzone-text'>
                      Click to upload cover image
                    </p>
                    <p className='upload-dropzone-hint'>
                      Leave empty to auto-generate from PDF
                    </p>
                  </label>
                </>
              )}
            </div>
            {errors.coverImage && (
              <p className='text-red-500 text-sm'>
                {errors.coverImage.message}
              </p>
            )}
          </div>

          {/* Title Input */}
          <div className='space-y-3'>
            <label htmlFor='title' className='form-label'>
              Title
            </label>
            <Controller
              name='title'
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id='title'
                  type='text'
                  placeholder='ex: Rich Dad Poor Dad'
                  className='form-input'
                />
              )}
            />
            {errors.title && (
              <p className='text-red-500 text-sm'>Title Is Required!</p>
            )}
          </div>

          {/* Author Input */}
          <div className='space-y-3'>
            <label htmlFor='author' className='form-label'>
              Author Name
            </label>
            <Controller
              name='author'
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  id='author'
                  type='text'
                  placeholder='ex: Robert Kiyosaki'
                  className='form-input'
                />
              )}
            />
            {errors.author && (
              <p className='text-red-500 text-sm'>Author Is Required!</p>
            )}
          </div>

          {/* Voice Selector */}
          <div className='space-y-4'>
            <label className='form-label'>Choose Assistant Voice</label>

            {/* Male Voices */}
            <div className='space-y-3'>
              <p
                style={{ color: 'var(--text-primary)' }}
                className='text-sm font-semibold'
              >
                Male Voices
              </p>
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                {VOICE_OPTIONS.maleVoices.map((voice) => (
                  <Controller
                    key={voice.id}
                    name='voice'
                    control={control}
                    render={({ field }) => (
                      <label
                        className={`voice-selector-option cursor-pointer ${
                          selectedVoice === voice.id
                            ? 'voice-selector-option-selected'
                            : 'voice-selector-option-default'
                        }`}
                      >
                        <input
                          type='radio'
                          value={voice.id}
                          checked={selectedVoice === voice.id}
                          onChange={(e) => field.onChange(e.target.value)}
                          className='hidden'
                        />
                        <div className='flex-1 text-left'>
                          <p
                            style={{ color: 'var(--text-primary)' }}
                            className='font-semibold'
                          >
                            {voice.name}
                          </p>
                          <p
                            style={{ color: 'var(--text-muted)' }}
                            className='text-xs'
                          >
                            {voice.description}
                          </p>
                        </div>
                        <div className='w-5 h-5 rounded-full border-2 border-current flex items-center justify-center shrink-0'>
                          {selectedVoice === voice.id && (
                            <div className='w-3 h-3 bg-current rounded-full' />
                          )}
                        </div>
                      </label>
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Female Voices */}
            <div className='space-y-3'>
              <p
                style={{ color: 'var(--text-primary)' }}
                className='text-sm font-semibold'
              >
                Female Voices
              </p>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                {VOICE_OPTIONS.femaleVoices.map((voice) => (
                  <Controller
                    key={voice.id}
                    name='voice'
                    control={control}
                    render={({ field }) => (
                      <label
                        className={`voice-selector-option cursor-pointer ${
                          selectedVoice === voice.id
                            ? 'voice-selector-option-selected'
                            : 'voice-selector-option-default'
                        }`}
                      >
                        <input
                          type='radio'
                          value={voice.id}
                          checked={selectedVoice === voice.id}
                          onChange={(e) => field.onChange(e.target.value)}
                          className='hidden'
                        />
                        <div className='flex-1 text-left'>
                          <p
                            style={{ color: 'var(--text-primary)' }}
                            className='font-semibold'
                          >
                            {voice.name}
                          </p>
                          <p
                            style={{ color: 'var(--text-muted)' }}
                            className='text-xs'
                          >
                            {voice.description}
                          </p>
                        </div>
                        <div className='w-5 h-5 rounded-full border-2 border-current flex items-center justify-center shrink-0'>
                          {selectedVoice === voice.id && (
                            <div className='w-3 h-3 bg-current rounded-full' />
                          )}
                        </div>
                      </label>
                    )}
                  />
                ))}
              </div>
            </div>

            {errors.voice && (
              <p className='text-red-500 text-sm'>{errors.voice.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <button type='submit' className='form-btn' disabled={isLoading}>
            Begin Synthesis
          </button>
        </form>
      </div>
    </>
  );
};

export default UploadForm;
