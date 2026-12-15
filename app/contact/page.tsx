import React from "react";
import Link from "next/link";
import { REGION_EMAIL, PRIVACY_REQUEST } from "@/lib/privacy";
import { Mail, Phone, MapPin, Globe, Send, ShieldCheck, Clock } from "lucide-react";

export const metadata = {
  title: "Contact Us - Y's Men International Kerala (SWIR)",
  description: "Get in touch with Y's Men International Kerala (South West India Region). Reach our regional headquarters in Plammoodu, Thiruvananthapuram.",
};

export default function ContactPage() {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Y's Men International Kerala",
    "image": "https://ysmenswir-v.com/ysmen-footer-logo.png",
    "url": "https://ysmenswir-v.com",
    "email": REGION_EMAIL,
    "telephone": "+914712720000",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Manchadivila Rd, Plammoodu",
      "addressLocality": "Thiruvananthapuram",
      "addressRegion": "Kerala",
      "postalCode": "695003",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 8.514032,
      "longitude": 76.944754
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ],
      "opens": "09:00",
      "closes": "17:00"
    },
    "sameAs": [
      "https://ysmen.org"
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl font-extrabold text-blue-950 sm:text-5xl tracking-tight mb-4">
              Get in Touch
            </h1>
            <p className="text-xl text-gray-600 font-light">
              Have questions about membership, directories, or community projects? Contact the South West India Region (SWIR) headquarters.
            </p>
            <div className="w-24 h-1 bg-red-600 mx-auto mt-6 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Information Cards */}
            <div className="lg:col-span-1 space-y-6">
              {/* Address Card */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex items-start space-x-4 hover:shadow-md transition-shadow">
                <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-950 mb-2">Our Headquarters</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Y's Men International Kerala<br />
                    Manchadivila Rd, Plammoodu,<br />
                    Thiruvananthapuram,<br />
                    Kerala 695003
                  </p>
                </div>
              </div>

              {/* Email & Phone Card */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex items-start space-x-4 hover:shadow-md transition-shadow">
                <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-950 mb-2">Email & Phone</h3>
                  <p className="text-gray-600 mb-1">
                    <a href={`mailto:${REGION_EMAIL}`} className="hover:text-blue-600 transition-colors">
                      {REGION_EMAIL}
                    </a>
                  </p>
                  <p className="text-gray-600">
                    <a href="tel:+914712720000" className="hover:text-blue-600 transition-colors">
                      +91 471 272 0000
                    </a>
                  </p>
                </div>
              </div>

              {/* Working Hours Card */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex items-start space-x-4 hover:shadow-md transition-shadow">
                <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-blue-950 mb-2">Office Hours</h3>
                  <p className="text-gray-600">
                    Monday – Saturday<br />
                    9:00 AM – 5:00 PM<br />
                    <span className="text-xs text-gray-400 italic">Closed on Sundays & Public Holidays</span>
                  </p>
                </div>
              </div>
            </div>

            <section className="lg:col-span-2 self-start rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
              <h2 className="text-2xl font-bold text-blue-950">Write to the regional office</h2>
              <p className="my-4 text-slate-700">For membership support or a general enquiry, email {REGION_EMAIL}. Include your club if relevant.</p>
              <a className="inline-flex items-center gap-2 rounded-xl bg-blue-950 px-5 py-3 font-bold text-white hover:bg-blue-800" href={`mailto:${REGION_EMAIL}`}><Send size={18} /> Compose email</a>
              <div className="mt-8 border-t border-slate-200 pt-7">
                <h3 className="flex items-center gap-2 text-xl font-bold text-blue-950"><ShieldCheck /> Privacy and corrections</h3>
                <p className="my-4 text-slate-700">Request a copy, correction or removal of your details, withdraw permission or raise a grievance. Include the relevant page link. Leave out passwords and identity documents.</p>
                <div className="flex flex-wrap gap-5 font-bold text-blue-800 underline">
                  <a href={PRIVACY_REQUEST}>Email a privacy request</a>
                  <Link href="/privacy">Read the privacy policy</Link>
                </div>
              </div>
              <p className="mt-6 text-sm text-slate-600">These links open your email app. Review and send your message there, or use the postal address on this page.</p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
