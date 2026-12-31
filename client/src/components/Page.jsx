import { useEffect } from 'react'
import Footer from './Footer'
import Header from './Header'

// Every page: a teal band with the header and `band`, the content, the footer.
export default function Page({ title, band, className = '', children }) {
  useEffect(() => {
    document.title = title ? `${title}, BraFom` : 'BraFom'
  }, [title])

  return (
    <div className={`page ${className}`}>
      <a href="#content" className="skip-link">Skip to the content</a>
      <div className="band">
        <Header />
        {band}
      </div>
      <main id="content" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  )
}

export function BandTitle({ title, children, aside }) {
  return (
    <div className="band-title">
      <div>
        <h1>{title}</h1>
        {children}
      </div>
      {aside}
    </div>
  )
}
