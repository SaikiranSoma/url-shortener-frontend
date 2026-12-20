import { SiteHeader } from "@/components/site-header";
import { Shortener } from "@/components/shortener";
import {
  Link2,
  Fingerprint,
  ChartNoAxesColumnIncreasing,
  Timer,
} from "lucide-react";
import Image from "next/image";
export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="workspace">
        <section className="hero">
          <div className="intro">
            <div className="eyebrow">
              <span className="indicator" /> URL SHORTENER
            </div>
            <h1>
              Long links.
              <br />
              <span>Made short.</span>
            </h1>
            <p>Paste your URL and create a short, shareable link in seconds.</p>
          </div>
          <div className="hero-art">
            <Image
              src="/images/chain.webp"
              width={460}
              height={350}
              alt=""
              priority
            />
          </div>
        </section>
        <Shortener />
        <div className="benefits">
          <span>
            <Fingerprint /> No sign-up
          </span>
          <i />
          <span>
            <Timer /> Custom expiration
          </span>
          <i />
          <span>
            <ChartNoAxesColumnIncreasing /> Click analytics
          </span>
        </div>
      </main>
      <footer>
        <div className="footer-inner">
          <span className="footer-brand">
            <Link2 /> Shortly
          </span>
          <span>Less link. More possibility.</span>
        </div>
      </footer>
    </>
  );
}
