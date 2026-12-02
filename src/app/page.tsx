import Link from "next/link";
import { Brand } from "@/components/brand";
import { FarmImage } from "@/components/farm-image";

const features = [
  { title: "Farm profile", nepaliTitle: "खेत प्रोफाइल", description: "Keep your farm name, location, size, and farmer details together.", nepaliDescription: "खेतको नाम, स्थान, क्षेत्रफल र किसानका विवरण एउटै ठाउँमा राख्नुहोस्।", icon: "📍", image: "/farm-landscape.jpg", imageAlt: "Cultivated fields around a farm" },
  { title: "Crop records", nepaliTitle: "बाली अभिलेख", description: "Record varieties, planting dates, expected harvests, and crop status.", nepaliDescription: "बालीको किसिम, रोप्ने मिति, अनुमानित उत्पादन र स्थिति अभिलेख गर्नुहोस्।", icon: "🌱", image: "/healthy-farm.jpg", imageAlt: "Young crops growing in a field" },
  { title: "Expense tracking", nepaliTitle: "खर्च व्यवस्थापन", description: "Record farm spending and optionally connect each cost to a crop.", nepaliDescription: "खेतमा भएको खर्च अभिलेख गर्नुहोस् र चाहनुसार प्रत्येक खर्चलाई बालीसँग जोड्नुहोस्।", icon: "💰", image: "/farm-inventory.jpg", imageAlt: "Gardening tools and supplies ready for farm work" },
  { title: "Harvest sales", nepaliTitle: "उब्जनी बिक्री", description: "Record harvest quantities and sales to follow farm revenue.", nepaliDescription: "आय ट्र्याक गर्न उब्जनीको मात्रा तथा बिक्री अभिलेख गर्नुहोस्।", icon: "🌾", image: "/farm-harvest.jpg", imageAlt: "Fresh farm produce ready for harvest" },
  { title: "Inventory", nepaliTitle: "भण्डार", description: "Track farm supplies, purchases, usage, and low-stock levels.", nepaliDescription: "खेतका सामाग्री, खरिद, प्रयोग र न्यून भण्डारको स्तर ट्र्याक गर्नुहोस्।", icon: "📦", image: "/farm-record.jpg", imageAlt: "Farm supplies and records" },
  { title: "Notebook", nepaliTitle: "नोटबुक", description: "Keep practical farm tasks and notes in one place.", nepaliDescription: "व्यावहारिक खेतका काम तथा नोटहरू एउटै ठाउँमा राख्नुहोस्।", icon: "📝", image: "/farm-irrigation.jpg", imageAlt: "Irrigation work in a growing field" },
  { title: "Farm analytics", nepaliTitle: "खेत विश्लेषण", description: "Compare revenue and expenses, and review crop performance.", nepaliDescription: "आय र खर्च तुलना गर्नुहोस् र बालीको प्रदर्शन समीक्षा गर्नुहोस्।", icon: "📊", image: "/maize.jpg", imageAlt: "Healthy maize crop growing in a field" },
];

const steps = [
  { english: "Create your farmer account", nepali: "किसान खाता बनाउनुहोस्" },
  { english: "Add your farm details", nepali: "खेतको विवरण थप्नुहोस्" },
  { english: "Record crops, expenses, harvests, and inventory", nepali: "बाली, खर्च, उब्जनी र भण्डार अभिलेख गर्नुहोस्" },
  { english: "Review your farm performance and stock levels", nepali: "खेतको प्रदर्शन तथा भण्डारको स्तर समीक्षा गर्नुहोस्" },
];

