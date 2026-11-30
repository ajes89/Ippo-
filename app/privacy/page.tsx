import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | Ippo',
  description: 'How Ippo handles account information, study progress, browser storage, and third-party services.',
  robots: { index: true, follow: true },
}

export default function PrivacyPolicyPage() {
  return (
    <main className="privacy-main">
      <article className="privacy-card">
        <header className="privacy-header">
          <a className="privacy-back" href="/">← Back to Ippo</a>
          <p className="eyebrow">IPPO · PRIVACY</p>
          <h1>Privacy Policy</h1>
          <p className="privacy-updated">Effective November 29, 2026</p>
          <p className="privacy-intro">
            This policy explains what information Ippo processes when you use its Japanese study tools,
            how that information is stored, and the choices available to you.
          </p>
        </header>

        <section aria-labelledby="information-title">
          <h2 id="information-title">Information Ippo processes</h2>
          <ul>
            <li>
              <strong>Account information:</strong> If you create an account, Ippo processes your name,
              email address, sign-in credentials, and session information to provide account access.
            </li>
            <li>
              <strong>Anime profile and learning progress:</strong> When you sign in and use the anime
              profile features, your selected anime and per-anime vocabulary progress may be stored in
              the app database so the profile can sync across devices.
            </li>
            <li>
              <strong>Browser data:</strong> Study settings, vocabulary state, and some app preferences
              are saved in your browser. Library details, selected file handles, videos, and subtitles
              may be stored in browser storage (IndexedDB) on that device.
            </li>
            <li>
              <strong>Searches:</strong> Anime search terms are sent to Jikan to retrieve catalog results.
              Dictionary lookups send the requested Japanese text to Jotoba. If catalog cover art is
              shown, your browser may request the image from MyAnimeList’s image host.
            </li>
          </ul>
        </section>

        <section aria-labelledby="media-title">
          <h2 id="media-title">Video and subtitle files</h2>
          <p>
            Video files are stored in your browser on the device where you add them. If you are signed
            in, videos you add to the library are also uploaded to private account storage; you can
            upload previously saved videos from the cloud-video shelf. Private videos are scoped to your
            account and are served only after the app verifies your sign-in. To use one on another
            device, sign in and download it from the cloud-video shelf. You can delete cloud copies from
            that shelf; deleting a cloud copy does not delete the original file or a copy already saved
            in a browser. Subtitle files and library details remain in browser storage and do not
            automatically sync. Keep your original files and backups.
          </p>
          <p>
            Cloud video files are stored using Vercel Blob. The app does not request access to Google
            Drive or upload files there.
          </p>
        </section>

        <section aria-labelledby="use-title">
          <h2 id="use-title">How information is used</h2>
          <p>Information is used to:</p>
          <ul>
            <li>provide sign-in, account, anime profile, and learning-progress features;</li>
            <li>save your study preferences and restore browser-stored files;</li>
            <li>answer anime and dictionary searches you request; and</li>
            <li>understand site usage and performance so the service can be maintained.</li>
          </ul>
        </section>

        <section aria-labelledby="providers-title">
          <h2 id="providers-title">Service providers</h2>
          <p>
            Ippo uses service providers to operate its website and requested features. These currently
            include Vercel for hosting and analytics, Neon for the app database, Jikan for anime search,
            and Jotoba for dictionary lookups. Those providers process information as needed to provide
            their services and are subject to their own privacy terms. Ippo does not sell personal
            information.
          </p>
        </section>

        <section aria-labelledby="cookies-title">
          <h2 id="cookies-title">Browser storage and sessions</h2>
          <p>
            Ippo uses browser storage, including local storage and IndexedDB, to remember study state,
            preferences, and files you choose to keep on your device. Sign-in uses session information
            in your browser to keep you authenticated. You can clear browser data in your browser
            settings; doing so may remove locally saved progress or media.
          </p>
        </section>

        <section aria-labelledby="retention-title">
          <h2 id="retention-title">Retention and your choices</h2>
          <p>
            Browser-stored information stays on your device until you remove it or clear your browser
            data. Account and learning-profile information is retained while your account is active.
            You can sign out at any time. To ask about or request deletion of account information, use
            the developer contact email shown on Ippo’s Google OAuth consent screen.
          </p>
        </section>

        <section aria-labelledby="security-title">
          <h2 id="security-title">Security and changes</h2>
          <p>
            Ippo and its service providers use technical and organizational measures intended to protect
            information. No online service or storage method can be guaranteed completely secure. This
            policy may be updated as the app changes; the effective date above will be revised when it
            does.
          </p>
        </section>

        <footer className="privacy-footer">
          <a href="/">Return to Ippo</a>
          <span>Questions? Use the developer contact email shown on the Google OAuth consent screen.</span>
        </footer>
      </article>
    </main>
  )
}
