import RegionalNotice from "@/components/RegionalNotice";

export const metadata = {
  title: "Privacy policy | Y’s Men International SWIR",
  description: "How the South West India Region handles membership requests, directory listings, public photos, emails and privacy requests.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <RegionalNotice title="Privacy policy">
      <p>Y’s Men International, South West India Region (SWIR), manages this website and its business directory. We use information you submit, membership details shared by your club, and information from the sign-in method you choose.</p>
      <h2>Membership and club records</h2>
      <p>We use your name, email address, phone, club and optional member ID to match the roster, review your request, confirm your affiliation and give you access. Signing up does not create a public business listing. Authorised reviewers and administrators can see information needed for these tasks.</p>
      <p>Club rosters and member profiles may also include postal address, education and occupation. Leave optional details blank unless relevant. You can review your details in My Profile and request corrections to approved club information. For a child’s information, contact the regional office for guidance before sending any details.</p>
      <h2>What visitors can see</h2>
      <p>Creating a business listing is voluntary. Anyone can see its owner name, affiliation, business details, contact email, any phone and address you include, and published files. Use business contacts. New listing images and brochures stay on your device until you select Publish. New uploads are stored privately and served through the directory while linked to a published listing. Removing a file and publishing the change stops the new directory link from working. Older direct links may still work, including files uploaded to earlier drafts. Contact the regional office to request removal. A profile photo is optional and the image link is public.</p>
      <p>Review your listing before publishing. Edit it to remove optional fields or ask us to withdraw the listing, a photo or a regional leadership entry. Other people and search engines may have saved copies. Email and WhatsApp links open external services. You choose whether to send a message to the business.</p>
      <h2>Choices and purposes</h2>
      <p>We process membership and support information to provide the services you request. We rely on permission for optional publications and newsletter subscriptions. You can withdraw that permission. In My Profile, clear the newsletter box and save your email preference to unsubscribe. Service messages about access and approval remain separate. Where applicable, we rely on legitimate interests in keeping the directory reliable, preventing misuse and maintaining accurate membership records.</p>
      <h2>Providers, storage and cookies</h2>
      <p>Cloudflare and Netlify provide hosting and delivery. Cloudflare also measures site performance. Supabase supports accounts, records and file storage. Resend delivers service emails. The regional office receives support and privacy requests through Gmail. If you choose Google sign-in, Google supplies the account details used to identify you. Providers may process information outside India. Contact us for details about the locations and safeguards relevant to your request.</p>
      <p>Sign-in uses session cookies. Infrastructure providers may process network addresses, request times and browser information for delivery and security. New share links omit member identifiers. We have stopped recording individual business page views and referrals in the directory. Historical counts may still appear.</p>
      <p>For sponsorship applications, authorised campaign reviewers use your payment receipt to check the transfer. New receipts are stored privately. Hide unrelated transactions and balances before uploading.</p>
      <h2>How long information stays</h2>
      <p>Removing a listing or cancelling a failed submission may leave files in private storage. Contact the regional office to review and remove unneeded copies, subject to any applicable recordkeeping requirements.</p>
      <p>Membership data supports your application and ongoing affiliation. Published entries serve the directory while listed. Delivery queues hold contact details and message text for sending and retries. New completed deliveries retain a status record without the message body or recipient in our queue. Older records, club spreadsheets, provider logs and backups can follow separate schedules. Ask the office to review any data that is out of date or no longer needed.</p>
      <h2>Your choices and rights</h2>
      <p>You can ask for a copy, correction, removal or restriction, object to a use, withdraw permission, request a portable copy where applicable or raise a complaint. We assess requests under the rules that apply to you, including any obligations to retain records. You may also contact the relevant data protection authority where available.</p>
    </RegionalNotice>
  );
}
