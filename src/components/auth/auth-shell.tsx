import type { ReactNode } from "react";
import { Brand } from "../brand";
import { FarmImage } from "../farm-image";

export function AuthShell({ title, eyebrow, children }: { title: string; eyebrow: string; children: ReactNode }) {
  return (
    <main className="auth-layout">
      <aside className="auth-story">
        <FarmImage
          src="/farm-harvest.jpg"
          alt=""
          sizes="(max-width: 900px) 100vw, 50vw"
          priority
          className="auth-story-image"
        />
        <Brand light />
        <div className="auth-story-content">
          <p className="eyebrow">Tools for everyday farm work</p>
          <h2 style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Manage your farm.<br />Grow with confidence.</h2>
          
          <p>Simple tools to help you plan and track your farm.</p>
        </div>
      </aside>
      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-card">
          <div className="mb-8 lg:hidden"><Brand /></div>
          <header className="auth-heading">
            
            
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="auth-title" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>{title}</h1>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}