export default function HomePage() {
  return (
    <main lang="en">
      <header className="site-header">
        <div className="header-inner">
          <Brand tagline="Grow with certainty / आत्मविश्वासका साथ बढाउनुहोस्" ariaLabel="DigiFarm home" />
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3">
            <Link href="/login" className="text-link text-sm">
              Sign in <span lang="ne" style={{ opacity: 0.65 }}>(साइन इन)</span>
            </Link>
            <Link href="/signup" className="button button-primary button-small">
              Get started <span lang="ne" style={{ opacity: 0.75 }}>(सुरु गर्नुहोस्)</span>
            </Link>
          </nav>
        </div>
      </header>



      <section className="page-width" style={{ padding: "72px 0 32px" }}>
        <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="eyebrow">Simple farm management for everyday growing <span lang="ne">/ दैनिक खेतीका लागि सरल खेत व्यवस्थापन</span></p>
            <h1 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(2.7rem, 6vw, 5rem)", lineHeight: 1, color: "var(--farm-green-deep)" }}>
              <span lang="en">Your farm, organized digitally.</span>
              <span lang="ne" style={{ display: "block", marginTop: 12, fontSize: "0.58em", lineHeight: 1.25 }}>तपाईंको खेत, डिजिटल रूपमा व्यवस्थित।</span>
            </h1>
            <p style={{ marginTop: 20, fontSize: "1.12rem", lineHeight: 1.75, color: "rgba(28, 42, 35, 0.75)", maxWidth: 640 }}>
              <span lang="en">DigiFarm helps farmers manage crops, expenses, harvest sales, inventory, and farm tasks from one calm, practical dashboard.</span>
              <span lang="ne" style={{ display: "block", marginTop: 8 }}>DigiFarm ले किसानलाई बाली, खर्च, उब्जनी बिक्री, भण्डार र खेतका कामहरू एकै सरल, व्यावहारिक ड्यासबोर्डबाट व्यवस्थापन गर्न मद्दत गर्छ।</span>
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 28 }}>
              <Link href="/signup" className="button button-primary">
                Get Started <span lang="ne">(सुरु गर्नुहोस्)</span>
              </Link>
              <Link href="/login" className="button button-secondary">
                Sign In <span lang="ne">(साइन इन)</span>
              </Link>
            </div>
          </div>

          <div className="dashboard-card" style={{ background: "rgba(255, 255, 255, 0.72)", padding: 24 }}>
            <FarmImage
              src="/farm-landscape.jpg"
              alt="A broad view across cultivated green fields"
              sizes="(max-width: 767px) 100vw, 45vw"
              priority
              className="home-hero-photo"
            />
            <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr", gap: 12 }}>
              <div className="task-item">
                <span><span lang="en">Farmer-owned farm profile</span><br /><span lang="ne" style={{ opacity: 0.65 }}>किसानको आफ्नै खेत प्रोफाइल</span></span>
                <span className="tag"><span lang="en">Private</span><br /><span lang="ne">व्यक्तिगत</span></span>
              </div>
              <div className="task-item">
                <span><span lang="en">Crop and expense records</span><br /><span lang="ne" style={{ opacity: 0.65 }}>बाली तथा खर्च अभिलेख</span></span>
                <span className="tag"><span lang="en">Organized</span><br /><span lang="ne">व्यवस्थित</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-width" style={{ padding: "20px 0 40px" }}>
        <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
          {features.map((feature) => (
            <article key={feature.title} className="dashboard-card home-feature">
              <FarmImage
                src={feature.image}
                alt={feature.imageAlt}
                sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 240px"
                className="home-feature-photo"
              />
              <div className="home-feature-copy">
                <div style={{ fontSize: "2rem" }}>{feature.icon}</div>
                <h2 style={{ marginTop: 12, fontSize: "1.45rem", color: "var(--farm-green-deep)" }}>
                  <span lang="en">{feature.title}</span>
                  <span lang="ne" style={{ display: "block", marginTop: 4, fontSize: "0.72em", fontWeight: 700, opacity: 0.72 }}>{feature.nepaliTitle}</span>
                </h2>
                <p style={{ marginTop: 10, lineHeight: 1.7, color: "rgba(28, 42, 35, 0.7)" }}>
                  <span lang="en">{feature.description}</span>
                  <span lang="ne" style={{ display: "block", marginTop: 6 }}>{feature.nepaliDescription}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-width" style={{ padding: "32px 0 72px" }}>
        <div className="dashboard-card" style={{ padding: 28 }}>

          <p className="eyebrow">How it works <span lang="ne">/ यो कसरी काम गर्छ</span></p>
          
          <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", color: "var(--farm-green-deep)" }}>
            <span lang="en">A simple path to better farm decisions.</span>
            <span lang="ne" style={{ display: "block", marginTop: 8, fontSize: "0.72em" }}>राम्रा खेत निर्णयहरूका लागि सरल तरिका।</span>
          </h2>
          <ol style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gap: 16 }}>
            {steps.map((step, index) => (
              <li key={step.nepali} className="task-item" style={{ padding: "14px 16px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "999px", background: "rgba(37, 78, 60, 0.1)", color: "var(--farm-green-deep)", fontWeight: 800 }}>{index + 1}</span>
                <span style={{ flex: 1, fontWeight: 600 }}>
                  <span lang="en">{step.english}</span>
                  <br />
                  <span lang="ne" style={{ opacity: 0.68 }}>{step.nepali}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

      </section>

      <footer style={{ borderTop: "1px solid rgba(31, 56, 43, 0.12)", background: "rgba(255,255,255,0.4)" }}>
        <div className="page-width" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "20px 0" }}>
          <Brand compact ariaLabel="डिजिफार्म गृहपृष्ठ" />
          <p style={{ color: "rgba(28, 42, 35, 0.7)" }}>© 2026 DigiFarm</p>
        </div>

      </footer>

    </main>


  );
}