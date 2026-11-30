import { AccountPanel } from './components/account-panel'
import { CloudVideoBridge } from './components/cloud-video-bridge'
import { LegacyApp } from './components/legacy-app'

export default function HomePage() {
  return (
    <>
      <header className="top">
        <div className="logo" id="logo" aria-label="Ippo — Japanese through immersion" />
        <div className="meters" id="mt" aria-label="Study progress" />
        <AccountPanel />
      </header>
      <CloudVideoBridge />
      <p id="legacy-error" className="legacy-error" role="alert" hidden>
        The study tools could not load. Refresh the page to try again.
      </p>
      <nav id="tabs" aria-label="Study tools" />
      <main id="main" />
      <dialog id="dlg" aria-label="Vocabulary details" />
      <dialog id="set" aria-label="Study tool settings" />
      <dialog id="terms" aria-label="Terms of service" />
      <LegacyApp />
      <footer className="site-footer">
        <a href="/privacy">Privacy policy</a>
      </footer>
    </>
  )
}
