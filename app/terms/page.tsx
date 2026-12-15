import RegionalNotice from "@/components/RegionalNotice";

export const metadata = {
  title: "Terms of service | Y’s Men International SWIR",
  description: "Rules for using the regional directory, member accounts and business listings.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <RegionalNotice title="Terms of service">
      <p>Y’s Men International, South West India Region (SWIR), provides Victory Web for regional information, membership services and voluntary business introductions.</p>
      <h2>Member access</h2>
      <p>Use your own account, provide accurate details and keep your login private. The regional team reviews access against club records. Report incorrect affiliations and unexpected account activity to the regional office.</p>
      <h2>Publishing a listing</h2>
      <p>Only submit business details, photographs and documents you have permission to publish. Confirm that others named in a file or listing have agreed to the use. Keep private addresses, identity documents and confidential records out of public uploads. You can ask the office to correct or withdraw an entry.</p>
      <h2>Using the directory</h2>
      <p>Contact a listed business about relevant enquiries only. Do not harvest contacts, send unsolicited promotions, misrepresent an affiliation or share a club roster publicly. Verify an offer directly with the business before committing. A directory entry does not guarantee the quality or availability of a service.</p>
      <h2>Concerns about content</h2>
      <p>Report misleading listings, impersonation or unwanted publication with the page link. The regional team can review an entry and correct or restrict its visibility. External websites and messaging services have their own terms.</p>
    </RegionalNotice>
  );
}
