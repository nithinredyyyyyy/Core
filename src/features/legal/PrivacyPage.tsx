import { Link } from "react-router-dom";

export function PrivacyPage() {
  return (
    <div className="page-content privacy-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">CORE ESPORTS · PRIVACY</span>
          <h1>Privacy Policy</h1>
          <p>How CORE ESPORTS handles information in its app and website.</p>
        </div>
      </header>
      <section className="card privacy-card" aria-label="Privacy policy">
        <div className="data-notice home-data-notice" role="status">
          Release draft: hosting log retention and service-provider disclosures
          must be confirmed before publication.
        </div>
        <h2>Viewer information</h2>
        <p>
          You can browse esports coverage without creating an online account. If
          you customize a fan profile, the app stores your display name, bio,
          chosen region, favorite game and optional profile picture in local
          browser or app storage. Favorites, preferences, prediction picks and
          alert settings and recent followed-event updates are stored locally.
          These features do not create a public profile or send the profile
          fields to CORE's public data API.
        </p>
        <h2>Network requests and hosting</h2>
        <p>
          The app requests public tournament, team, player, results and news
          data from CORE's service using HTTPS. Its hosting provider,
          Cloudflare, receives normal network request information such as IP
          addresses and request metadata to deliver and protect the service.
          Hosting log settings and the applicable retention period are under
          release review.
        </p>
        <h2>Permissions and sharing</h2>
        <p>
          The app uses internet access to retrieve coverage. Optional photos are
          selected by you and saved locally. In-app followed updates are
          available in your profile; optional browser notifications require your
          permission. Background push notifications are not enabled. Creating
          and saving a standings graphic uses the device file picker or app
          storage. Sharing opens the system chooser; the app does not send a
          graphic to a recipient unless you choose to share it. Other apps and
          third-party sites have their own privacy practices.
        </p>
        <h2>Deleting local information</h2>
        <p>
          Go to <Link to="/profile">My profile</Link> and use “Sign out on this
          device” to remove CORE's saved profile, favorites, preferences, alerts
          and prediction information from this device. You can also clear the
          app's or browser's stored data in its settings. Files you saved
          separately remain until you delete them. There is no public viewer
          account to delete from a server in the current app.
        </p>
        <h2 id="support">Support and rights requests</h2>
        <p>
          Contact CORE ESPORTS at{" "}
          <a href="mailto:coreesports@zohomail.in">coreesports@zohomail.in</a>{" "}
          for app support, privacy questions, corrections and copyright or other
          rights requests.
        </p>
        <h2>Independent esports coverage</h2>
        <p>
          CORE ESPORTS is an independent editorial coverage project, not an
          official app of KRAFTON, PUBG MOBILE or tournament organizers.
          External links and voluntary system sharing are subject to the
          destination's policies.
        </p>
      </section>
    </div>
  );
}
