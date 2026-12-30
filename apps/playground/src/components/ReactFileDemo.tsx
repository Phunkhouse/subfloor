import { FileField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: a picture before the button; the log shows every onFileChange call. */
export default function ReactFileDemo() {
  const [picture, setPicture] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  // The browser keeps a picture's address until it is given back.
  useEffect(
    () => () => {
      if (picture) URL.revokeObjectURL(picture)
    },
    [picture],
  )

  return (
    <>
      <section ref={section} aria-label="React demo">
        <form className="demo fields">
          <FileField
            id="react-picture"
            name="picture"
            label="Account picture"
            hint="A PNG or JPEG."
            accept="image/*"
            chooseLabel="Choose a picture"
            changeLabel="Change the picture"
            emptyLabel="No picture yet"
            icon={
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />
              </svg>
            }
            lead={
              <img
                className="file-picture"
                src={
                  picture ??
                  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3Crect width="1" height="1" fill="%2371717a"/%3E%3C/svg%3E'
                }
                alt=""
                width={36}
                height={36}
              />
            }
            onFileChange={(file) => {
              setPicture(file && URL.createObjectURL(file))
              setLog((lines) => [...lines, file ? file.name : 'none'])
            }}
          />
          <div className="actions">
            <button id="react-file-reset" type="reset">
              Reset the React form
            </button>
          </div>
        </form>
      </section>
      <p>
        onFileChange:{' '}
        <output id="react-file-log">{log.join(', ') || 'none yet'}</output>
      </p>
    </>
  )
}
